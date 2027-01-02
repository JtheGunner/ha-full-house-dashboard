import { afterEach, describe, expect, it, vi } from "vitest";
import { fixtureHass } from "../../test/fixture";
import type { FullHouseConfig, PopupsConfig } from "./config";
import { savePopups, saveSettings } from "./dashboard-store";
import { currentUrlPath } from "./saved-dashboard";
import { forgetDashboards, shownDashboard } from "./shown-dashboard";
import type { HomeAssistant } from "./types";

type Message = { type: string; [key: string]: unknown };

function connected(answer: (message: Message) => unknown): {
  hass: HomeAssistant;
  sent: Message[];
} {
  const sent: Message[] = [];
  const hass = fixtureHass({}, []);
  hass.callWS = vi.fn(async (message: Message) => {
    sent.push(message);
    return answer(message);
  }) as HomeAssistant["callWS"];
  return { hass, sent };
}

afterEach(() => {
  window.history.replaceState(null, "", "/");
  forgetDashboards();
});

const save = (
  hass: HomeAssistant,
  change: (popups: PopupsConfig | undefined) => PopupsConfig | undefined,
) => savePopups(hass, currentUrlPath(), change);

describe("savePopups", () => {
  it("changes only the popups of what is saved now", async () => {
    window.history.replaceState(null, "", "/my-home/room-living");
    const saved = {
      title: "Kept",
      strategy: { type: "custom:full-house", hide: ["light.x"], popups: { domains: {} } },
    };
    const { hass, sent } = connected(({ type }) => (type === "lovelace/config" ? saved : null));
    const popups = { entities: { "light.a": { title: "A" } } };
    const strategy = { type: "custom:full-house", hide: ["light.x"], popups };
    expect(await save(hass, () => popups)).toEqual(strategy);
    expect(sent).toEqual([
      { type: "lovelace/config", url_path: "my-home" },
      { type: "lovelace/config/save", url_path: "my-home", config: { title: "Kept", strategy } },
    ]);
  });

  it("removes the key when nothing differs any more, also on the default dashboard", async () => {
    window.history.replaceState(null, "", "/lovelace/home");
    const saved = { strategy: { type: "custom:full-house", popups: { domains: {} } } };
    const { hass, sent } = connected(() => saved);
    expect(await save(hass, () => undefined)).toEqual({ type: "custom:full-house" });
    expect(sent[1]!.url_path).toBeNull();
  });

  it("gives up when Home Assistant never answers", async () => {
    vi.useFakeTimers();
    const hass = fixtureHass({}, []);
    hass.callWS = () => new Promise(() => undefined);
    const failure = expect(save(hass, () => undefined)).rejects.toMatchObject({
      reason: "other",
      message: expect.stringMatching(/does not answer/),
    });
    await vi.advanceTimersByTimeAsync(15_000);
    await failure;
    vi.useRealTimers();
  });

  it("never overwrites a dashboard of another kind", async () => {
    const { hass, sent } = connected(() => ({ views: [] }));
    await expect(save(hass, () => undefined)).rejects.toMatchObject({
      message: expect.stringMatching(/no longer a Full House dashboard\.$/),
    });
    expect(sent).toHaveLength(1);
  });

  it("never saves what would break the dashboard", async () => {
    const { hass, sent } = connected(() => ({ strategy: { type: "custom:full-house" } }));
    const popups: PopupsConfig = {
      entities: { "light.a": { sections: [{ type: "entities", entities: ["Kitchen"] }] } },
    };
    await expect(save(hass, () => popups)).rejects.toMatchObject({
      message: expect.stringMatching(/needs a list of entities/),
    });
    expect(sent).toHaveLength(1);
  });

  it("tells a YAML dashboard from another failure", async () => {
    const failing = (message: string): HomeAssistant =>
      connected(({ type }) => {
        if (type === "lovelace/config") return { strategy: { type: "custom:full-house" } };
        throw { code: "error", message };
      }).hass;
    await expect(save(failing("Not supported"), () => undefined)).rejects.toMatchObject({
      reason: "yaml",
    });
    await expect(save(failing("Unauthorized"), () => undefined)).rejects.toMatchObject({
      reason: "other",
      message: "Unauthorized",
    });
  });
});

