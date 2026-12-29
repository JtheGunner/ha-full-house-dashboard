import { describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../test/fixture";
import { partLevels } from "./preset";
import { isAlerting, vacuumPreset } from "./vacuum-preset";

const robot: FixtureEntity = { id: "vacuum.a", state: "docked", device: "robot" };
const own = (id: string, key: string, state = "unknown", unit?: string): FixtureEntity => ({
  id,
  key,
  state,
  device: "robot",
  attributes: unit ? { unit_of_measurement: unit } : {},
});

describe("vacuumPreset", () => {
  it("takes the setting of the whole vacuum, not that of a room", () => {
    const hass = fixtureHass({}, [
      robot,
      own("select.a_room_1_cleaning_mode", "cleaning_mode"),
      own("select.a_cleaning_mode", "cleaning_mode"),
      own("select.a_room_2_cleaning_mode", "cleaning_mode"),
    ]);
    expect(vacuumPreset(hass, "vacuum.a")?.settings).toEqual(["select.a_cleaning_mode"]);
  });

  it("does not take a room for the vacuum when the user has renamed its setting", () => {
    const hass = fixtureHass({}, [
      robot,
      own("select.how_the_vacuum_cleans_everything", "cleaning_mode"),
      own("select.a_room_1_cleaning_mode", "cleaning_mode"),
    ]);
    expect(vacuumPreset(hass, "vacuum.a")?.settings).toEqual([
      "select.how_the_vacuum_cleans_everything",
    ]);
  });

  it("never takes the setting of a room for that of the vacuum", () => {
    const room = own("select.a_room_1_cleaning_mode", "cleaning_mode");
    const whole = own("select.a_cleaning_mode", "cleaning_mode");
    const settings = (entities: FixtureEntity[], hide: string[] = []): string[] =>
      vacuumPreset(
        fixtureHass({}, [robot, own("sensor.error", "error"), ...entities]),
        "vacuum.a",
        hide,
      )!.settings;
    expect(settings([room])).toEqual([]);
    expect(settings([room, whole], ["select.a_cleaning_mode"])).toEqual([]);
    expect(settings([room, { ...whole, hidden: true }])).toEqual([]);
    expect(settings([room, whole])).toEqual(["select.a_cleaning_mode"]);
  });

  it.each(["living_room_2", "living_room_2_vacuum"])(
    "is not misled by a vacuum called %s",
    (name) => {
      const hass = fixtureHass({}, [
        { ...robot, id: `vacuum.${name}` },
        own(`select.${name}_room_1_cleaning_mode`, "cleaning_mode"),
        own(`select.${name}_room_1_cleaning_route`, "cleaning_route"),
        own(`select.${name}_cleaning_mode`, "cleaning_mode"),
        own(`sensor.${name}_filter_left`, "filter_left", "6", "%"),
      ]);
      const preset = vacuumPreset(hass, `vacuum.${name}`)!;
      expect(preset.settings).toEqual([`select.${name}_cleaning_mode`]);
      expect(preset.parts).toEqual([{ sensor: `sensor.${name}_filter_left`, reset: undefined }]);
    },
  );

  it("hides a part with its first sensor, although there is another one", () => {
    const hass = fixtureHass({}, [
      robot,
      own("sensor.filter", "filter_left", "2", "%"),
      own("sensor.filter_hours", "filter_time_left", "4", "h"),
    ]);
    expect(vacuumPreset(hass, "vacuum.a", ["sensor.filter"])).toBeUndefined();
  });

  it("pairs each part with its button, across the integrations", () => {
    const hass = fixtureHass({}, [
      robot,
      own("sensor.filter_hours", "filter_time_left", "4", "h"),
      own("sensor.filter", "filter_left", "2", "%"),
      own("button.filter", "reset_filter"),
      own("sensor.brush", "main_brush_time_left", "120", "h"),
      own("button.brush", "reset_main_brush_consumable"),
      own("sensor.round_mop", "lifespan_round_mop", "80", "%"),
      own("button.round_mop", "reset_lifespan_round_mop"),
      own("sensor.drying", "drying_left", "10", "min"),
    ]);
    const preset = vacuumPreset(hass, "vacuum.a")!;
    expect(preset.parts).toEqual([
      { sensor: "sensor.brush", reset: "button.brush" },
      { sensor: "sensor.filter", reset: "button.filter" },
      { sensor: "sensor.round_mop", reset: "button.round_mop" },
    ]);
    expect(partLevels(hass, preset).map(({ sensor, isDue }) => [sensor, isDue])).toEqual([
      ["sensor.filter", true],
      ["sensor.round_mop", false],
      ["sensor.brush", false],
    ]);
  });

  it("puts a part that is due before all others, whatever its unit", () => {
    const hass = fixtureHass({}, [
      robot,
      own("sensor.brush", "main_brush_left", "100", "%"),
      own("sensor.filter", "filter_time_left", "0", "h"),
      own("sensor.channel", "dirty_water_channel_dirty_left", "40", "%"),
      own("button.channel", "reset_dirty_water_channel"),
    ]);
    const levels = partLevels(hass, vacuumPreset(hass, "vacuum.a")!);
    expect(levels.map(({ sensor, reset }) => [sensor, reset])).toEqual([
      ["sensor.filter", undefined],
      ["sensor.channel", "button.channel"],
      ["sensor.brush", undefined],
    ]);
  });

  it("leaves out parts without a level", () => {
    const hass = fixtureHass({}, [
      robot,
      own("sensor.filter", "filter_left", "unavailable", "%"),
      own("sensor.brush", "main_brush_left", "", "%"),
    ]);
    expect(partLevels(hass, vacuumPreset(hass, "vacuum.a")!)).toEqual([]);
  });

  it("includes a station that is a device of its own, but no other device", () => {
    const hass = fixtureHass({}, [
      robot,
      { ...own("binary_sensor.dirty", "dirty_box_full"), device: "dock" },
      { ...own("binary_sensor.other", "clean_box_empty"), device: "other" },
    ]);
    hass.devices.robot!.identifiers = [["roborock", "abc"]];
    hass.devices.dock!.identifiers = [["roborock", "abc_dock"]];
    hass.devices.other!.identifiers = [["roborock", "xyz_dock"]];
    expect(vacuumPreset(hass, "vacuum.a")?.alerts).toEqual(["binary_sensor.dirty"]);
  });

  it("respects what is hidden and knows nothing about other devices", () => {
    const entities = [
      robot,
      own("sensor.error", "error"),
      { ...own("sensor.dock", "dock_error"), hidden: true },
    ];
    const hass = fixtureHass({}, entities);
    expect(vacuumPreset(hass, "vacuum.a", ["sensor.error"])).toBeUndefined();
    expect(vacuumPreset(hass, "sensor.error")).toBeUndefined();
    expect(vacuumPreset(fixtureHass({}, [{ id: "vacuum.a" }]), "vacuum.a")).toBeUndefined();
  });
});

describe("isAlerting", () => {
  it.each([
    ["sensor.a", "no_error", false],
    ["sensor.a", "0", false],
    ["sensor.a", "100", false],
    ["sensor.a", "unavailable", false],
    ["sensor.a", "main_brush_jammed", true],
    ["binary_sensor.a", "on", true],
    ["binary_sensor.a", "off", false],
    ["binary_sensor.a", "unavailable", false],
  ])("%s with %s: %s", (id, state, expected) => {
    expect(isAlerting(fixtureHass({}, [{ id, state }]), id)).toBe(expected);
  });
});
