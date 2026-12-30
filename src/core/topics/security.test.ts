import { describe, expect, it } from "vitest";
import type { FixtureEntity } from "../../../test/fixture";
import { detector, single, unregistered } from "../../../test/homes/parts";
import { checksWith, person } from "../../../test/presence";
import { itemsOf, topicHass } from "../../../test/topics";
import type { FullHouseConfig, TopicsConfig } from "../config";
import { takeInventory } from "../discovery/inventory";
import { findPresence } from "../discovery/people";
import type { HomeAssistant } from "../types";
import { everybodyIn, whereaboutsOf, type SourceCheck, type Whereabouts } from "./presence";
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

const everybody = (
  hass: HomeAssistant,
  checks: Record<string, SourceCheck | undefined> = {},
): Whereabouts[] => {
  const presence = findPresence(hass, takeInventory(hass));
  const people = presence.persons.map(({ id }) => id);
  return everybodyIn(hass, { presence, layout: { people } }, checksWith(checks));
};
const view = (
  entities: FixtureEntity[],
  {
    topics,
    config,
    checks,
    language,
  }: {
    topics?: TopicsConfig;
    config?: Partial<FullHouseConfig>;
    checks?: Record<string, SourceCheck | undefined>;
    language?: string;
  } = {},
): SecurityView => {
  const hass = topicHass(entities, AREAS, language);
  return securityOf(hass, { type: "x", ...config }, itemsOf(hass, topics), everybody(hass, checks));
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
    ["unavailable", "on", "Door open · Lock not reachable", false, true],
    ["unknown", "on", "Door open · Lock not reachable", false, true],
    ["unlocked", "unavailable", "Unlocked · Contact not reachable", false, true],
  ])("%s with its door %s says %s", (state, door, text, isClosed, isOpen) => {
    const result = view(lock(state, door));
    expect(result.groups).toMatchObject([
      { name: "Hall", lines: [{ entity: "lock.front", name: "Front door", text }] },
    ]);
    expect(result.open).toEqual(isOpen ? ["lock.front"] : []);
    expect(result.unreachable).toBe(isClosed || !text.includes("ot reachable") ? 0 : 1);
    expect(result.groups[0]!.lines[0]!.isWarning).toBe(isOpen);
    expect(result.watched).toBe(1);
  });
});

describe("the icon of a lock", () => {
  it.each([
    ["locked", "off", "mdi:lock-outline"],
    ["locked", "on", "mdi:door-open"],
    ["unlocked", "off", "mdi:lock-open-variant-outline"],
    ["jammed", "off", "mdi:lock-alert-outline"],
    ["opening", "off", "mdi:lock-open-variant-outline"],
    ["unavailable", "off", "mdi:lock-question"],
    ["locked", "unavailable", "mdi:lock-question"],
  ])("%s with its door %s is %s", (state, door, icon) => {
    expect(view(lock(state, door)).groups[0]!.lines[0]!.icon).toBe(icon);
  });
});

describe("the icon of anything else that can be open", () => {
  const own = (entity: FixtureEntity): FixtureEntity => ({
    ...entity,
    attributes: { ...entity.attributes, icon: "mdi:own" },
  });
  const gate = (state: string): FixtureEntity =>
    single("cover", "gate", undefined, { state, attributes: { device_class: "gate" } });
  const pane = (state: string): FixtureEntity => ({ ...detector("window", "pane"), state });
  const iconOf = (...entities: FixtureEntity[]): string => view(entities).groups[0]!.lines[0]!.icon;

  it.each<[string, FixtureEntity, string]>([
    ["a closed window", pane("off"), "mdi:window-closed-variant"],
    ["an open window", pane("on"), "mdi:window-open-variant"],
    ["an open door", contact("Door", "on"), "mdi:door-open"],
    ["an open garage door", garage("open"), "mdi:garage-open"],
    ["a gate on its way", gate("closing"), "mdi:gate-open"],
    ["a silent window", pane("unavailable"), "mdi:help-circle-outline"],
    ["a silent gate", gate("unknown"), "mdi:help-circle-outline"],
    ["an open window with an icon of its own", own(pane("on")), "mdi:window-open-variant"],
    ["a closed window with an icon of its own", own(pane("off")), "mdi:own"],
  ])("of %s", (_, entity, icon) => expect(iconOf(entity)).toBe(icon));

  it("shows an open door also when only its contact says so", () => {
    const door = { ...detector("door", "garage"), id: "binary_sensor.garage_contact", state: "on" };
    expect(iconOf(garage("closed"), door)).toBe("mdi:garage-open");
  });
});

describe("a motorised window", () => {
  const skylight = (state: string): FixtureEntity =>
    named(
      single("cover", "skylight", undefined, { attributes: { device_class: "window" } }),
      state,
      "Skylight",
    );
  const contactOf = (state: string): FixtureEntity => ({
    ...detector("window", "skylight"),
    id: "binary_sensor.skylight_contact",
    state,
  });

  it("counts as open until it is closed, with the icon of an open window", () => {
    for (const state of ["open", "opening", "closing"]) {
      const result = view([skylight(state)]);
      expect(result.open, state).toEqual(["cover.skylight"]);
      expect(result.groups[0]!.lines[0]!.icon, state).toBe("mdi:window-open-variant");
    }
    expect(view([skylight("closed")])).toMatchObject({ open: [], unreachable: 0 });
  });

  it.each<[cover: string, contact: string, text: string, open: number, unreachable: number]>([
    ["closed", "off", "Closed", 0, 0],
    ["open", "on", "Open", 1, 0],
    ["open", "off", "Open", 1, 0],
    ["closed", "on", "Window open", 1, 0],
    ["closed", "unavailable", "Not reachable", 0, 1],
    ["unavailable", "off", "Not reachable", 0, 1],
    ["unavailable", "on", "Window open · Opener not reachable", 1, 1],
    ["open", "unavailable", "Open · Contact not reachable", 1, 1],
  ])(
    "that is %s with its contact %s is one line: %s",
    (cover, contact, text, open, unreachable) => {
      const result = view([skylight(cover), contactOf(contact)]);
      expect(lines(result)).toEqual(["# Other", `Skylight: ${text}`]);
      expect(result.watched).toBe(1);
      expect(result.open).toHaveLength(open);
      expect(result.unreachable).toBe(unreachable);
    },
  );
});