it.each<[string, string, unknown, boolean]>([
  ["is lost on the way", "lovelace/config/save", { code: 3, message: "Connection lost" }, true],
  ["is a refusal", "lovelace/config/save", { code: "unauthorized", message: "No" }, false],
  ["is missing before anything was sent", "lovelace/config", { message: "Lost" }, false],
])(
  "tells whether it may be saved all the same: the answer %s",
  async (_, failing, error, isLost) => {
    const { hass } = connected(({ type }) => {
      if (type === failing) throw error;
      return { strategy: { type: "custom:full-house" } };
    });
    await expect(save(hass, () => undefined)).rejects.toMatchObject({ isAnswerLost: isLost });
  },
);

describe("saveSettings", () => {
  const add = (id: string) => (config: FullHouseConfig) => ({
    ...config,
    hide: [...(config.hide ?? []), id],
  });

  /** A Home Assistant that keeps what it is given, each answer taking a moment. */
  const keeping = (): { hass: HomeAssistant; saved: () => FullHouseConfig } => {
    let kept: { strategy: FullHouseConfig } = { strategy: { type: "custom:full-house" } };
    const { hass } = connected(async ({ type, config }) => {
      const answer = structuredClone(kept);
      await new Promise((resolve) => setTimeout(resolve));
      if (type === "lovelace/config") return answer;
      kept = config as typeof kept;
      return null;
    });
    return { hass, saved: () => kept.strategy };
  };

  it("saves two changes that follow each other at once", async () => {
    const { hass, saved } = keeping();
    const popups = { entities: { "light.a": { title: "A" } } };
    await Promise.all([
      saveSettings(hass, "home", add("light.a")),
      savePopups(hass, "home", () => popups),
      saveSettings(hass, "home", add("light.b")),
    ]);
    expect(saved()).toEqual({ type: "custom:full-house", hide: ["light.a", "light.b"], popups });
  });

  it("goes on after a change that failed", async () => {
    const { hass, saved } = keeping();
    const broken = saveSettings(hass, "home", () => {
      throw new Error("no");
    });
    const next = saveSettings(hass, "home", add("light.b"));
    await expect(broken).rejects.toMatchObject({ reason: "other", message: "no" });
    await next;
    expect(saved().hide).toEqual(["light.b"]);
  });

  /** Whether the browser would ask before the page is left. */
  const isAsking = (): boolean =>
    !window.dispatchEvent(new Event("beforeunload", { cancelable: true }));

  it("lets the browser ask before the page is left, as long as anything is being saved", async () => {
    const { hass } = keeping();
    expect(isAsking()).toBe(false);
    const first = saveSettings(hass, "home", add("light.a"));
    const second = saveSettings(hass, "home", add("light.b"));
    expect(isAsking()).toBe(true);
    await first;
    expect(isAsking()).toBe(true);
    await second;
    expect(isAsking()).toBe(false);
  });

  it("no longer lets the browser ask after a failure", async () => {
    const { hass } = keeping();
    const broken = saveSettings(hass, "home", () => {
      throw new Error("no");
    });
    expect(isAsking()).toBe(true);
    await expect(broken).rejects.toMatchObject({ message: "no" });
    expect(isAsking()).toBe(false);
  });
});

