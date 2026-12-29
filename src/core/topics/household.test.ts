import { describe, expect, it } from "vitest";
import type { FixtureEntity } from "../../../test/fixture";
import { button, level, single, unregistered, vacuum } from "../../../test/homes/parts";
import { itemsOf, topicHass } from "../../../test/topics";
import type { FullHouseConfig, TopicsConfig } from "../config";
import { householdOf, type HouseholdView, type Line } from "./household";

const NOW = new Date("2026-12-29T18:20:00Z");
const AREAS = { bath: "Bathroom", kitchen: "Kitchen" };

const machine = (
  name: string,
  state: string,
  area?: string,
  rest?: Partial<FixtureEntity>,
): FixtureEntity => ({
  id: `sensor.${name}`,
  device: name,
  deviceName: name,
  area,
  key: "state",
  platform: "ha_washdata",
  state,
  attributes: { device_class: "enum", options: ["off", "running", "finished", "interrupted"] },
  ...rest,
});
const progress = (name: string, area?: string): FixtureEntity =>
  level("progress", name, area, { deviceName: name, category: undefined, state: "10" });
const maintenance = (name: string, state: string, area?: string): FixtureEntity => ({
  id: `binary_sensor.${name}_due`,
  device: name,
  deviceName: name,
  area,
  key: "maintenance_due",
  platform: "ha_washdata",
  state,
});
const washer = (state: string, due = "off", name = "Washer", area?: string): FixtureEntity[] => [
  machine(name, state, area),
  maintenance(name, due, area),
  progress(name, area),
];
const ink = (
  state: string,
  attributes: Record<string, unknown> = {},
  name = "Black",
): FixtureEntity =>
  level("marker", "printer", undefined, {
    id: `sensor.printer_${name.toLowerCase()}`,
    name,
    deviceName: "Printer",
    state,
    attributes: { unit_of_measurement: "%", ...attributes },
  });
const plant = (state: string, problems?: unknown, id = "plant.fern"): FixtureEntity => ({
  ...unregistered(id, state),
  attributes: { friendly_name: "Fern", problems },
});

const view = (
  entities: FixtureEntity[],
  {
    topics,
    config,
    language,
  }: { topics?: TopicsConfig; config?: Partial<FullHouseConfig>; language?: string } = {},
): HouseholdView => {
  const hass = topicHass(entities, AREAS, language);
  return householdOf(hass, { type: "x", ...config }, itemsOf(hass, topics), NOW);
};
const brief = (lines: Line[]): string[] => lines.map(({ name, text }) => `${name}: ${text}`);

describe("what needs the user", () => {
  it("puts the finished machine first, then maintenance, worn parts and plants", () => {
    const { needs } = view([
      plant("problem"),
      ink("5"),
      ...washer("off", "on", "Dryer"),
      ...washer("finished"),
    ]);
    expect(brief(needs)).toEqual([
      "Washer: Finished",
      "Dryer: Maintenance due",
      "Printer: Black 5 %",
      "Fern: Needs care",
    ]);
  });

  it("warns of everything but a finished machine", () => {
    const { needs } = view([
      ...washer("finished"),
      ...washer("interrupted", "off", "Dryer"),
      ink("5"),
      plant("problem"),
    ]);
    expect(needs.map(({ isWarning }) => isWarning)).toEqual([false, true, true, true]);
  });

  it("has one line per device with all its reasons", () => {
    const { needs } = view([...washer("finished", "on"), ink("5"), ink("3", {}, "Cyan")]);
    expect(brief(needs)).toEqual([
      "Washer: Finished · Maintenance due",
      "Printer: Cyan 3 % · Black 5 %",
    ]);
    expect(needs[1]!.level).toBe(3);
  });

  it("sorts equally urgent ones by the order of the rooms", () => {
    const entities = [
      ...washer("finished", "off", "A"),
      ...washer("finished", "off", "B", "kitchen"),
      ...washer("finished", "off", "C", "bath"),
    ];
    const names = (config?: Partial<FullHouseConfig>): string[] =>
      view(entities, { config }).needs.map(({ name }) => name);
    expect(names()).toEqual(["C", "B", "A"]);
    expect(names({ room_order: ["kitchen"] })).toEqual(["B", "C", "A"]);
  });

  it("speaks German", () => {
    const { needs } = view([...washer("finished", "on"), plant("problem")], { language: "de" });
    expect(brief(needs)).toEqual(["Washer: Fertig · Wartung fällig", "Fern: Braucht Pflege"]);
  });

  it("ignores what is not shown", () => {
    const { needs, fine, machines } = view([plant("problem"), ...washer("finished")], {
      topics: { leave_out: ["plant.fern", "sensor.Washer"] },
    });
    expect([needs, fine, machines]).toEqual([[], [], []]);
  });
});