describe("a lock among several contacts", () => {
  it("has a line of its own, and so has each contact", () => {
    const wired = (id: string, state: string): FixtureEntity => ({
      ...named(detector("window", "front", "hall"), state, id),
      id: `binary_sensor.${id}`,
    });
    const result = view([...lock("locked"), wired("a", "on"), wired("b", "on"), wired("c", "on")]);
    expect(result.open).toEqual(["binary_sensor.a", "binary_sensor.b", "binary_sensor.c"]);
    expect(result.watched).toBe(4);
    expect(lines(result)).toEqual([
      "# Hall",
      "Front door: Locked",
      "A: Open",
      "B: Open",
      "C: Open",
    ]);
  });
});

describe("openings", () => {
  it("count a garage door that is not closed as open", () => {
    for (const state of ["open", "opening", "closing"])
      expect(view([garage(state)]).open).toEqual(["cover.garage"]);
    expect(view([garage("closed")]).open).toEqual([]);
    expect(view([garage("unknown")])).toMatchObject({ open: [], unreachable: 1 });
  });

  it("say that a gate with an open door cannot be reached", () => {
    const door = { ...detector("door", "garage"), id: "binary_sensor.garage_contact", state: "on" };
    const result = view([garage("unavailable"), door]);
    expect(lines(result)).toEqual(["# Other", "Garage: Door open · Opener not reachable"]);
    expect(result).toMatchObject({ open: ["cover.garage"], unreachable: 1 });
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

  it("are ignored when they are left out", () => {
    const topics = { leave_out: ["binary_sensor.window"] };
    expect(view([contact("Window", "on")], { topics })).toMatchObject({ open: [], groups: [] });
  });

  it("are not reachable, never closed, when they are gone", () => {
    const hass = topicHass([
      contact("Window", "on"),
      smoke("on"),
      alarm("triggered"),
      person("gone", "home"),
    ]);
    const { persons, combined } = findPresence(hass, takeInventory(hass));
    const empty = { ...hass, states: {} };
    const whereabouts = whereaboutsOf(empty, persons[0]!, { combined }, checksWith(), new Date());
    const gone = securityOf(empty, { type: "x" }, itemsOf(hass), [whereabouts]);
    expect(gone).toMatchObject({
      danger: { text: "2 not reachable", isWarning: false },
      alarm: { text: "Not reachable" },
      groups: [{ lines: [{ text: "Not reachable" }] }],
      people: [{ text: "Not sure" }],
      open: [],
      watched: 1,
      unreachable: 3,
    });
  });

  it("are not closed by the contact of a lock that is gone", () => {
    const hass = topicHass(lock("locked", "off"), AREAS);
    const items = itemsOf(hass);
    const contactId = "binary_sensor.front_contact";
    const states = { [contactId]: hass.states[contactId]! };
    const result = securityOf({ ...hass, states }, { type: "x" }, items, []);
    expect(result).toMatchObject({ open: [], unreachable: 1 });
    expect(lines(result)[1]).toMatch(/: Not reachable$/);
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

  it("keeps its line for an alarm system alone, with the state of that system", () => {
    for (const [state, text] of [
      ["disarmed", "Disarmed"],
      ["armed_away", "Armed away"],
      ["pending", "Pending"],
    ])
      expect(view([alarm(state!)]).danger).toEqual({
        text,
        isWarning: false,
        entities: ["alarm_control_panel.alarm"],
      });
  });

  it("is not ruled out while an alarm system is pending", () => {
    expect(view([alarm("pending"), smoke("off")]).danger).toEqual({
      text: "Pending",
      isWarning: false,
      entities: ["alarm_control_panel.alarm"],
    });
    expect(view([alarm("pending"), smoke("on")]).danger!.text).toBe("Smoke: Hall · Pending");
    expect(view([alarm("pending"), smoke("unknown")]).danger!.text).toBe(
      "Pending · 1 not reachable",
    );
    expect(view([alarm("disarmed"), smoke("off")]).danger!.text).toBe("No danger");
    expect(view([alarm("unavailable"), smoke("off")]).danger!.text).toBe("1 not reachable");
  });

  it("is shown by the alarm system that is pending", () => {
    const { alarm: line } = view([alarm("disarmed", "a"), alarm("pending", "b")]);
    expect(line).toMatchObject({ entity: "alarm_control_panel.b", text: "Pending" });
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
    const people = [
      unregistered("person.alex", "not_home"),
      unregistered("person.mia", "unknown"),
      unregistered("person.kim", "unavailable"),
      unregistered("person.lou", "home"),
      unregistered("person.max", "home"),
    ];
    const checks = { "person.lou": { changes: 46, days: 7 }, "person.max": undefined };
    const result = view(people, { checks });
    expect(result.people.map(({ entity, text }) => [entity, text])).toEqual([
      ["person.alex", "Away"],
      ["person.mia", "Not sure"],
      ["person.kim", "Not sure"],
      ["person.lou", "Not sure"],
      ["person.max", "–"],
    ]);
    expect(result).toMatchObject({ watched: 0, unreachable: 0 });
  });
});
