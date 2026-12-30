import { describe, expect, it } from "vitest";
import type { FixtureEntity } from "../../../test/fixture";
import { level, single, unregistered, vacuum } from "../../../test/homes/parts";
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
      "Printer: Cyan 3 % and 1 more",
    ]);
    expect(needs[1]!.level).toBe(3);
  });

  it("counts the parts that are due, not those that are good", () => {
    const text = (...states: string[]): string =>
      view(states.map((state, index) => ink(state, {}, `Ink ${index}`))).needs[0]!.text;
    expect(text("3", "60", "70")).toBe("Ink 0 3 %");
    expect(text("60", "3", "2", "1")).toBe("Ink 3 1 % and 2 more");
  });

  it("names the most worn part, whatever the unit of its time", () => {
    const part = (name: string, state: string, unit: string): FixtureEntity =>
      level(`${name}_time_left`, "robot", "kitchen", {
        name,
        deviceName: "Robot",
        state,
        attributes: { unit_of_measurement: unit },
      });
    const parts = [part("filter", "-2", "d"), part("brush", "-10", "h")];
    expect(brief(view(parts).needs)).toEqual(["Robot: filter -2 d and 1 more"]);
    expect(brief(view([part("filter", "5", "d"), part("brush", "10", "h")]).fine)).toEqual([
      "Robot: brush 10 h",
    ]);
  });

  it("counts a part once that tells its level in percent and as a time", () => {
    const brush = (key: string, state: string, unit: string): FixtureEntity =>
      level(key, "robot", "kitchen", {
        name: "Brush",
        deviceName: "Robot",
        state,
        attributes: { unit_of_measurement: unit },
      });
    const both = [brush("main_brush_time_left", "0", "h"), brush("main_brush_left", "2", "%")];
    expect(brief(view(both).needs)).toEqual(["Robot: Brush 2 %"]);
  });

  it("is about whatever sensor of a part says that it is due", () => {
    const part = (key: string, state: string, unit: string): FixtureEntity =>
      level(key, "robot", "kitchen", {
        name: key,
        deviceName: "Robot",
        state,
        attributes: { unit_of_measurement: unit },
      });
    for (const percent of ["15", "unknown", "unavailable"]) {
      const pair = [part("mop_pad_left", percent, "%"), part("mop_pad_time_left", "0", "h")];
      const { needs, silent } = view(pair);
      expect(brief(needs)).toEqual(["Robot: mop_pad_time_left 0 h"]);
      expect(silent).toEqual([]);
      expect(needs[0]!.level).toBeUndefined();
    }
  });

  it("names only the least good part when all are good", () => {
    expect(brief(view([ink("70"), ink("60", {}, "Cyan")]).fine)).toEqual(["Printer: Cyan 60 %"]);
  });

  it("has a level only where the text says it", () => {
    const filter = (state: string): FixtureEntity =>
      level("filter_left", "Washer", undefined, { name: "Filter", deviceName: "Washer", state });
    const line = (...entities: FixtureEntity[]) => {
      const { needs, fine } = view(entities);
      return [...needs, ...fine].map(({ text, level }) => [text, level]);
    };
    expect(line(...washer("finished"), filter("60"))).toEqual([["Finished", undefined]]);
    expect(line(...washer("finished"), filter("5"))).toEqual([["Finished · Filter 5 %", 5]]);
    expect(line(...washer("off"), filter("60"))).toEqual([["Filter 60 %", 60]]);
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

  it("leave out a level that the device never gave", () => {
    for (const state of ["unknown", "", "-2"]) {
      const { needs, fine, unreachable } = view([ink(state), ink("60", {}, "Cyan")]);
      expect(needs).toEqual([]);
      expect(brief(fine)).toEqual(["Printer: Cyan 60 %"]);
      expect(unreachable).toBe(0);
      expect(view([ink(state)])).toMatchObject({ fine: [], unreachable: 1 });
    }
  });

  it("are not fine while one of them is unavailable, but a known need stays", () => {
    const offline = ink("unavailable");
    expect(view([offline, ink("60", {}, "Cyan")])).toMatchObject({
      needs: [],
      fine: [],
      unreachable: 1,
    });
    const { needs, unreachable } = view([offline, ink("5", {}, "Cyan")]);
    expect(brief(needs)).toEqual(["Printer: Cyan 5 %"]);
    expect(unreachable).toBe(0);
  });
});

