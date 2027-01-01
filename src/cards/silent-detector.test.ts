import type { LitElement } from "lit";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { FixtureEntity } from "../../test/fixture";
import { detector, single } from "../../test/homes/parts";
import { find, findAll, mount, textOf, withState } from "../../test/mount";
import { topicHass } from "../../test/topics";
import { NOW } from "../../test/washer";
import { markGenerated } from "../core/saved-dashboard";
import { forgetDashboards } from "../core/shown-dashboard";
import { forgetLastReports } from "../core/topics/last-report";
import { forgetPresenceChecks } from "../core/topics/presence-store";
import type { HomeAssistant } from "../core/types";
import { openPopup } from "../popup/controller";

const SMOKE = "binary_sensor.smoke";
const ALARM = "alarm_control_panel.alarm";
const smoke = (state: string): FixtureEntity => ({
  ...detector("smoke", "smoke", "hall"),
  deviceName: "Detector",
  state,
});
const alarm = (state: string): FixtureEntity =>
  single("alarm_control_panel", "alarm", "hall", {
    state,
    deviceName: "House alarm",
    attributes: { friendly_name: "House alarm" },
  });
const others = [detector("door", "door", "hall"), detector("window", "window", "hall")];
const home = (...entities: FixtureEntity[]): HomeAssistant =>
  topicHass([...entities, ...others], { hall: "Hall" });

/** The same home with a past: the states of each entity, the last one right now. */
const withPast = (hass: HomeAssistant, past: Record<string, string[]>): HomeAssistant => ({
  ...hass,
  callWS: (async ({ type }: { type: string }) => {
    if (type !== "history/history_during_period") throw new Error("unknown command");
    return Object.fromEntries(
      Object.entries(past).map(([id, states]) => [
        id,
        states.map((s, index) => ({ s, lu: NOW.getTime() / 1000 - 60 + index })),
      ]),
    );
  }) as unknown as HomeAssistant["callWS"],
});

interface Shown {
  set: (hass: HomeAssistant) => Promise<void>;
  hint: () => string | null;
  list: () => string[];
  tile: () => string;
  page: () => string;
  count: () => string;
}

/** All places that tell a danger, as on the pages of one dashboard. */
async function show(hass: HomeAssistant, settings: object = {}): Promise<Shown> {
  const dashboard = { type: "custom:full-house", ...settings };
  markGenerated(dashboard);
  const card = (tag: string, config: object = {}): Promise<LitElement> =>
    mount<LitElement>(tag, { hass, config: { type: "", dashboard, ...config } });
  const pages = [
    { title: "Home", path: "home" },
    { title: "Security", path: "topic-security" },
  ];
  const header = await card("fh-header-card");
  const tile = await card("fh-topic-card", { topic: "security" });
  const page = await card("fh-security-card");
  const bar = await card("fh-navigation-card", { pages, current: "home" });
  const list = await card("fh-hints-card");
  const cards = [header, tile, page, bar, list];
  const settle = async (): Promise<void> => {
    for (let round = 0; round < 5; round++) await new Promise((done) => setTimeout(done));
    await Promise.all(cards.map((each) => each.updateComplete));
  };
  await settle();
  return {
    set: async (next) => {
      for (const each of cards) Object.assign(each, { hass: next });
      await settle();
    },
    hint: () => find(find(header, "fh-hint-chip"), "button").getAttribute("aria-label"),
    list: () => findAll(list, ".line").map(textOf),
    tile: () => [".figure", ".label"].map((part) => textOf(find(tile, part))).join(" | "),
    page: () => textOf(find(page, ".danger")),
    count: () => textOf(find(bar, ".count.warning")),
  };
}

beforeEach(() => void vi.useFakeTimers({ now: NOW, toFake: ["Date"] }));
afterEach(() => {
  document.querySelector("fh-popup")?.remove();
  document.body.replaceChildren();
  vi.useRealTimers();
  forgetDashboards();
  forgetPresenceChecks();
  forgetLastReports();
});

const DANGER = {
  hint: "Danger: Detector · Smoke · Detector not reachable · Hall. 1 hint",
  list: ["Detector Smoke · Detector not reachable Hall"],
  tile: "Smoke | Hall · 1 not reachable",
  page: "Smoke: Hall · 1 not reachable",
};
const said = ({ hint, list, tile, page }: Shown) => ({
  hint: hint(),
  list: list(),
  tile: tile(),
  page: page(),
});

