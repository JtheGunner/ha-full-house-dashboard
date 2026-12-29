import { describe, expect, it } from "vitest";
import type { FixtureEntity } from "../../../test/fixture";
import { detector, single, unregistered } from "../../../test/homes/parts";
import { itemsOf, topicHass } from "../../../test/topics";
import type { FullHouseConfig, TopicsConfig } from "../config";
import { securityOf, type SecurityView } from "./security";

const AREAS = { kitchen: "Kitchen", bath: "Bathroom", hall: "Hall" };

const named = (entity: FixtureEntity, state: string, name: string): FixtureEntity => ({
  ...entity,
  state,
  attributes: { ...entity.attributes, friendly_name: name },
});
const contact = (name: string, state: string, area?: string): FixtureEntity =>
  named(detector("door", name.toLowerCase().replaceAll(" ", "_"), area), state, name);
const lock = (state: string, door?: string): FixtureEntity[] => [
  named(single("lock", "front", "hall"), state, "Front door"),
  ...(door === undefined
    ? []
    : [{ ...detector("door", "front", "hall"), id: "binary_sensor.front_contact", state: door }]),
];
const garage = (state: string): FixtureEntity =>
  named(
    single("cover", "garage", undefined, { attributes: { device_class: "garage" } }),
    state,
    "Garage",
  );
const smoke = (state: string, name = "Smoke detector", area = "hall"): FixtureEntity =>
  named(detector("smoke", name.toLowerCase().replaceAll(" ", "_"), area), state, name);
const alarm = (state: string, name = "alarm"): FixtureEntity =>
  named(single("alarm_control_panel", name), state, "Alarm system");

const view = (
  entities: FixtureEntity[],
  {
    topics,
    config,
    people = [],
    language,
  }: {
    topics?: TopicsConfig;
    config?: Partial<FullHouseConfig>;
    people?: string[];
    language?: string;
  } = {},
): SecurityView => {
  const hass = topicHass(entities, AREAS, language);
  return securityOf(hass, { type: "x", ...config }, itemsOf(hass, topics), people);
};
const lines = ({ groups }: SecurityView): string[] =>
  groups.flatMap((group) => [
    `# ${group.name}`,
    ...group.lines.map(({ name, text }) => `${name}: ${text}`),
  ]);

describe("a lock", () => {
  it.each([
    ["locked", "off", "Locked", true, false],
    ["locked", "on", "Door open", false, true],
    ["unlocked", "off", "Unlocked", false, true],
    ["unlocked", "on", "Door open · Unlocked", false, true],
    ["unlocked", undefined, "Unlocked", false, true],
    ["jammed", undefined, "Jammed", false, true],
    ["locking", undefined, "Locking", false, true],
    // What is not known is never closed, but what is open stays open.
    ["locked", "unavailable", "Not reachable", false, false],
    ["unknown", "off", "Not reachable", false, false],
    ["unavailable", "on", "Door open", false, true],
  ])("%s with its door %s says %s", (state, door, text, isClosed, isOpen) => {
    const result = view(lock(state, door));
    expect(result.groups).toMatchObject([
      { name: "Hall", lines: [{ entity: "lock.front", name: "Front door", text }] },
    ]);
    expect(result.open).toEqual(isOpen ? ["lock.front"] : []);
    expect(result.unreachable).toBe(isClosed || isOpen ? 0 : 1);
    expect(result.groups[0]!.lines[0]!.isWarning).toBe(isOpen);
    expect(result.watched).toBe(1);
  });
});

