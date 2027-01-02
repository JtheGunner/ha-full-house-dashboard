import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { lampWithSwitch, LIGHT_PAIRS, PAIR, type FixtureEntity } from "../../test/fixture";
import { adminOf } from "../../test/found";
import { light, many, reading } from "../../test/homes/parts";
import { find, findAll, mount, textOf, withState } from "../../test/mount";
import { person } from "../../test/presence";
import { topicHass } from "../../test/topics";
import type { FullHouseConfig } from "../core/config";
import { markGenerated } from "../core/saved-dashboard";
import { forgetDashboards } from "../core/shown-dashboard";
import { chooseSource } from "../core/topics-edit";
import type { HomeAssistant } from "../core/types";
import { SuggestionsCard } from "./suggestions-card";

const NOW = new Date("2026-12-30T12:00:00Z");
const HOUR = 3_600_000;

const sensor = (device: string, key: string, rest: Partial<FixtureEntity> = {}): FixtureEntity => ({
  id: `sensor.${device}_${key}`,
  device,
  key,
  platform: `mystery_${device}`,
  ...rest,
});
/** Of one of two people. */
const health = [
  sensor("scale", "body_fat"),
  sensor("scale", "sleep"),
  person("ada", "home"),
  person("ben", "home"),
];
const environment = [sensor("station", "pollen")];
const energy = many(3, (index) => reading("power", `meter_${index}`));

/** All of one integration, so they are one question. */
const meters = many(300, (index) =>
  sensor(`water_${index}`, "use", {
    platform: "mystery_meters",
    attributes: { device_class: "water" },
  }),
);

const home = (entities: FixtureEntity[], language?: string): HomeAssistant =>
  adminOf(topicHass(entities, {}, language));

const generated = (settings: Partial<FullHouseConfig> = {}): FullHouseConfig => {
  const dashboard = { type: "custom:full-house", ...settings };
  markGenerated(dashboard);
  return dashboard;
};
const card = (hass: HomeAssistant, extra: object = {}, props: object = {}) =>
  mount<SuggestionsCard>("fh-suggestions-card", {
    hass,
    config: { type: "", dashboard: generated(), ...extra },
    ...props,
  });
/** What visibility Home Assistant was told about. */
const toldBy = (element: SuggestionsCard): unknown[] => {
  const told: unknown[] = [];
  element.addEventListener("card-visibility-changed", (event) =>
    told.push((event as CustomEvent).detail),
  );
  return told;
};
/** On a dashboard after "Take control", whose settings are only known once they are loaded. */
const takenOver = async (hass: HomeAssistant) => {
  const element = await card(hass, { dashboard: { type: "custom:full-house" } });
  const told = toldBy(element);
  expect(element.hidden).toBe(true);
  expect(findAll(element, "button")).toHaveLength(0);
  await new Promise((resolve) => setTimeout(resolve));
  await element.updateComplete;
  return { element, told };
};
interface Looking {
  discovery(hass: HomeAssistant): unknown;
}

beforeEach(() => {
  vi.useFakeTimers({ now: NOW, toFake: ["Date", "setInterval", "clearInterval"] });
  window.history.replaceState(null, "", "/full-house/home");
});
afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.restoreAllMocks();
  forgetDashboards();
});

