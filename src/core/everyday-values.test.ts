import { describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../test/fixture";
import {
  entityOf,
  everydayEntities,
  isMainSwitch,
  isTechnical,
  measuresAir,
  valueOf,
  type Entity,
} from "./everyday-values";

const entities = (list: FixtureEntity[]): Entity[] => {
  const hass = fixtureHass({}, list);
  return list.map(({ id }) => entityOf(hass, hass.entities[id]!));
};
const sensor = (key: string, unit?: string, device_class?: string): Entity =>
  entities([
    {
      id: `sensor.thing_${key}`,
      key,
      attributes: { unit_of_measurement: unit, device_class },
    },
  ])[0]!;

describe("what a sensor tells", () => {
  it.each([
    ["battery", "%", "battery", "charge"],
    ["gas_used", "m³", undefined, "usage"],
    ["conveyed_air", "m³", "volume", "usage"],
    ["content", "L", "volume", "volume"],
    ["flow_now", "L/min", undefined, "flow"],
    ["radon", "Bq/m³", undefined, "pollutant"],
    ["current_price", "EUR/kWh", undefined, "price"],
    ["carbon", "gCO2eq/kWh", undefined, undefined],
    ["screen_position", "%", undefined, "position"],
    ["salt_level", "%", undefined, "level"],
    ["black_toner_level", "%", undefined, "supply"],
    ["brightness_level", "%", undefined, undefined],
    ["air_quality_index", undefined, undefined, "air_quality"],
    ["washer_state", undefined, "enum", "status"],
    ["tomorrow_status", undefined, "enum", "report"],
    ["operating_mode", undefined, "enum", "mode"],
    ["ph", undefined, undefined, "ph"],
  ])("%s in %s of class %s is %s", (key, unit, deviceClass, value) => {
    expect(valueOf(sensor(key, unit, deviceClass))).toBe(value);
  });

  it.each([
    ["internal_temperature", "°C", "temperature"],
    ["max_power", "W", "power"],
    ["download_throughput", "m³", undefined],
  ])("%s is technical", (key, unit, deviceClass) => {
    expect(valueOf(sensor(key, unit, deviceClass))).toBeUndefined();
  });

  it("takes the inside of a roast for no electronics", () => {
    const [probe] = entities([{ id: "sensor.probe_1_internal_temperature" }]);
    expect(isTechnical(probe!)).toBe(false);
  });
});

describe("a thermometer", () => {
  const air = sensor("temperature", "°C", "temperature");
  const power = sensor("power", "W", "power");
  const humidity = sensor("humidity", "%", "humidity");

  it("measures the air, unless the device warms itself or its key names something else", () => {
    expect(measuresAir(air, [air])).toBe(true);
    expect(measuresAir(air, [air, power])).toBe(false);
    expect(measuresAir(sensor("water_temperature", "°C", "temperature"), [])).toBe(false);
  });

  it("measures the air beside the humidity, whatever the device runs on", () => {
    expect(measuresAir(air, [air, humidity, power])).toBe(true);
  });
});

it("knows the switch of the device from one of its options", () => {
  const [plug, relay, option] = entities([
    { id: "switch.plug" },
    { id: "switch.pool_pump", key: "filtration" },
    { id: "switch.pool_winter", key: "winter" },
  ]);
  expect([plug!, relay!, option!].map(isMainSwitch)).toEqual([true, true, false]);
});

describe("the list of all that a device offers", () => {
  const list = (items: FixtureEntity[]): string[] => {
    const hass = fixtureHass({}, items);
    return everydayEntities(hass, Object.values(hass.entities));
  };
  const ITEMS: FixtureEntity[] = [
    { id: "number.installer", key: "offset", category: "config" },
    { id: "sensor.chip", key: "chip_temperature", attributes: { device_class: "temperature" } },
    { id: "select.mode", key: "mode" },
    { id: "switch.pump", key: "pump" },
    { id: "sensor.water", key: "water_temperature", attributes: { device_class: "temperature" } },
    { id: "binary_sensor.leak", attributes: { device_class: "moisture" } },
    { id: "sensor.charge", attributes: { device_class: "battery", unit_of_measurement: "%" } },
  ];

  it("starts with what people want to know and operate, without the settings of an installer", () => {
    expect(list(ITEMS)).toEqual([
      "sensor.charge",
      "binary_sensor.leak",
      "sensor.water",
      "switch.pump",
      "select.mode",
      "sensor.chip",
    ]);
  });

  it("keeps its order whatever the states are", () => {
    const changed = ITEMS.map((item) => ({ ...item, state: "unavailable" }));
    expect(list(changed)).toEqual(list(ITEMS));
  });

  it("leaves room for other kinds beside many alike, and ends somewhere", () => {
    const probes = Array.from({ length: 30 }, (_, index) => ({
      id: `sensor.probe_${index}`,
      attributes: { device_class: "temperature" },
    }));
    const ids = list([...probes, { id: "switch.heater" }]);
    expect(ids).toHaveLength(16);
    expect(ids).toContain("switch.heater");
  });
});
