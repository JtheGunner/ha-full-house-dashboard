import { afterEach, describe, expect, it, vi } from "vitest";
import { fixtureHass } from "../../test/fixture";
import {
  forgetDashboards,
  noteDashboard,
  onDashboardAnswer,
  shownDashboard,
  type ShownDashboard,
} from "./shown-dashboard";
import type { HomeAssistant } from "./types";

type Message = { type: string; [key: string]: unknown };

function connected(answer: (message: Message) => unknown): {
  hass: HomeAssistant;
  sent: Message[];
  update: (url_path: string | null) => void;
  subscribed: () => number;
} {
  const sent: Message[] = [];
  const callbacks: ((event: { data: { url_path: string | null } }) => void)[] = [];
  const hass = fixtureHass({}, []);
  hass.callWS = (async (message: Message) => {
    sent.push(message);
    return answer(message);
  }) as HomeAssistant["callWS"];
  hass.connection = {
    subscribeEvents: (async (callback: (typeof callbacks)[number], type: string) => {
      if (type === "lovelace_updated") callbacks.push(callback);
      return () => undefined;
    }) as NonNullable<HomeAssistant["connection"]>["subscribeEvents"],
    subscribeMessage: async () => async () => undefined,
  };
  return {
    hass,
    sent,
    update: (url_path) => callbacks.forEach((callback) => callback({ data: { url_path } })),
    subscribed: () => callbacks.length,
  };
}

const settle = (): Promise<unknown> => new Promise((resolve) => setTimeout(resolve));

async function answered(saved: unknown): Promise<ShownDashboard> {
  const { hass } = connected(() => saved);
  expect(shownDashboard(hass, "home")).toBe("pending");
  await settle();
  return shownDashboard(hass, "home") as ShownDashboard;
}

const card = (style: string): object => ({
  type: "custom:fh-room-card",
  dashboard: { type: "custom:full-house", style },
});

afterEach(() => {
  forgetDashboards();
  vi.useRealTimers();
  window.history.replaceState(null, "", "/");
});

