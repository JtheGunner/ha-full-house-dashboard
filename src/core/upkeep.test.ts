import { describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../test/fixture";
import { largeHome } from "../../test/homes/large-home";
import { level } from "../../test/homes/parts";
import { discoveryOf, partsOf } from "./discovery/discovery";
import { buildHome } from "./home-model";
import { partLevels } from "./preset";
import type { HomeAssistant } from "./types";
import { upkeepOf } from "./upkeep";

const CONFIG = { type: "x" };
/** Sensors of one device, as `key unit state`. */
const deviceWith = (...sensors: string[]): FixtureEntity[] => [
  { id: "light.device", device: "device" },
  ...sensors.map((sensor, index) => {
    const [key = "", unit, state = "50"] = sensor.split(" ");
    return level(key, "device", undefined, {
      id: `sensor.${index}`,
      name: key,
      state,
      attributes: { unit_of_measurement: unit },
    });
  }),
];
const discover = (hass: HomeAssistant) => discoveryOf(hass, CONFIG, buildHome(hass, CONFIG));
const upkeep = (...sensors: string[]) => {
  const hass = fixtureHass({}, deviceWith(...sensors));
  return { hass, upkeep: upkeepOf(hass, CONFIG, discover(hass), "light.device")! };
};
/** The sensors of each part, the preferred one first. */
const partsIn = (...sensors: string[]): string[] =>
  upkeep(...sensors).upkeep.parts.map(({ sensor, also = [] }) =>
    [sensor, ...also.map((other) => other.sensor)]
      .map((id) => sensors[Number(id.slice("sensor.".length))])
      .join(" + "),
  );
const saysOf = (...sensors: string[]): string[] => {
  const { hass, upkeep: found } = upkeep(...sensors);
  return partLevels(hass, found).map(
    ({ source, isDue }) =>
      `${sensors[Number(source.slice("sensor.".length))]}${isDue ? " is due" : ""}`,
  );
};

describe("the sensors of one part", () => {
  it.each([
    ["Dreame", "mop_pad_left %", "mop_pad_time_left h"],
    ["Dreame", "tank_filter_left %", "tank_filter_time_left h"],
    ["Dreame", "fluffing_roller_dirty_left %", "fluffing_roller_dirty_time_left h"],
    ["Dreame", "roller_mop_filter_dirty_left %", "roller_mop_filter_dirty_time_left h"],
    ["Dreame", "water_outlet_filter_dirty_left %", "water_outlet_filter_dirty_time_left h"],
    ["Dreame", "main_brush_left %", "main_brush_time_left h"],
    ["VeSync", "filter_life %", "filter_remaining_days d"],
    ["TP-Link", "main_brush_remaining h", "main_brush_used h"],
    ["TP-Link", "side_brush_remaining h", "side_brush_used h"],
    ["TP-Link", "filter_remaining h", "filter_used h"],
    ["Xiaomi", "dust_filter_life_remaining %", "dust_filter_life_remaining_days d"],
    ["names without a common stem", "sensor_dirty_left %", "sensor_time_left h"],
  ])("are taken together (%s: %s, %s)", (_maker, first, second) => {
    expect(partsIn(first, second)).toEqual([`${first} + ${second}`]);
    expect(partsIn(second, first)).toEqual([`${first} + ${second}`]);
  });

  it("can be three", () => {
    const [percent, left, used] = [
      "filter_life_remaining %",
      "filter_left_time d",
      "filter_hours_used h",
    ];
    expect(partsIn(used, left, percent)).toEqual([[percent, left, used].join(" + ")]);
  });

  it.each([
    [["dust_filter_left %", "upper_filter_left %", "filter_left %", "filter_2_left %"]],
    [["dust_filter_left %", "upper_filter_time_left h", "filter_used h", "filter_2_life %"]],
    [["main_brush_left %", "side_brush_time_left h", "cleaning_brush_time_left h"]],
    // The same key, unit and meaning: nothing says which of them a time belongs to.
    [["marker %", "marker %", "marker %"]],
    [["filter_left %", "filter_left %", "filter_time_left h"]],
  ])("stay apart where they are of several parts (%j)", (sensors) => {
    expect(partsIn(...sensors)).toHaveLength(sensors.length);
  });

  it("merge nothing in a large home but the two of one filter", () => {
    const hass = largeHome();
    const discovery = discover(hass);
    const merged = new Set(discovery.rated.map(({ thing }) => thing));
    const lost = [...merged].flatMap((thing) => {
      const { parts = [] } = upkeepOf(hass, CONFIG, discovery, thing.facts[0]!.id) ?? {};
      const known = parts.map(({ sensor }) => sensor);
      return partsOf(discovery, thing)
        .map(({ sensor }) => sensor)
        .filter((sensor) => !known.includes(sensor));
    });
    expect(lost).toEqual(["sensor.purifier_filter_hours_used"]);
  });
});

describe("the order of parts", () => {
  it("compares times in one unit", () => {
    expect(
      saysOf("main_brush_left d 5", "side_brush_left h 10", "filter_left min 90", "mop_left w 1"),
    ).toEqual([
      "filter_left min 90",
      "side_brush_left h 10",
      "main_brush_left d 5",
      "mop_left w 1",
    ]);
  });
});

describe("the level of a part with several sensors", () => {
  it.each([
    ["the percentage first", ["filter_left % 60", "filter_time_left h 90"], "filter_left % 60"],
    [
      "the time where the percentage is unknown",
      ["filter_left % unknown", "filter_time_left h 0"],
      "filter_time_left h 0 is due",
    ],
    [
      "the time where only that is due",
      ["filter_left % 15", "filter_time_left h 0"],
      "filter_time_left h 0 is due",
    ],
    [
      "the percentage where both are due",
      ["filter_left % 5", "filter_time_left h 0"],
      "filter_left % 5 is due",
    ],
    [
      "the percentage where only that is due",
      ["filter_left % 5", "filter_time_left h 9"],
      "filter_left % 5 is due",
    ],
  ])("is %s", (_what, sensors, says) => expect(saysOf(...sensors)).toEqual([says]));
});

describe("a supply that says only whether it is fine", () => {
  const due = (id: string, state: string, attributes: Record<string, unknown>) => {
    const entity = { id, key: "filter_status", device: "device", state, attributes };
    const hass = fixtureHass({}, [{ id: "light.device", device: "device" }, entity]);
    const found = upkeepOf(hass, CONFIG, discover(hass), "light.device")!;
    return partLevels(hass, found).map(({ isDue }) => isDue);
  };
  const PROBLEM = { device_class: "problem" };
  const WORDS = { device_class: "enum", options: ["good", "replace"] };

  it.each<[string, string, Record<string, unknown>, boolean[]]>([
    ["binary_sensor.a", "on", PROBLEM, [true]],
    ["binary_sensor.a", "off", PROBLEM, [false]],
    ["sensor.a", "replace", WORDS, [true]],
    ["sensor.a", "good", WORDS, [false]],
  ])("%s is %s", (id, state, attributes, expected) =>
    expect(due(id, state, attributes)).toEqual(expected),
  );
});
