import { afterEach, describe, expect, it, vi } from "vitest";
import { fixtureHass } from "../../test/fixture";
import { currentUrlPath, saveDashboard, savePopups } from "./dashboard-store";
import type { FullHouseConfig, PopupsConfig } from "./config";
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

afterEach(() => window.history.replaceState(null, "", "/"));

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
      message: expect.stringMatching(/no longer a Full House dashboard/),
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

describe("saveDashboard", () => {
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
      saveDashboard(hass, "home", add("light.a")),
      savePopups(hass, "home", () => popups),
      saveDashboard(hass, "home", add("light.b")),
    ]);
    expect(saved()).toEqual({ type: "custom:full-house", hide: ["light.a", "light.b"], popups });
  });

  it("goes on after a change that failed", async () => {
    const { hass, saved } = keeping();
    const broken = saveDashboard(hass, "home", () => {
      throw new Error("no");
    });
    const next = saveDashboard(hass, "home", add("light.b"));
    await expect(broken).rejects.toMatchObject({ reason: "other", message: "no" });
    await next;
    expect(saved().hide).toEqual(["light.b"]);
  });
});