describe("fh-suggestions-card", () => {
  it.each([
    ["en", health, "1 suggestion"],
    ["en", [...health, ...environment, ...energy], "3 suggestions"],
    ["en", meters, "1 suggestion"],
    ["de", health, "1 Vorschlag"],
    ["de", [...health, ...environment, ...energy], "3 Vorschläge"],
  ])("says in %s how many are open", async (language, entities, text) => {
    const element = await card(home(entities, language));
    expect(element.hidden).toBe(false);
    const button = find(element, "button");
    expect(textOf(button)).toBe(text);
    expect(button.hasAttribute("aria-label")).toBe(false);
    expect(findAll(element, "ha-icon").map((icon) => icon.getAttribute("aria-hidden"))).toEqual([
      "true",
      "true",
    ]);
  });

  it("opens What was found, and takes nothing away", async () => {
    const element = await card(home(health));
    find(element, "button").click();
    await element.updateComplete;
    expect(window.location.pathname).toBe("/full-house/topic-found");
    expect(textOf(find(element, "button"))).toBe("1 suggestion");
  });

  it.each([
    ["without a suggestion", home([light("lamp")]), {}, {}],
    ["for somebody who is no administrator", topicHass(health), {}, {}],
    ["while cards are edited", home(health), {}, { preview: true }],
  ])("leaves nothing behind %s", async (_, hass, extra, props) => {
    const element = await card(hass, extra, props);
    expect(element.hidden).toBe(true);
    expect(findAll(element, "button")).toHaveLength(0);
    // Else Home Assistant would take it off the page, and it could not come back.
    expect(element.connectedWhileHidden).toBe(true);
  });

  it("leaves nothing behind when its page is gone", async () => {
    const hass = { ...home(health), callWS: vi.fn() };
    hass.callWS.mockResolvedValue({ views: [{ path: "home" }] });
    const { element, told } = await takenOver(hass);
    expect(element.hidden).toBe(true);
    expect(findAll(element, "button")).toHaveLength(0);
    expect(told).toEqual([]);
  });

  it("waits for the saved settings, which can leave everything out", async () => {
    const left = chooseSource({ type: "custom:full-house" }, "scale", "leave_out");
    const views = [{ path: "home" }, { path: "topic-found" }];
    for (const [full_house, isHidden] of [
      [left, true],
      [{ type: "custom:full-house" }, false],
    ] as const) {
      const callWS = vi.fn().mockResolvedValue({ full_house, views });
      const { element, told } = await takenOver({ ...home(health), callWS });
      expect(element.hidden).toBe(isHidden);
      expect(told).toEqual(isHidden ? [] : [{ value: true }]);
      element.remove();
      forgetDashboards();
    }
  });

  it("counts by its own settings when there is no answer", async () => {
    const callWS = vi.fn().mockRejectedValue(new Error("down"));
    const { element } = await takenOver({ ...home(health), callWS });
    expect(textOf(find(element, "button"))).toBe("1 suggestion");
  });

  it("looks for nothing for somebody who is no administrator", async () => {
    const look = vi.spyOn(SuggestionsCard.prototype as unknown as Looking, "discovery");
    const hass = topicHass(health);
    const element = await card(hass);
    element.hass = withState(hass, "sensor.scale_sleep", "7");
    await element.updateComplete;
    expect(look).not.toHaveBeenCalled();
    await card(home(health));
    expect(look).toHaveBeenCalled();
  });

  it("appears when a choice elsewhere is taken back", async () => {
    const left = chooseSource({ type: "custom:full-house" }, "scale", "leave_out");
    const element = await card(home(health), { dashboard: generated(left) });
    const told = toldBy(element);
    expect(element.hidden).toBe(true);
    element.config = { type: "", dashboard: generated() };
    await element.updateComplete;
    expect(element.hidden).toBe(false);
    expect(textOf(find(element, "button"))).toBe("1 suggestion");
    expect(told).toEqual([{ value: true }]);
  });

  it("counts at once that one answer is enough for all of a kind", async () => {
    const plug = sensor("plug", "state", { id: "switch.plug", platform: "mystery_meters" });
    const element = await card(home([...meters, plug]));
    expect(textOf(find(element, "button"))).toBe("1 suggestion");
    const left = chooseSource({ type: "custom:full-house" }, "water_1", "leave_out");
    element.config = { type: "", dashboard: generated(left) };
    await element.updateComplete;
    expect(element.hidden).toBe(true);
  });

  it("appears once a value is known", async () => {
    const hass = home(health.map((entity) => ({ ...entity, state: "unknown" })));
    const element = await card(hass);
    expect(element.hidden).toBe(true);
    element.hass = withState(hass, "sensor.scale_sleep", "7");
    await element.updateComplete;
    expect(element.hidden).toBe(false);
  });

  it("appears once the device says it was synchronised", async () => {
    const old = { updated: new Date(NOW.getTime() - 72 * HOUR).toISOString() };
    const hass = home([
      ...health.map((entity) => ({ ...entity, ...old })),
      sensor("scale", "last_sync", {
        state: "unknown",
        category: "diagnostic",
        attributes: { device_class: "timestamp" },
      }),
    ]);
    const element = await card(hass);
    expect(element.hidden).toBe(true);
    element.hass = withState(hass, "sensor.scale_last_sync", NOW.toISOString());
    await element.updateComplete;
    expect(element.hidden).toBe(false);
  });

  it("goes when its value becomes too old, without a new state", async () => {
    const updated = new Date(NOW.getTime() - 24 * HOUR + 30_000).toISOString();
    const element = await card(home(health.map((entity) => ({ ...entity, updated }))));
    expect(element.hidden).toBe(false);
    await vi.advanceTimersByTimeAsync(60_000);
    await element.updateComplete;
    expect(element.hidden).toBe(true);
  });

  it("is not drawn by states that decide about nothing", async () => {
    const hass = home([...health, light("lamp")]);
    const element = await card(hass);
    const render = vi.spyOn(element as unknown as { render(): unknown }, "render");
    element.hass = withState(hass, "light.lamp", "on");
    await element.updateComplete;
    expect(render).not.toHaveBeenCalled();
  });
});

it("counts a lamp whose switch is off, until the user has decided", async () => {
  const hass = adminOf(topicHass(lampWithSwitch("kitchen"), { kitchen: "Kitchen" }));
  const element = await card(hass);
  expect(textOf(find(element, "button"))).toBe("1 suggestion");
  element.hass = withState(hass, PAIR.switchId, "on");
  await element.updateComplete;
  expect(findAll(element, "button")).toHaveLength(0);
  const settled = await card(hass, { dashboard: generated({ light_pairs: LIGHT_PAIRS }) });
  expect(findAll(settled, "button")).toHaveLength(0);
});