describe("a detector that falls silent", () => {
  it.each(["unavailable", "unknown"])(
    "during its alarm stays a danger everywhere while it is %s",
    async (silence) => {
      const hass = home(smoke("on"));
      const shown = await show(hass);
      await shown.set(withState(hass, SMOKE, silence));
      expect(said(shown)).toEqual(DANGER);
      expect(shown.count()).toBe("1");
    },
  );

  it("is a danger no more when it is back and all is well", async () => {
    const hass = home(smoke("on"));
    const shown = await show(hass);
    await shown.set(withState(hass, SMOKE, "unavailable"));
    await shown.set(withState(hass, SMOKE, "off"));
    expect(shown.list()).toEqual([]);
    expect(shown.page()).toBe("No danger");
    // The next time it fails, that was not during an alarm.
    await shown.set(withState(hass, SMOKE, "unavailable"));
    expect(shown.list()).toEqual([]);
  });

  it("is a danger as before when it is back and still tells one", async () => {
    const hass = home(smoke("on"));
    const shown = await show(hass);
    await shown.set(withState(hass, SMOKE, "unavailable"));
    await shown.set(withState(hass, SMOKE, "on"));
    expect(shown.list()).toEqual(["Detector Smoke Hall"]);
  });

  it("without an alarm is only not reachable", async () => {
    const hass = home(smoke("off"));
    const shown = await show(hass);
    await shown.set(withState(hass, SMOKE, "unavailable"));
    expect(shown.hint()).toBe("No hints at the moment");
    expect(shown.list()).toEqual([]);
    expect(shown.page()).toBe("1 not reachable");
  });

  it("is a danger no more when it is removed", async () => {
    const hass = home(smoke("on"));
    const shown = await show(hass);
    await shown.set(withState(hass, SMOKE, "unavailable"));
    await shown.set(home());
    expect(shown.list()).toEqual([]);
  });

  it.each([
    ["shown", {}],
    ["hidden", { hide: ["security"] }],
  ])("is no danger when it is left out while Security is %s", async (_, topics) => {
    const hass = home(smoke("on"));
    const shown = await show(hass, { topics: { ...topics, leave_out: [SMOKE] } });
    await shown.set(withState(hass, SMOKE, "unavailable"));
    expect(shown.list()).toEqual([]);
  });

  it("stays a danger where the topic Security is hidden", async () => {
    const hass = home(smoke("on"));
    const shown = await show(hass, { topics: { hide: ["security"] } });
    await shown.set(withState(hass, SMOKE, "unavailable"));
    expect(shown.hint()).toBe(DANGER.hint);
    expect(shown.list()).toEqual(DANGER.list);
  });
});

describe("a dashboard that is opened after the detector fell silent", () => {
  it("knows from the past that there was an alarm", async () => {
    const hass = home(smoke("unavailable"));
    const shown = await show(withPast(hass, { [SMOKE]: ["off", "on", "unavailable"] }));
    expect(said(shown)).toEqual(DANGER);
  });

  it("knows from the past that there was none", async () => {
    const hass = home(smoke("unavailable"));
    const shown = await show(withPast(hass, { [SMOKE]: ["on", "off", "unavailable"] }));
    expect(shown.list()).toEqual([]);
    expect(shown.page()).toBe("1 not reachable");
  });

  it("only says that it is not reachable without a past", async () => {
    const shown = await show(home(smoke("unavailable")));
    expect(shown.list()).toEqual([]);
    expect(shown.page()).toBe("1 not reachable");
  });

  it("shows it in the open list of hints as well", async () => {
    const hass = withPast(home(smoke("unavailable")), { [SMOKE]: ["on", "unavailable"] });
    const dashboard = { type: "custom:full-house" };
    markGenerated(dashboard);
    openPopup(hass, dashboard, { hints: true });
    const popup = document.querySelector<LitElement>("fh-popup")!;
    const lines = (): string[] => findAll(find(popup, "fh-hint-list"), ".line").map(textOf);
    await vi.waitFor(() => expect(lines()).toEqual(DANGER.list));
  });
});

describe("an alarm system that falls silent", () => {
  it("after it went off stays a danger, and its own line says that it is not reachable", async () => {
    const hass = home(alarm("triggered"));
    const shown = await show(hass);
    await shown.set(withState(hass, ALARM, "unavailable"));
    expect(shown.list()).toEqual(["House alarm Alarm · Alarm system not reachable"]);
    expect(shown.tile()).toBe("Alarm | House alarm · 1 not reachable");
    expect(shown.page()).toBe("Alarm: House alarm · 1 not reachable");
    const line = findAll(document.querySelector("fh-security-card")!, ".line").map(textOf)[0];
    expect(line).toBe("House alarm Not reachable");
  });

  it.each(["pending", "armed_away"])("while it was %s is no danger", async (state) => {
    const hass = home(alarm(state));
    const shown = await show(hass);
    await shown.set(withState(hass, ALARM, "unavailable"));
    expect(shown.list()).toEqual([]);
  });
});
