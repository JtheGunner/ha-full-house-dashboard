import { afterEach, describe, expect, it, vi } from "vitest";
import { fixtureHass } from "../../test/fixture";
import { forgetIcons, iconOfEntity } from "./entity-icons";
import type { HomeAssistant } from "./types";

const TRACKER = {
  sensor: {
    open: { default: "mdi:folder-open" },
    load: { default: "mdi:gauge-empty", range: { "10": "mdi:gauge-low", "80": "mdi:gauge-full" } },
  },
  binary_sensor: { late: { default: "mdi:calendar-check", state: { on: "mdi:calendar-alert" } } },
};
const CLASSES = {
  sensor: { _: { default: "mdi:eye" }, duration: { default: "mdi:progress-clock" } },
  binary_sensor: { _: { default: "mdi:radiobox-blank", state: { on: "mdi:checkbox-marked" } } },
};

type Question = { type: string; category?: string; integration?: string };

interface Value {
  id?: string;
  state?: string;
  key?: string;
  attributes?: Record<string, unknown>;
}

const homeWith = ({ id = "sensor.value", state = "5", key, attributes }: Value): HomeAssistant => {
  const hass = fixtureHass({}, [{ id, state, attributes }]);
  Object.assign(hass.entities[id]!, { platform: "mystery_tracker", translation_key: key });
  hass.callWS = (async ({ category, integration }: Question) => ({
    resources: category === "entity" ? { [integration!]: TRACKER } : CLASSES,
  })) as unknown as HomeAssistant["callWS"];
  return hass;
};

/** The icon before and after Home Assistant has answered. */
const iconsOf = async (hass: HomeAssistant): Promise<[string, string]> => {
  const [state] = Object.values(hass.states);
  const before = iconOfEntity(hass, state, () => undefined);
  await new Promise((resolve) => setTimeout(resolve));
  // Only now is it known that the integration has none.
  iconOfEntity(hass, state, () => undefined);
  await new Promise((resolve) => setTimeout(resolve));
  return [before, iconOfEntity(hass, state, () => undefined)];
};

afterEach(forgetIcons);

describe("the icon of an entity", () => {
  it.each<[string, Value, string]>([
    ["is the one of its integration", { key: "open" }, "mdi:folder-open"],
    [
      "follows its state",
      { id: "binary_sensor.v", key: "late", state: "on" },
      "mdi:calendar-alert",
    ],
    [
      "is the usual one in any other state",
      { id: "binary_sensor.v", key: "late", state: "off" },
      "mdi:calendar-check",
    ],
    ["follows how high it is", { key: "load", state: "79.5" }, "mdi:gauge-low"],
    ["changes where the next range begins", { key: "load", state: "80" }, "mdi:gauge-full"],
    ["is the usual one below every range", { key: "load", state: "3" }, "mdi:gauge-empty"],
    ["is the usual one without a number", { key: "load", state: "unknown" }, "mdi:gauge-empty"],
    [
      "is that of its class otherwise",
      { attributes: { device_class: "duration" } },
      "mdi:progress-clock",
    ],
    [
      "is ours for a class we know",
      { attributes: { device_class: "humidity" } },
      "mdi:water-outline",
    ],
    ["is that of its domain without a class", { id: "binary_sensor.v" }, "mdi:radiobox-blank"],
    ["is that for its state too", { id: "binary_sensor.v", state: "on" }, "mdi:checkbox-marked"],
    [
      "is that of its domain when its class has none",
      { attributes: { device_class: "odd" } },
      "mdi:eye",
    ],
    ["is a general one when nobody has one", { id: "event.v" }, "mdi:eye-outline"],
  ])("%s", async (_, value, expected) => {
    expect((await iconsOf(homeWith(value)))[1]).toBe(expected);
  });

  it("is the one that the user or the entity itself chose, without a question", async () => {
    const hass = homeWith({ key: "open", attributes: { icon: "mdi:star" } });
    const ask = vi.spyOn(hass, "callWS" as never);
    expect(await iconsOf(hass)).toEqual(["mdi:star", "mdi:star"]);
    expect(ask).not.toHaveBeenCalled();
  });

  it("is asked for once for all entities, and everybody who waits hears of it", async () => {
    const hass = homeWith({ key: "open" });
    const ask = vi.spyOn(hass, "callWS" as never);
    const [first, second] = [vi.fn(), vi.fn()];
    const [state] = Object.values(hass.states);
    for (const heard of [first, second, first]) iconOfEntity(hass, state, heard);
    await new Promise((resolve) => setTimeout(resolve));
    expect(ask).toHaveBeenCalledTimes(1);
    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["refuses", () => Promise.reject(new Error("unknown command"))],
    [
      "answers something else",
      () => Promise.resolve({ resources: { mystery_tracker: { sensor: 3 } } }),
    ],
    ["answers nothing", () => Promise.resolve(null)],
  ])("is a general one when Home Assistant %s, and is not asked for again", async (_, answer) => {
    const hass = homeWith({ key: "open" });
    const ask = vi.fn(answer);
    hass.callWS = ask as unknown as HomeAssistant["callWS"];
    expect(await iconsOf(hass)).toEqual(["mdi:eye-outline", "mdi:eye-outline"]);
    const asked = ask.mock.calls.length;
    await iconsOf(hass);
    expect(ask).toHaveBeenCalledTimes(asked);
  });

  it("is a general one without a connection or a state", () => {
    const hass = homeWith({ key: "open" });
    delete hass.callWS;
    expect(iconOfEntity(hass, hass.states["sensor.value"], () => undefined)).toBe(
      "mdi:eye-outline",
    );
    expect(iconOfEntity(hass, undefined, () => undefined)).toBe("mdi:eye-outline");
  });
});