describe("parts that wear out", () => {
  it.each([
    ["20", { marker_low_level: 20 }, true],
    ["21", { marker_low_level: 20 }, false],
    ["10", {}, true],
    ["11", {}, false],
    ["8", { marker_low_level: 5 }, false],
    ["10", { marker_low_level: -1 }, true],
  ])("ink at %s with %j is due: %s", (state, attributes, isDue) => {
    const { needs, fine } = view([ink(state, attributes)]);
    expect([needs.length, fine.length]).toEqual(isDue ? [1, 0] : [0, 1]);
  });

  const part = (key: string, state: string, unit: string): FixtureEntity =>
    level(key, "hood", "kitchen", {
      name: "Filter",
      deviceName: "Hood",
      state,
      attributes: { unit_of_measurement: unit },
    });

  it("are due by the time that is left at 0 only", () => {
    expect(brief(view([part("filter_time_left", "0", "h")]).needs)).toEqual(["Hood: Filter 0 h"]);
    const { fine } = view([part("filter_time_left", "1", "h")]);
    expect(brief(fine)).toEqual(["Hood: Filter 1 h"]);
    expect(fine[0]!.level).toBeUndefined();
  });

  it("turn a used percentage round, and say so", () => {
    const { needs } = view([part("filter_used", "95", "%")]);
    expect(needs).toMatchObject([{ text: "Filter 5 % left", level: 5 }]);
    expect(brief(view([part("filter_used", "5", "%")]).fine)).toEqual(["Hood: Filter 95 % left"]);
  });

  it("follow the answer of the user", () => {
    const used = { used: ["sensor.hood_filter"] };
    expect(view([part("filter", "95", "%")], { topics: used }).needs).toHaveLength(1);
    const show = { show: ["sensor.hood_filter"] };
    expect(view([part("filter", "95", "%")], { topics: show }).fine).toHaveLength(1);
  });

  it("are never due by a used time", () => {
    for (const state of ["0", "9000"]) {
      const { needs, fine } = view([part("filter_used", state, "h")]);
      expect(needs).toEqual([]);
      expect(brief(fine)).toEqual([`Hood: Filter ${state} h used`]);
    }
  });

  it("open the device itself where it has a popup, whichever part is due", () => {
    const { fine } = view([part("filter_left", "50", "%"), single("fan", "hood", "kitchen")]);
    expect(fine).toMatchObject([{ entity: "fan.hood", icon: "mdi:fan" }]);
    const order = (black: string, cyan: string): string =>
      view([ink(black), ink(cyan, {}, "Cyan")]).needs[0]!.entity;
    expect(order("1", "2")).toBe(order("2", "1"));
  });

  it("say only what is known", () => {
    for (const state of ["unknown", "unavailable", "", "-2"]) {
      const { needs, fine, unreachable } = view([ink(state), ink("60", {}, "Cyan")]);
      expect(needs).toEqual([]);
      expect(brief(fine)).toEqual(["Printer: Cyan 60 %"]);
      expect(unreachable).toBe(0);
    }
  });
});

describe("a plant", () => {
  const text = (problems: unknown, language?: string): string =>
    view([plant("problem", problems)], { language }).needs[0]!.text;

  it("names its problems", () => {
    expect(text([{ sensor_type: "moisture", status: "Low" }])).toBe("Moisture too low");
    expect(text([{ sensor_type: "moisture", status: "low" }], "de")).toBe("Feuchtigkeit zu tief");
    expect(
      text([
        { sensor_type: "temperature", status: "high" },
        { sensor_type: "illuminance", status: "low" },
      ]),
    ).toBe("Temperature too high · Brightness too low");
  });

  it.each([
    [undefined],
    ["none"],
    [[]],
    [[null, "x", {}]],
    [[{ sensor_type: "aura", status: "low" }]],
    [[{ sensor_type: "moisture", status: "odd" }]],
    [[{ sensor_type: "constructor", status: "low" }]],
  ])("only needs care with %j", (problems) => {
    expect(text(problems)).toBe("Needs care");
  });

  it("is fine without a problem", () => {
    expect(view([plant("ok")]).fine).toMatchObject([
      { entity: "plant.fern", name: "Fern", text: "Ok" },
    ]);
  });
});

describe("several plants on one device", () => {
  it("share a line, and one that is offline does not hide the problem of another", () => {
    const herb = (name: string, state: string): FixtureEntity =>
      single("plant", name, "kitchen", { device: "bed", deviceName: "Herb bed", state });
    const { needs, unreachable } = view([herb("basil", "unavailable"), herb("mint", "problem")]);
    expect(brief(needs)).toEqual(["Herb bed: Needs care"]);
    expect(unreachable).toBe(0);
    expect(brief(view([herb("basil", "unavailable"), herb("mint", "ok")]).fine)).toEqual([
      "Herb bed: Ok",
    ]);
  });
});

describe("machines, vacuums and what cannot be reached", () => {
  it("lists machines and vacuums in their place", () => {
    const { machines, vacuums, needs, fine } = view([
      ...washer("running"),
      ...vacuum("robot", "kitchen").map((entity) => ({ ...entity, state: "50" })),
      single("lawn_mower", "mower", undefined, { state: "docked" }),
    ]);
    expect(machines.map(({ entity }) => entity)).toEqual(["sensor.Washer"]);
    expect(vacuums).toEqual(["vacuum.robot", "lawn_mower.mower"]);
    expect(needs).toEqual([]);
    expect(fine.map(({ entity }) => entity)).toEqual(["vacuum.robot"]);
  });

  it("counts devices that cannot be reached, and says neither good nor bad of them", () => {
    for (const state of ["unavailable", "unknown"]) {
      const { needs, fine, unreachable, machines } = view([
        ...washer(state, "on"),
        plant(state),
        ink(state),
        ink(state, {}, "Cyan"),
      ]);
      expect([needs, fine, unreachable]).toEqual([[], [], 3]);
      expect(machines).toHaveLength(1);
    }
  });

  it("does not ask for the parts of a vacuum that is offline", () => {
    const [robot, ...parts] = vacuum("robot");
    const { needs, unreachable } = view([
      { ...robot!, state: "unavailable" },
      ...parts.map((part) => ({ ...part, state: "1" })),
      button("empty", "robot"),
    ]);
    expect([needs, unreachable]).toEqual([[], 1]);
  });

  it("drops what is gone since the dashboard was built", () => {
    const hass = topicHass([...washer("finished"), plant("problem"), ink("5")]);
    const items = itemsOf(hass);
    expect(householdOf({ ...hass, states: {} }, { type: "x" }, items, NOW)).toEqual({
      machines: [],
      vacuums: [],
      needs: [],
      fine: [],
      unreachable: 0,
    });
  });
});