describe("shownDashboard", () => {
  it("takes the strategy of a dashboard of ours, where popups can be saved", async () => {
    const shown = await answered({ strategy: { type: "custom:full-house", style: "sky" } });
    expect(shown.config?.style).toBe("sky");
    expect(shown.canSavePopups).toBe(true);
    expect(shown.hasRoomPage("living")).toBe(true);
  });

  it("takes the configuration of a card after Home Assistant took over", async () => {
    const shown = await answered({
      views: [{ path: "home", sections: [{ cards: [card("rooms")] }] }, { path: "room-living" }],
    });
    expect(shown.config?.style).toBe("rooms");
    expect(shown.canSavePopups).toBe(true);
    expect(shown.hasRoomPage("living")).toBe(true);
    expect(shown.hasRoomPage("bath")).toBe(false);
  });

  it("knows the pages and the tiles of topics that are left after Home Assistant took over", async () => {
    const tile = { type: "custom:fh-topic-card", topic: "security" };
    const shown = await answered({
      views: [
        { path: "home", sections: [{ cards: [{ cards: [tile] }] }] },
        { path: "topic-today" },
      ],
    });
    expect(shown.hasPage("topic-today")).toBe(true);
    expect(shown.hasPage("topic-security")).toBe(false);
    expect([...shown.byHand!.topicTiles]).toEqual(["security"]);
    expect(shown.byHand!.hasToday).toBe(false);
  });

  it("knows the topics whose page has its card, apart from the tiles", async () => {
    const cards = [{ type: "custom:fh-security-card" }, { type: "custom:fh-household-card" }];
    const { byHand } = await answered({ views: [{ sections: [{ cards }] }] });
    expect([...byHand!.topicPages]).toEqual(["security", "household"]);
    expect(byHand!.topicTiles.size).toBe(0);
  });

  it("leaves pages and tiles to the strategy, and finds none on a foreign dashboard", async () => {
    const ours = await answered({ strategy: { type: "custom:full-house" } });
    expect(ours.hasPage("topic-today")).toBe(true);
    expect(ours.byHand).toBeUndefined();
    forgetDashboards();
    const foreign = await answered({ views: [] });
    expect(foreign.hasPage("topic-today")).toBe(false);
    expect(foreign.byHand!.topicTiles.size).toBe(0);
  });

  it("counts only the cards that are there, not those in a copy of the settings", async () => {
    const tile = { type: "custom:fh-topic-card", topic: "home" };
    const views = [{ title: "Mine", cards: [tile] }];
    const copy = { type: "custom:full-house", views };
    const today = { type: "custom:fh-today-card", dashboard: copy };
    const { byHand } = await answered({ full_house: copy, views: [{ cards: [today] }] });
    expect(byHand!.topicTiles.size).toBe(0);
    expect(byHand!.hasToday).toBe(true);
  });

  it.each([
    [[{ type: "vertical-stack", cards: [{ type: "custom:fh-moment-card" }] }], true],
    [[{ type: "custom:fh-today-card" }], false],
  ])("knows whether %j has the moment area", async (cards, hasMomentCard) => {
    const { byHand } = await answered({ views: [{ sections: [{ cards }] }] });
    expect(byHand!.hasMomentCard).toBe(hasMomentCard);
  });

  it.each([
    [{ next_event: true }, true],
    [{}, false],
    [{ next_event: false }, false],
    [{ next_event: true, room: "living" }, false],
    [{ next_event: true, hide_date: true }, false],
  ])("knows whether a header with %j shows what is on today", async (options, hasToday) => {
    const header = { type: "custom:fh-header-card", ...options };
    expect((await answered({ views: [{ cards: [header] }] })).byHand!.hasToday).toBe(hasToday);
  });

  it("knows the page of energy by its card", async () => {
    const cards = [{ type: "custom:fh-energy-page-card" }];
    const { byHand } = await answered({ views: [{ path: "topic-energy", cards }] });
    expect([...byHand!.fieldTopics]).toEqual(["energy"]);
  });

  it.each([
    ["a stack inside a stack", { cards: [{ cards: [{ cards: [card("sky")] }] }] }],
    ["the sidebar", { sidebar: { sections: [{ cards: [card("sky")] }] } }],
  ])("finds the configuration in %s", async (_, view) => {
    expect((await answered({ views: [view] })).config?.style).toBe("sky");
  });

  it.each([
    ["foreign", { views: [{ cards: [{ type: "tile", dashboard: "lovelace" }] }] }],
    ["of another strategy", { strategy: { type: "custom:mushroom-strategy" } }],
  ])("finds nothing on a dashboard that is %s", async (_, saved) => {
    const shown = await answered(saved);
    expect(shown.config).toBeUndefined();
    expect(shown.canSavePopups).toBe(false);
    expect(shown.hasRoomPage("living")).toBe(false);
  });

  it("asks for the dashboard of the current page", () => {
    window.history.replaceState(null, "", "/my-home/room-living");
    const { hass, sent } = connected(() => ({}));
    shownDashboard(hass);
    expect(sent).toEqual([{ type: "lovelace/config", url_path: "my-home" }]);
  });

  it("asks once per path, keeps the configuration and tells listeners once", async () => {
    const { hass, sent, subscribed } = connected(() => ({
      strategy: { type: "custom:full-house" },
    }));
    const listener = vi.fn();
    const stop = onDashboardAnswer(listener);
    shownDashboard(hass, "home");
    shownDashboard(hass, "home");
    await settle();
    const first = shownDashboard(hass, "home") as ShownDashboard;
    expect((shownDashboard(hass, "home") as ShownDashboard).config).toBe(first.config);
    expect(sent).toHaveLength(1);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(subscribed()).toBe(1);
    stop();
    shownDashboard(hass, "other");
    await settle();
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("asks again after the dashboard changed and keeps the old answer meanwhile", async () => {
    let style = "sky";
    const { hass, sent, update } = connected(() => ({
      strategy: { type: "custom:full-house", style },
    }));
    const styleNow = (): unknown => (shownDashboard(hass, null) as ShownDashboard).config?.style;
    shownDashboard(hass, null);
    await settle();
    update("elsewhere");
    expect(styleNow()).toBe("sky");
    expect(sent).toHaveLength(1);
    style = "rooms";
    update(null);
    expect(styleNow()).toBe("sky");
    expect(sent).toHaveLength(2);
    await settle();
    expect(styleNow()).toBe("rooms");
  });

  it("does not know after a failure, and asks again only after a while", async () => {
    vi.useFakeTimers();
    let isDown = true;
    const { hass, sent } = connected(() => {
      if (isDown) throw new Error("down");
      return { strategy: { type: "custom:full-house" } };
    });
    const listener = vi.fn(() => void shownDashboard(hass, "home"));
    const stop = onDashboardAnswer(listener);
    shownDashboard(hass, "home");
    await vi.advanceTimersByTimeAsync(0);
    expect(shownDashboard(hass, "home")).toBe("unknown");
    expect(listener).toHaveBeenCalledTimes(1);
    expect(sent).toHaveLength(1);
    isDown = false;
    await vi.advanceTimersByTimeAsync(30_000);
    expect(shownDashboard(hass, "home")).toBe("unknown");
    await vi.advanceTimersByTimeAsync(0);
    expect(shownDashboard(hass, "home")).toMatchObject({ canSavePopups: true });
    expect(sent).toHaveLength(2);
    stop();
  });

  it("does not know when no answer comes", async () => {
    vi.useFakeTimers();
    const hass = fixtureHass({}, []);
    hass.callWS = () => new Promise(() => undefined);
    shownDashboard(hass, "home");
    await vi.advanceTimersByTimeAsync(14_999);
    expect(shownDashboard(hass, "home")).toBe("pending");
    await vi.advanceTimersByTimeAsync(1);
    expect(shownDashboard(hass, "home")).toBe("unknown");
  });

  it("does not know at once without a connection", () => {
    expect(shownDashboard(fixtureHass({}, []), "home")).toBe("unknown");
  });

  it("takes over what has just been saved without asking", async () => {
    const { hass, sent } = connected(() => ({ full_house: { style: "rooms" } }));
    shownDashboard(hass, "home");
    await settle();
    const listener = vi.fn();
    const stop = onDashboardAnswer(listener);
    noteDashboard("home", { full_house: { style: "sky" } });
    expect(shownDashboard(hass, "home")).toMatchObject({
      source: "block",
      config: { style: "sky" },
    });
    expect(listener).toHaveBeenCalledTimes(1);
    expect(sent).toHaveLength(1);
    stop();
  });
});