describe("openings", () => {
  it("count a garage door that is not closed as open", () => {
    for (const state of ["open", "opening", "closing"])
      expect(view([garage(state)]).open).toEqual(["cover.garage"]);
    expect(view([garage("closed")]).open).toEqual([]);
    expect(view([garage("unknown")])).toMatchObject({ open: [], unreachable: 1 });
  });

  it("say in their own words how they are", () => {
    expect(lines(view([contact("Window", "on"), contact("Door", "off")]))).toEqual([
      "# Other",
      "Window: Open",
      "Door: Closed",
    ]);
  });

  it("are grouped by room, in its order, without the name of the room", () => {
    const entities = [
      contact("Cellar hatch", "off"),
      contact("Kitchen window", "off", "kitchen"),
      contact("Bathroom window", "off", "bath"),
    ];
    expect(lines(view(entities))).toEqual([
      "# Bathroom",
      "Window: Closed",
      "# Kitchen",
      "Window: Closed",
      "# Other",
      "Cellar hatch: Closed",
    ]);
    const names = view(entities, {
      config: {
        room_order: ["kitchen"],
        rooms: { bath: { hide: true }, kitchen: { name: "Kitchenette" } },
      },
    }).groups.map(({ name }) => name);
    expect(names).toEqual(["Kitchenette", "Bathroom", "Other"]);
    expect(view(entities, { language: "de" }).groups.at(-1)!.name).toBe("Weitere");
  });

  it("belong to no room when their area is gone", () => {
    const hass = topicHass([contact("Kitchen window", "on", "kitchen")]);
    const items = itemsOf(topicHass([contact("Kitchen window", "on", "kitchen")], AREAS));
    expect(lines(securityOf(hass, { type: "x" }, items, []))).toEqual([
      "# Other",
      "Kitchen window: Open",
    ]);
  });

  it("each have a line when one device has several", () => {
    const wired = (id: string, state: string): FixtureEntity => ({
      ...detector("window", "hub", "kitchen"),
      id: `binary_sensor.${id}`,
      state,
    });
    const result = view([wired("a", "on"), wired("b", "off")]);
    expect(result).toMatchObject({ open: ["binary_sensor.a"], watched: 2 });
  });

  it("include the contact of an appliance that the user wants", () => {
    const fridge = [
      single("number", "fridge", "kitchen"),
      { ...detector("door", "fridge", "kitchen"), id: "binary_sensor.fridge_door", state: "on" },
    ];
    const topics = { show: ["binary_sensor.fridge_door"] };
    expect(view(fridge, { topics }).open).toEqual(["binary_sensor.fridge_door"]);
    expect(view(fridge).open).toEqual([]);
  });

  it("are ignored when they are left out or gone", () => {
    const topics = { leave_out: ["binary_sensor.window"] };
    expect(view([contact("Window", "on")], { topics })).toMatchObject({ open: [], groups: [] });
    const hass = topicHass([contact("Window", "on"), smoke("on"), alarm("triggered")]);
    expect(
      securityOf({ ...hass, states: {} }, { type: "x" }, itemsOf(hass), ["person.gone"]),
    ).toEqual({
      danger: undefined,
      alarm: undefined,
      groups: [],
      people: [],
      open: [],
      watched: 0,
      unreachable: 0,
    });
  });
});

describe("danger", () => {
  it("is missing without anything that could tell", () => {
    expect(view([contact("Window", "off")]).danger).toBeUndefined();
  });

  it("says that there is none", () => {
    expect(view([smoke("off")]).danger).toEqual({
      text: "No danger",
      isWarning: false,
      entities: ["binary_sensor.smoke_detector"],
    });
    expect(view([smoke("off")], { language: "de" }).danger!.text).toBe("Keine Gefahr");
  });

  it("never says so when a detector cannot be reached", () => {
    for (const state of ["unavailable", "unknown"]) {
      const { danger, unreachable } = view([smoke("off"), smoke(state, "Attic")]);
      expect(danger).toEqual({
        text: "1 not reachable",
        isWarning: false,
        entities: ["binary_sensor.attic"],
      });
      expect(unreachable).toBe(1);
    }
  });

  it("says what is wrong and where, the worst first", () => {
    const leak = named(detector("moisture", "leak", "bath"), "on", "Leak");
    const { danger } = view([leak, smoke("on"), smoke("unavailable", "Attic")]);
    expect(danger).toEqual({
      text: "Smoke: Hall · Water: Bathroom · 1 not reachable",
      isWarning: true,
      entities: ["binary_sensor.smoke_detector", "binary_sensor.leak"],
    });
  });

  it("comes from an alarm system that went off", () => {
    const { danger, alarm: line } = view([alarm("triggered"), smoke("off")]);
    expect(danger).toEqual({
      text: "Alarm: Triggered",
      isWarning: true,
      entities: ["alarm_control_panel.alarm"],
    });
    expect(line).toMatchObject({ text: "Triggered", isWarning: true });
  });

  it("keeps its line for an alarm system alone, so that an alarm moves nothing", () => {
    for (const state of ["disarmed", "pending"])
      expect(view([alarm(state)]).danger).toMatchObject({ text: "No danger", isWarning: false });
  });
});

describe("alarm system and people", () => {
  it("tells the state of the alarm system", () => {
    expect(view([alarm("armed_away")]).alarm).toEqual({
      entity: "alarm_control_panel.alarm",
      name: "Alarm system",
      text: "Armed away",
      icon: "mdi:shield-home-outline",
      isWarning: false,
    });
    expect(view([alarm("unavailable")])).toMatchObject({
      alarm: { text: "Not reachable" },
      unreachable: 1,
    });
  });

  it("prefers the one of several that went off", () => {
    const { alarm: line } = view([alarm("disarmed", "a"), alarm("triggered", "b")]);
    expect(line!.entity).toBe("alarm_control_panel.b");
  });

  it("tells who is at home, without counting anybody", () => {
    const people = [unregistered("person.alex", "not_home"), unregistered("person.mia", "unknown")];
    const result = view(people, { people: people.map(({ id }) => id) });
    expect(result.people.map(({ entity, text }) => [entity, text])).toEqual([
      ["person.alex", "Away"],
      ["person.mia", "Not available"],
    ]);
    expect(result).toMatchObject({ watched: 0, unreachable: 0 });
  });
});
