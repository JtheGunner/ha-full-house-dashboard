import { describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../../test/fixture";
import { addRow, isWorthReading, relevantEntities, UNKNOWN } from "./recording";
import type { Change, Kind } from "./types";

const classed = (id: string, device_class: string, more: Partial<FixtureEntity> = {}) => ({
  id,
  attributes: { device_class },
  ...more,
});
const idsIn = (entities: FixtureEntity[], isPrivate?: (id: string) => boolean): string[] =>
  relevantEntities(fixtureHass({ hall: "Hall" }, entities), isPrivate).map(({ id }) => id);

describe("the relevant entities", () => {
  it("are told by domain and class, with their device and area", () => {
    const hass = fixtureHass({ hall: "Hall" }, [
      classed("sensor.power", "power"),
      classed("sensor.warmth", "temperature"),
      classed("sensor.brightness", "illuminance", { area: "hall", device: "multi" }),
      classed("binary_sensor.radar", "presence"),
      classed("binary_sensor.seat", "occupancy"),
      classed("binary_sensor.hall", "motion", { area: "hall", device: "multi" }),
      classed("binary_sensor.gate", "garage_door"),
      { id: "light.hall", area: "hall" },
      { id: "switch.plug", unregistered: true },
      classed("sensor.battery", "battery"),
      classed("sensor.odd", "constructor"),
      classed("binary_sensor.power", "power"),
      classed("cover.window", "window"),
      { id: "sensor.plain" },
    ]);
    expect(relevantEntities(hass)).toEqual([
      { id: "binary_sensor.gate", kind: "contact", device: null, area: null },
      { id: "binary_sensor.hall", kind: "motion", device: "multi", area: "hall" },
      { id: "binary_sensor.radar", kind: "occupancy", device: null, area: null },
      { id: "binary_sensor.seat", kind: "occupancy", device: null, area: null },
      { id: "light.hall", kind: "light", device: null, area: "hall" },
      { id: "sensor.brightness", kind: "illuminance", device: "multi", area: "hall" },
      { id: "sensor.power", kind: "power", device: null, area: null },
      { id: "switch.plug", kind: "switch", device: null, area: null },
    ]);
  });

  it("are none that are hidden or about a device itself", () => {
    const entities: FixtureEntity[] = [
      { id: "light.seen" },
      { id: "light.hidden", hidden: true },
      { id: "switch.setting", category: "config" },
      classed("sensor.chip", "illuminance", { category: "diagnostic" }),
    ];
    const hass = fixtureHass({}, entities);
    // Disabled: it is in the registry, but has no state.
    hass.entities["light.off"] = { entity_id: "light.off" };
    expect(relevantEntities(hass).map(({ id }) => id)).toEqual(["light.seen"]);
  });

  it("are none of a device that somebody wears, also when the value about the body is hidden", () => {
    const watch = { device: "watch" };
    const scale = { device: "scale" };
    const entities = [
      { id: "sensor.pulse", key: "heart_rate", hidden: true, ...watch },
      classed("sensor.skin", "illuminance", watch),
      {
        id: "sensor.weight",
        attributes: { device_class: "weight", unit_of_measurement: "kg" },
        ...scale,
      },
      classed("sensor.scale_warmth", "illuminance", scale),
      { id: "sensor.steps", key: "steps", device: "band" },
      classed("sensor.band_light", "illuminance", { device: "band" }),
      classed("sensor.room", "illuminance", { device: "thermometer" }),
    ];
    expect(idsIn(entities)).toEqual(["sensor.room"]);
  });

  it("are none of a phone, but those of a plug that the router knows", () => {
    const tracker = (device: string, source_type: string): FixtureEntity => ({
      id: `device_tracker.${device}`,
      device,
      attributes: { source_type },
    });
    expect(
      idsIn([
        tracker("phone", "gps"),
        classed("sensor.phone_light", "illuminance", { device: "phone" }),
        tracker("plug", "router"),
        { id: "switch.plug", device: "plug" },
      ]),
    ).toEqual(["switch.plug"]);
  });

  it("are none of a tag, nor of a phone whose tracker says nothing at the moment", () => {
    const tracker = (device: string, attributes: object): FixtureEntity[] => [
      { id: `device_tracker.${device}`, device, attributes: { ...attributes } },
      classed(`sensor.${device}_light`, "illuminance", { device }),
    ];
    expect(
      idsIn([...tracker("tag", { source_type: "bluetooth_le" }), ...tracker("phone", {})]),
    ).toEqual([]);
  });

  it("are the lamps of a group, but not the group", () => {
    const groups = [
      { id: "light.all", device: "all", attributes: { group_entities: ["light.a"] } },
      { id: "light.both", attributes: { entity_id: ["light.a"] } },
    ];
    expect(idsIn([{ id: "light.a" }, ...groups])).toEqual(["light.a"]);
  });

  it("leave out what the caller calls private", () =>
    expect(idsIn([{ id: "light.a" }, { id: "light.b" }], (id) => id === "light.a")).toEqual([
      "light.b",
    ]));

  it("contain what is unavailable, which is told apart", () => {
    const hass = fixtureHass({}, [
      { id: "light.a", state: "unavailable" },
      { id: "switch.b", state: "unavailable" },
      { id: "switch.c", state: "unknown" },
    ]);
    const entities = relevantEntities(hass);
    // A lamp is unavailable while the switch in the wall is off.
    expect(entities.map((entity) => isWorthReading(hass, entity))).toEqual([true, false, true]);
  });
});

describe("the rows of an answer", () => {
  const read = (kind: Kind, rows: unknown[], start = 0): Change[] => {
    const changes: Change[] = [];
    for (const row of rows) addRow(changes, kind, row, start);
    return changes;
  };
  const states = (...said: unknown[]) => said.map((s, index) => ({ s, lu: index + 1 }));

  it("become changes, each only once", () => {
    expect(read("light", states("off", "on", "on", "off"))).toEqual([
      [1000, 0],
      [2000, 1],
      [4000, 0],
    ]);
    expect(read("power", states("1.5", "1.50", "-2"))).toEqual([
      [1000, 1.5],
      [3000, -2],
    ]);
  });

  it("do not count a gap as off", () => {
    expect(read("motion", states("unavailable", "on", "unavailable", "unknown", "on"))).toEqual([
      [2000, 1],
      [3000, UNKNOWN],
      [5000, 1],
    ]);
    expect(read("power", states("3", "", "unknown", "Infinity", "3"))).toEqual([
      [1000, 3],
      [2000, UNKNOWN],
      [5000, 3],
    ]);
  });

  it("begin with a gap only for a lamp, whose absence tells something", () => {
    const rows = states("unavailable", "on");
    expect(read("light", rows)).toEqual([
      [1000, UNKNOWN],
      [2000, 1],
    ]);
    expect(read("contact", rows)).toEqual([[2000, 1]]);
  });

  it("begin no earlier than what was asked for", () =>
    expect(read("light", states("on", "off"), 1500)).toEqual([
      [1500, 1],
      [2000, 0],
    ]));

  it("are left out when they are broken", () =>
    expect(read("light", [null, "on", { s: "on" }, { s: "on", lu: "soon" }])).toEqual([]));
});
