import { afterEach, describe, expect, it } from "vitest";
import { fixtureHass } from "../../test/fixture";
import { checkOptions, colorText, valueText, type OptionKind } from "./card-options";

const RULES: Record<string, OptionKind | { listOf: readonly string[] }> = {
  name: "text",
  hide_value: "flag",
  value_entity: "entity",
  entities: "entities",
  devices: "devices",
  color: "color",
  areas: "areas",
  tap_action: "action",
  buttons: "buttons",
  hide_chips: { listOf: ["weather", "lights"] },
};

const check = (config: object) => () => checkOptions(config, RULES);

afterEach(() => {
  document.documentElement.lang = "";
});

describe("checkOptions", () => {
  it.each([
    {},
    { name: undefined, color: null },
    { color: "47, 122, 76" },
    { color: [47, 122, 76] },
    { name: "", hide_value: false, value_entity: "sensor.a" },
    { entities: ["light.a", { entity: "light.b", name: "B", icon: "mdi:x" }] },
    { areas: ["living"], tap_action: { action: "none" }, hide_chips: ["lights"] },
    { buttons: [{ entity: "scene.a", icon: "mdi:x", tap_action: { action: "toggle" } }] },
    { buttons: ["light.kitchen", { entity: "scene.a" }] },
    { buttons: [{ entity: "scene.a", icon: null, tap_action: null }] },
    { devices: ["light.a", { entity: "light.b", name: null, icon: null }] },
    { grid_options: { columns: 6 } },
  ])("accepts %j", (config) => {
    expect(check(config)).not.toThrow();
  });

  it.each([
    ["name", 3, "needs a text"],
    ["hide_value", "yes", "must be true or false"],
    ["value_entity", "lamp", "needs an entity such as light.kitchen"],
    ["value_entity", { entity: "light.a" }, "needs an entity such as light.kitchen"],
    ["entities", ["light.a", { name: "B" }], "needs a list of entities such as light.kitchen"],
    ["color", "red", 'must look like "90, 160, 110"'],
    ["color", [47, 122], 'must look like "90, 160, 110"'],
    ["color", ["47", "122", "76"], 'must look like "90, 160, 110"'],
    ["areas", "living", "needs a list of area ids"],
    ["tap_action", "toggle", "needs an action such as action: toggle"],
    ["buttons", "light.lamp", "needs a list of entries with an entity"],
    ["buttons", ["lamp"], "needs a list of entries with an entity"],
    ["buttons", [null], "needs a list of entries with an entity"],
    ["devices", [{ entity: "light.a", name: 1 }], "needs a list of entities such as light.kitchen"],
    ["buttons", [{ icon: "mdi:x" }], "needs a list of entries with an entity"],
    ["buttons", [{ entity: "light.a", icon: 1 }], "needs a list of entries with an entity"],
    [
      "buttons",
      [{ entity: "light.a", tap_action: "toggle" }],
      "needs a list of entries with an entity",
    ],
    ["hide_chips", ["lights", "rain"], "must be a list of: weather, lights"],
    ["hide_chips", "lights", "must be a list of: weather, lights"],
  ])("rejects %s: %j", (option, value, reason) => {
    expect(check({ [option]: value })).toThrow(new Error(`Full House: ${option} ${reason}`));
  });

  it("speaks the language of the page", () => {
    document.documentElement.lang = "de";
    expect(check({ color: "red" })).toThrow('Full House: color muss so aussehen: "90, 160, 110"');
    expect(check({ hide_chips: 1 })).toThrow(
      "Full House: hide_chips muss eine Liste sein aus: weather, lights",
    );
  });
});

describe("colorText", () => {
  it("writes both spellings the same way", () => {
    expect(colorText([47, 122, 76])).toBe("47, 122, 76");
    expect(colorText("47, 122, 76")).toBe("47, 122, 76");
    expect(colorText(undefined)).toBeUndefined();
  });
});

describe("valueText", () => {
  it("masks a secret text, whatever its length", () => {
    const secret = (state: string, mode: string) => {
      const home = fixtureHass({}, [{ id: "text.code", state, attributes: { mode } }]);
      return valueText(home, { lightPairs: {} }, "text.code");
    };
    expect(secret("1", "password")).toBe("••••••");
    expect(secret("a much longer one", "password")).toBe("••••••");
    expect(secret("unknown", "password")).toBe("unknown");
    expect(secret("hello", "text")).toBe("hello");
  });

  const home = { lightPairs: {} };
  const hass = fixtureHass({}, [
    { id: "sensor.a", state: "21", attributes: { level: 0, on: false, empty: null } },
  ]);

  it("uses Home Assistant's own wording where there is one", () => {
    const formatting = {
      ...hass,
      formatEntityState: () => "21 °C",
      formatEntityAttributeValue: (_: unknown, attribute: string) => `${attribute}: 0 %`,
    };
    expect(valueText(formatting, home, "sensor.a")).toBe("21 °C");
    expect(valueText(formatting, home, "sensor.a", "level")).toBe("level: 0 %");
    expect(valueText(formatting, home, "sensor.a", "missing")).toBe("–");
    expect(valueText(formatting, home, "sensor.a", "empty")).toBe("–");
  });

  it("shows values that are falsy but real", () => {
    expect(valueText(hass, home, "sensor.a")).toBe("21");
    expect(valueText(hass, home, "sensor.a", "level")).toBe("0");
    expect(valueText(hass, home, "sensor.a", "on")).toBe("false");
  });

  it.each([
    ["sensor.gone", undefined],
    ["sensor.gone", "level"],
    ["sensor.a", "missing"],
    ["sensor.a", "empty"],
  ])("shows a dash for %s %s", (id, attribute) => {
    expect(valueText(hass, home, id, attribute)).toBe("–");
  });
});