describe("a plant", () => {
  const text = (problems: unknown, language?: string): string =>
    view([plant("problem", problems)], { language }).needs[0]!.text;

  it("names its problems", () => {
    expect(text([{ sensor_type: "moisture", status: "Low" }])).toBe("Moisture too low");
    expect(text([{ sensor_type: "moisture", status: "low" }], "de")).toBe(
      "Feuchtigkeit zu niedrig",
    );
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

describe("the text a plant of Home Assistant itself has for its problems", () => {
  const withText = (problem: string, language?: string): HouseholdView =>
    view([{ ...plant("problem"), attributes: { friendly_name: "Fern", problem } }], { language });

  it.each([
    ["moisture low", "Moisture too low", "Feuchtigkeit zu niedrig"],
    ["temperature high", "Temperature too high", "Temperatur zu hoch"],
    [
      "conductivity low, brightness low",
      "Nutrients too low · Brightness too low",
      "Nährstoffgehalt zu niedrig · Helligkeit zu niedrig",
    ],
    ["battery low", "Battery low", "Batterie schwach"],
    ["moisture unavailable, temperature high", "Temperature too high", "Temperatur zu hoch"],
    ["none", "Needs care", "Braucht Pflege"],
    ["aura low", "Needs care", "Braucht Pflege"],
    ["aura low, moisture unavailable", "Needs care", "Braucht Pflege"],
  ])("%s is %s", (problem, english, german) => {
    expect(brief(withText(problem).needs)).toEqual([`Fern: ${english}`]);
    expect(brief(withText(problem, "de").needs)).toEqual([`Fern: ${german}`]);
  });

  it("is no reason for care when only readings are missing", () => {
    for (const problem of ["moisture unavailable", "moisture unavailable, battery unavailable"])
      expect(withText(problem)).toMatchObject({ needs: [], fine: [], unreachable: 1 });
    const listed = view([plant("problem", [{ sensor_type: "moisture", status: "unavailable" }])]);
    expect(listed).toMatchObject({ needs: [], fine: [], unreachable: 1 });
  });
});

describe("several plants on one device", () => {
  const herb = (name: string, state: string): FixtureEntity =>
    single("plant", name, "kitchen", { device: "bed", deviceName: "Herb bed", state });

  it("share a line, and one that is offline does not hide the problem of another", () => {
    const both = view([herb("basil", "unavailable"), herb("mint", "unavailable")]);
    expect(both.silent).toMatchObject([{ entity: "plant.basil", text: "Not reachable" }]);
    const { needs, unreachable } = view([herb("basil", "unavailable"), herb("mint", "problem")]);
    expect(brief(needs)).toEqual(["Herb bed: Needs care"]);
    expect(unreachable).toBe(0);
  });

  it("are not fine while one of them is silent", () => {
    for (const state of ["unavailable", "unknown"])
      expect(view([herb("basil", state), herb("mint", "ok")])).toMatchObject({
        fine: [],
        unreachable: 1,
      });
  });
});

describe("a vacuum with an error", () => {
  const robot = (state: string, attributes = {}): FixtureEntity =>
    single("vacuum", "robot", "kitchen", { state, attributes });
  const reason = (key: string, state: string, attributes = {}): FixtureEntity => ({
    id: `sensor.robot_${key}`,
    device: "robot",
    area: "kitchen",
    name: "Error",
    category: "diagnostic",
    key,
    state,
    attributes,
  });

  it("needs the user like a stopped machine, with the reason where it is known", () => {
    const { needs } = view([
      ...washer("finished"),
      ...washer("off", "on", "Dryer"),
      robot("error"),
      reason("vacuum_error", "stuck"),
    ]);
    expect(brief(needs)).toEqual([
      "vacuum.robot: Error: Stuck",
      "Washer: Finished",
      "Dryer: Maintenance due",
    ]);
    expect(needs[0]!.isWarning).toBe(true);
  });

  it.each([
    [[reason("error", "104", { description: "Brush blocked" })], {}, "Error: Brush blocked"],
    [[reason("error", "none")], {}, "Error"],
    [[reason("dock_error", "clogged")], {}, "Error"],
    [[], { error: "Wheel lifted" }, "Error: Wheel lifted"],
    [[], {}, "Error"],
  ])("says %#: %j", (sensors, attributes, text) => {
    expect(view([robot("error", attributes), ...sensors]).needs).toMatchObject([{ text }]);
  });

  it("applies to a mower, and to no other state", () => {
    const mower = (state: string): FixtureEntity[] => [
      single("lawn_mower", "mower", undefined, { state }),
    ];
    expect(view(mower("error")).needs).toHaveLength(1);
    expect(view(mower("paused")).needs).toEqual([]);
    expect(view([robot("docked"), reason("error", "stuck")]).needs).toEqual([]);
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
        ...washer(state),
        plant(state),
        ink(state),
        ink(state, {}, "Cyan"),
      ]);
      expect([needs, fine, unreachable]).toEqual([[], [], 3]);
      expect(machines).toHaveLength(1);
    }
  });

  it("keeps the worn part of a vacuum that is offline", () => {
    const [robot, ...parts] = vacuum("robot");
    const worn = (state: string): HouseholdView =>
      view([{ ...robot!, state: "unavailable" }, ...parts.map((part) => ({ ...part, state }))]);
    expect(worn("1").needs).toHaveLength(1);
    expect(worn("1").unreachable).toBe(0);
    expect(worn("50")).toMatchObject({ needs: [], fine: [], unreachable: 1 });
  });

  it("does not call a vacuum fine whose parts cannot be reached", () => {
    const [robot, ...parts] = vacuum("robot");
    const offline = parts.map((part) => ({ ...part, state: "unavailable" }));
    expect(view([robot!, ...offline])).toMatchObject({ needs: [], fine: [], unreachable: 1 });
  });

  it("reaches a device whose levels were never reported, and says nothing of them", () => {
    const [robot, ...parts] = vacuum("robot");
    const filter = (device: string, state: string): FixtureEntity =>
      level("filter_left", device, undefined, { state });
    for (const state of ["unknown", "-2"]) {
      const silent = parts.map((part) => ({ ...part, state }));
      expect(view([robot!, ...silent])).toMatchObject({ needs: [], fine: [], unreachable: 0 });
      expect(view([...washer("off"), filter("Washer", state)])).toMatchObject({
        fine: [],
        unreachable: 0,
      });
      const pot = single("plant", "pot", undefined, { state: "ok" });
      const { fine, unreachable } = view([pot, filter("pot", state)]);
      expect([fine.map(({ text }) => text), unreachable]).toEqual([["Ok"], 0]);
    }
  });

  it("does not call a machine fine whose maintenance cannot be reached", () => {
    expect(view(washer("off", "unavailable")).unreachable).toBe(1);
    expect(view(washer("off", "unknown")).unreachable).toBe(0);
    const { needs, unreachable } = view(washer("finished", "unavailable"));
    expect([needs.length, unreachable]).toEqual([1, 0]);
  });

  it("counts what is gone since the dashboard was built as not reachable", () => {
    const hass = topicHass([...washer("finished"), plant("problem"), ink("5")]);
    const items = itemsOf(hass);
    const gone = householdOf({ ...hass, states: {} }, { type: "x" }, items, NOW);
    expect(gone).toMatchObject({ needs: [], fine: [], unreachable: 3 });
    expect(gone.machines).toMatchObject([{ state: "unreachable" }]);
  });
});
