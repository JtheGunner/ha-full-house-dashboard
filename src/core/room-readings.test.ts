import { describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../test/fixture";
import { isOnlySetting, readingsOfDevice } from "./room-readings";

const readings = (items: FixtureEntity[]): string[] => {
  const hass = fixtureHass({}, items);
  return readingsOfDevice(hass, Object.values(hass.entities));
};
const value = (
  key: string,
  device_class?: string,
  unit_of_measurement?: string,
  extra: Partial<FixtureEntity> = {},
): FixtureEntity => ({
  id: `sensor.${key}`,
  key,
  attributes: { device_class, unit_of_measurement },
  ...extra,
});

describe("a device that has only settings", () => {
  const setting = (id: string, extra: Partial<FixtureEntity> = {}): FixtureEntity => ({
    id,
    key: id.split(".")[1]!,
    category: "config",
    ...extra,
  });

  it("has a card, led by what people set most", () => {
    expect(readings([setting("number.offset"), setting("select.mode")])).toEqual(["select.mode"]);
  });

  it("has none for a lone setting, which belongs to another device, nor for its own upkeep", () => {
    const restart = setting("button.again", { attributes: { device_class: "restart" } });
    expect(readings([setting("number.offset")])).toEqual([]);
    expect(readings([setting("number.offset"), restart])).toEqual([]);
  });
});

describe("the values that stand for a device", () => {
  it("are never a weight, but a device one also presses has a card", () => {
    const weight = value("weight", "weight", "kg");
    const visits = value("visits_today");
    const clean: FixtureEntity = { id: "button.start_cleaning", key: "start_cleaning" };
    expect(readings([weight, visits])).toEqual([]);
    expect(readings([weight, visits, clean])).toEqual(["sensor.visits_today"]);
    expect(readings([weight, clean])).toEqual(["button.start_cleaning"]);
    const fill = value("fill_level", undefined, "%");
    expect(readings([weight, fill, clean])).toEqual(["sensor.fill_level"]);
  });

  it.each<[string, FixtureEntity[], string[]]>([
    [
      "the charge of a storage first",
      [value("power", "power", "W"), value("soc", "battery", "%", { category: "diagnostic" })],
      ["sensor.soc", "sensor.power"],
    ],
    [
      "the charge of a vehicle that tells how far it gets",
      [value("range", "distance", "km"), value("soc", "battery", "%")],
      ["sensor.soc", "sensor.range"],
    ],
    [
      "no battery of a mere sensor",
      [value("water", "water", "m³"), value("battery", "battery", "%")],
      ["sensor.water"],
    ],
    [
      "how full a tank is, before how warm it is",
      [value("tank_temperature", "temperature", "°C"), value("fill_level", undefined, "%")],
      ["sensor.fill_level", "sensor.tank_temperature"],
    ],
    [
      "the index of the air before its parts",
      [value("carbon_dioxide", "carbon_dioxide", "ppm"), value("air_quality", "enum")],
      ["sensor.air_quality", "sensor.carbon_dioxide"],
    ],
    [
      "only what a machine with a program does",
      [value("energy", "energy", "kWh"), value("machine_state", "enum")],
      ["sensor.machine_state"],
    ],
    [
      "one value of each kind, at most three",
      [
        value("power_phase_1", "power", "W"),
        value("total_power", "power", "W"),
        value("energy", "energy", "kWh"),
        value("gas", "gas", "m³"),
        value("water", "water", "m³"),
      ],
      ["sensor.total_power", "sensor.energy", "sensor.water"],
    ],
    [
      "a price only where there is nothing else",
      [value("price", undefined, "EUR/kWh"), value("energy", "energy", "kWh")],
      ["sensor.energy"],
    ],
    ["a price alone", [value("price", undefined, "EUR/kWh")], ["sensor.price"]],
    [
      "what it measures, not its button",
      [
        value("power", "power", "W"),
        { id: "event.knob", attributes: { device_class: "button" } },
        { id: "button.ping" },
      ],
      ["sensor.power"],
    ],
    [
      "the button of a remote control that has nothing to measure",
      [{ id: "event.knob", attributes: { device_class: "button" } }],
      ["event.knob"],
    ],
    [
      "the button that switches it, of several",
      [
        { id: "button.dry", key: "dry" },
        { id: "button.toggle_power", key: "toggle_power" },
      ],
      ["button.toggle_power"],
    ],
    [
      "whether it runs, before a problem",
      [
        { id: "binary_sensor.fault", attributes: { device_class: "problem" } },
        { id: "binary_sensor.pump", attributes: { device_class: "running" } },
      ],
      ["binary_sensor.pump"],
    ],
    [
      "what an integration keeps among its diagnostics",
      [value("status", "enum", undefined, { category: "diagnostic" })],
      ["sensor.status"],
    ],
  ])("are %s", (_title, items, expected) => {
    expect(readings(items)).toEqual(expected);
  });

  it.each<[string, FixtureEntity[]]>([
    ["somebody's body", [value("weight", "weight", "kg"), value("status", "enum")]],
    ["blood pressure", [value("systolic", undefined, "mmHg"), value("status", "enum")]],
    ["a computer", [value("memory", "data_size", "GB"), value("temperature", "temperature", "°C")]],
    ["a mere setting", [{ id: "switch.speaker_mute", key: "mute" }]],
  ])("are none for %s", (_title, items) => {
    expect(readings(items)).toEqual([]);
  });

  it("stay for a weather station that measures the air in mmHg", () => {
    const air = [
      value("carbon_dioxide", "carbon_dioxide", "ppm"),
      value("atmospheric_pressure", "atmospheric_pressure", "mmHg"),
    ];
    expect(readings(air)).toContain("sensor.carbon_dioxide");
  });
});

const named = (deviceName: string) => ({ device: "thing", deviceName });

describe("a lone setting", () => {
  const isSetting = (...items: FixtureEntity[]): boolean => {
    const hass = fixtureHass({}, items);
    return isOnlySetting(hass, Object.values(hass.entities));
  };

  it("is told by its key, or by its id beside the name of the device", () => {
    expect(isSetting({ id: "number.heating", key: "offset" })).toBe(true);
    expect(isSetting({ id: "switch.speaker_mute", ...named("Speaker") })).toBe(true);
    expect(isSetting({ id: "switch.kettle", ...named("Kettle") })).toBe(false);
    expect(isSetting({ id: "switch.tv_mute", ...named("TV") }, { id: "light.tv" })).toBe(false);
  });

  it("is never told by a name", () => {
    expect(isSetting({ id: "switch.max_lamp", ...named("Max lamp") })).toBe(false);
    expect(isSetting({ id: "switch.night_light_max", ...named("Night light Max") })).toBe(false);
  });
});

it("takes no value for a technical one because of a name", () => {
  const warm = { device_class: "temperature", unit_of_measurement: "°C" };
  const renamed = { id: "sensor.max_room_temperature", ...named("Thermometer"), attributes: warm };
  const chip = { ...renamed, id: "sensor.max_cpu_temperature" };
  expect(readings([renamed])).toEqual([renamed.id]);
  expect(readings([{ id: renamed.id, attributes: warm }])).toEqual([renamed.id]);
  expect(readings([chip])).toEqual([]);
});