describe("saving after Home Assistant has taken control", () => {
  const type = "custom:full-house";
  const views = [
    {
      title: "Old",
      path: "home",
      sections: [
        {
          cards: [{ type: "custom:fh-room-card", room: "living", dashboard: { type, title: "A" } }],
        },
        { cards: [{ type: "markdown", content: "Mine" }] },
      ],
    },
    { title: "Living room", icon: "mdi:sofa", path: "room-living", cards: [] },
    { title: "Living room", path: "mine", cards: [] },
  ];
  const living = (answer: Parameters<typeof connected>[0]) => {
    const { hass, sent } = connected(answer);
    const areas = fixtureHass({ living: "Living room" }, [{ id: "light.a", area: "living" }]);
    return { hass: { ...areas, callWS: hass.callWS }, sent };
  };
  type Sent = { full_house: FullHouseConfig; title?: string; views: typeof views };
  const saving = async (
    saved: object,
    change: (config: FullHouseConfig) => FullHouseConfig,
  ): Promise<Sent> => {
    const { hass, sent } = living(({ type: name }) => (name === "lovelace/config" ? saved : null));
    await saveSettings(hass, "home", change);
    return sent[1]!.config as Sent;
  };

  it("changes only the popups in the block", async () => {
    const saved = { title: "A", full_house: { type, style: "sky" }, views };
    const { hass, sent } = living(() => saved);
    const popups = { domains: { light: { title: "Lamp" } } };
    const next = { type, style: "sky", popups };
    expect(await savePopups(hass, "home", () => popups)).toEqual(next);
    expect(sent[1]!.config).toEqual({ ...saved, full_house: next });
    expect(shownDashboard(hass, "home")).toMatchObject({ source: "block", config: next });
  });

  it("lets one change follow the other there, too", async () => {
    let kept: object = { views };
    const { hass } = living(async ({ type: name, config }) => {
      const answer = structuredClone(kept);
      await new Promise((resolve) => setTimeout(resolve));
      if (name === "lovelace/config") return answer;
      kept = config as object;
      return null;
    });
    await Promise.all([
      saveSettings(hass, "home", (config) => ({ ...config, style: "sky" })),
      savePopups(hass, "home", () => ({ domains: { light: { title: "Lamp" } } })),
      saveSettings(hass, "home", (config) => ({ ...config, hide: ["light.a"] })),
    ]);
    expect(kept).toEqual({
      full_house: {
        type,
        title: "A",
        style: "sky",
        popups: { domains: { light: { title: "Lamp" } } },
        hide: ["light.a"],
      },
      views,
    });
  });

  it("creates the block from the first copy and leaves every card alone", async () => {
    const sent = await saving({ views }, (config) => ({ ...config, style: "sky" }));
    expect(sent).toEqual({ full_house: { type, title: "A", style: "sky" }, views });
  });

  it.each([
    ["B", "B"],
    [undefined, ""],
  ])("shows the title %s in the view as well", async (title, shown) => {
    const saved = { title: "A", full_house: { type, title: "A" }, views };
    const sent = await saving(saved, (config) => ({ ...config, title }));
    expect(sent.title).toBe(shown);
    expect(sent.views).toEqual([{ ...views[0], title: shown }, views[1], views[2]]);
  });

  it("shows name and icon of a room in its view, and the area's name without them", async () => {
    const rooms = { living: { name: "Lounge", icon: "mdi:lamp" }, gone: { name: "Gone" } };
    const named = await saving({ full_house: { type }, views }, (config) => ({ ...config, rooms }));
    expect(named.views).toEqual([
      views[0],
      { ...views[1], title: "Lounge", icon: "mdi:lamp" },
      views[2],
    ]);
    const saved = { full_house: { type, rooms }, views: named.views };
    const plain = await saving(saved, (config) => ({ ...config, rooms: undefined }));
    expect(plain.views[1]).toMatchObject({ title: "Living room", icon: "mdi:home-outline" });
  });

  it("hands out the block when the dashboard is kept in a file", async () => {
    const failing = (saved: object): HomeAssistant =>
      living(({ type: name }) => {
        if (name === "lovelace/config") return saved;
        throw { message: "Not supported" };
      }).hass;
    const popups = { domains: { light: { title: "Lamp" } } };
    await expect(savePopups(failing({ views }), "home", () => popups)).rejects.toMatchObject({
      reason: "yaml",
      block: { full_house: { type, title: "A", popups } },
    });
    await expect(
      savePopups(failing({ strategy: { type } }), "home", () => popups),
    ).rejects.toMatchObject({ reason: "yaml", block: undefined });
  });
});
