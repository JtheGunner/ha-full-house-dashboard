import { describe, expect, it } from "vitest";
import { HOMES } from "../../../test/homes";
import { mapIds, offline, renamed, withArea, withDevice } from "../../../test/homes/changes";
import { largeHome } from "../../../test/homes/large-home";
import { developer } from "../../../test/homes/developer";
import { manyKinds, manyMeters } from "../../../test/homes/many-meters";
import {
  calendar,
  contact,
  detector,
  EDITABLE,
  light,
  list,
  machine,
  single,
  vacuum,
} from "../../../test/homes/parts";
import type { FixtureEntity } from "../../../test/fixture";
import type { FullHouseConfig, TopicsConfig } from "../config";
import { suggestionsOf } from "../found/suggestions";
import { alikeSubject, leaveAllOut } from "../found/field-choices";
import { foundIn } from "../found/lines";
import { checksWith } from "../../../test/presence";
import { buildHome } from "../home-model";
import type { HomeAssistant } from "../types";
import { type Discovery, discoveryOf } from "./discovery";
import { sourcesOf } from "./people";
import type { Rated } from "./rating";

const CONFIG = { type: "custom:full-house" };
const discover = (hass: HomeAssistant): Discovery =>
  discoveryOf(hass, CONFIG, buildHome(hass, CONFIG));

/** The whole decision in readable form, one line per tile, device, reason and field. */
function describeDecision({
  layout,
  rated,
  doubts,
  rest,
  sockets,
  presence: { persons, asked },
  fields: { fields, candidates },
}: Discovery): string[] {
  const { today, tiles, fieldTiles, people, unassigned } = layout;
  const line = ({ ability, entities, points, reasons }: Rated): string =>
    [`  ${points} ${ability}: ${entities.join(" + ")}`, reasons.join(", ")]
      .filter(Boolean)
      .join(" · ");
  const group = (title: string, lines: string[]): string[] =>
    lines.length > 0 ? [title, ...lines] : [];
  return [
    ...(today ? [`today: ${[...today.calendars, ...today.lists].join(" ")}`] : []),
    ...tiles.flatMap(({ topic, household, security }) => [
      `tile ${topic}`,
      ...group(" household", household.map(line)),
      ...group(" security", security.map(line)),
    ]),
    ...fieldTiles.map(({ topic, development, technology }) =>
      [
        `page ${topic}:`,
        development && `${development.projects.length} projects`,
        technology &&
          `${technology.servers.length} servers, ${technology.services.length} services, ` +
            `${technology.storages.length} storages, ${technology.lines.length} lines`,
      ]
        .filter(Boolean)
        .join(" "),
    ),
    ...(people.length > 0 ? [`people: ${people.join(" ")}`] : []),
    ...persons
      .filter(({ helpers, trackers }) => helpers.length + trackers.length > 0)
      .map((person) => `  ${person.id}: ${sourcesOf(person).join(" ")}`),
    ...asked.map((id) => `  ${id}: whose presence?`),
    ...(unassigned.entities.length > 0
      ? [`no room${unassigned.isMost ? " (most)" : ""}: ${unassigned.entities.join(" ")}`]
      : []),
    ...group("left out", rated.filter(({ isShown }) => !isShown).map(line)),
    ...group(
      "unsure",
      doubts.map(({ entity, question }) => `  ${entity}: ${question}`),
    ),
    ...fields.map(({ name, status, sources }) => {
      const things = new Set(sources.flatMap((source) => source.things));
      return `field ${name}: ${status} · ${sources.length} sources, ${things.size} things`;
    }),
    ...candidates.map(({ id }) => `candidate: ${id}`),
    ...(sockets.size > 0 ? [`sockets: ${[...sockets].join(" ")}`] : []),
    ...(rest.length > 0
      ? [`rest: ${rest.map(({ platform, count }) => `${count} ${platform || "?"}`).join(", ")}`]
      : []),
  ];
}
const decisionOf = (name: string): string[] => describeDecision(discover(HOMES[name]!()));

describe("the decision", () => {
  it("smallFlat", () =>
    expect(decisionOf("smallFlat")).toMatchInlineSnapshot(`
      [
        "people: person.alex",
        "rest: 10 ?",
      ]
    `));
  it("familyHouse", () =>
    expect(decisionOf("familyHouse")).toMatchInlineSnapshot(`
    [
      "today: calendar.family calendar.waste todo.shopping_list",
      "tile security",
      " security",
      "  3 guards: alarm_control_panel.alarm",
      "  3 opens: binary_sensor.front_door",
      "  4 opens: binary_sensor.terrace_door · in_room",
      "  4 opens: binary_sensor.kitchen_window · in_room",
      "  5 opens: cover.garage_door · can_act, in_room",
      "  0 danger: binary_sensor.smoke_living · in_room",
      "tile household",
      " household",
      "  4 program: sensor.dishwasher + sensor.dishwasher_time · in_room",
      "  5 program: sensor.washer + sensor.washer_time + button.washer_pause · can_act, in_room",
      "  4 program: sensor.dryer + sensor.dryer_time · in_room",
      "  3 cleans: lawn_mower.mower · in_room",
      "  3 care: plant.herb_1 · in_room",
      "  3 care: plant.herb_2 · in_room",
      "  3 care: plant.herb_3 · in_room",
      "people: person.alex person.mia",
      "left out",
      "  1 events: calendar.mower · in_room, device_schedule",
      "  -1 events: calendar.workdays · service, only_counts",
      "unsure",
      "  binary_sensor.fridge_door: part_of_building",
      "field energy: open · 3 sources, 3 things",
      "sockets: switch.washer_plug switch.coffee",
      "rest: 21 ?",
    ]
  `));
  it("largeHome", () => {
    const decision = decisionOf("largeHome");
    const tickets = decision.filter((line) => line.includes("todo.tickets_"));
    expect(tickets).toHaveLength(83);
    expect(new Set(tickets.map((line) => line.replace(/_\d+/, "")))).toEqual(
      new Set(["  -1 tasks: todo.tickets · service, mirror"]),
    );
    expect(decision.filter((line) => !tickets.includes(line))).toMatchInlineSnapshot(`
      [
        "today: calendar.family calendar.weeks calendar.holidays todo.home",
        "tile household",
        " household",
        "  4 cleans: vacuum.robot · can_act, in_room",
        "  4 wears: sensor.robot_filter_left + sensor.robot_main_brush_left · can_act, in_room",
        "  3 wears: sensor.purifier_filter_life_remaining + sensor.purifier_filter_hours_used · in_room",
        "  5 program: sensor.washer + sensor.washer_time + button.washer_mark_unloaded · can_act, in_room",
        "  5 program: sensor.dryer + sensor.dryer_time + button.dryer_mark_unloaded · can_act, in_room",
        "  3 wears: sensor.printer_black + sensor.printer_cyan · in_room",
        "  2 care: plant.palm",
        "  2 care: plant.fern",
        "tile security",
        " security",
        "  4 opens: binary_sensor.living_window · in_room",
        "  4 opens: binary_sensor.kitchen_window · in_room",
        "  4 opens: binary_sensor.bedroom_window · in_room",
        "  5 opens: lock.front + binary_sensor.front_contact · can_act, in_room",
        "  0 danger: binary_sensor.bath_leak · in_room",
        "people: person.alex",
        "left out",
        "unsure",
        "  sensor.alpha: is_program",
        "  sensor.beta: is_program",
        "field media: open · 1 sources, 1 things",
        "sockets: switch.washer_plug switch.dryer_plug",
        "rest: 1000 repositories, 500 builds, 56 ?, 2 servers",
      ]
    `);
  });
  it("newInstallation", () =>
    expect(decisionOf("newInstallation")).toMatchInlineSnapshot(`
    [
      "tile security",
      " security",
      "  3 opens: binary_sensor.door",
      "  3 opens: binary_sensor.window",
      "people: person.owner",
      "no room (most): light.lamp_1 light.lamp_2 light.lamp_3 light.lamp_4 light.lamp_5 climate.heating media_player.speaker",
      "rest: 11 ?",
    ]
  `));
  it("sharedFlat", () =>
    expect(decisionOf("sharedFlat")).toMatchInlineSnapshot(`
    [
      "tile security",
      " security",
      "  5 opens: lock.front · can_act, in_room",
      "  4 opens: binary_sensor.living_window · in_room",
      "people: person.ada person.ben person.cleo",
      "  person.ada: group.ada person.ada device_tracker.ada_phone device_tracker.ada_wifi",
      "  person.ben: person.ben device_tracker.ben_wifi device_tracker.ben_phone",
      "  person.cleo: person.cleo device_tracker.cleo_wifi",
      "  binary_sensor.anybody: whose presence?",
      "rest: 5 ?",
    ]
  `));
  it("thirtyContacts", () => {
    const decision = decisionOf("thirtyContacts");
    const windows = decision.filter((line) => /opens: binary_sensor\.window_\d+$/.test(line));
    expect(windows).toHaveLength(30);
    expect(decision.filter((line) => !windows.includes(line))).toMatchInlineSnapshot(`
      [
        "tile security",
        " security",
        "  4 opens: lock.front + binary_sensor.front_contact · can_act",
        "no room (most): lock.front",
        "rest: 30 ?",
      ]
    `);
  });
  it("unknownIntegrations", () =>
    expect(decisionOf("unknownIntegrations")).toMatchInlineSnapshot(`
      [
        "tile home",
        " household",
        "  4 program: sensor.oven + sensor.oven_cooking_progress · in_room",
        " security",
        "  4 opens: binary_sensor.cellar_door · in_room",
        "unsure",
        "  sensor.steamer: is_program",
        "  sensor.hood_filter: left_or_used",
        "  binary_sensor.freezer_door: part_of_building",
        "rest: 41 mystery_gadget, 1 mystery_freezer, 1 mystery_cellar_air, 1 mystery_cellar_door",
      ]
    `));
  it("everythingOffline", () =>
    expect(decisionOf("everythingOffline")).toMatchInlineSnapshot(`
    [
      "today: calendar.shared",
      "tile household",
      " household",
      "  4 cleans: vacuum.robot · can_act, in_room",
      "  4 wears: sensor.robot_filter_left + sensor.robot_main_brush_left · can_act, in_room",
      "  4 program: sensor.washer + sensor.washer_time · in_room",
      "tile security",
      " security",
      "  4 opens: binary_sensor.entrance · in_room",
      "  0 danger: binary_sensor.boiler · in_room",
      "  3 guards: alarm_control_panel.alarm",
      "rest: 4 ?",
    ]
  `));
  it("watchAndServer", () =>
    expect(decisionOf("watchAndServer")).toMatchInlineSnapshot(`
      [
        "page technology: 1 servers, 0 services, 1 storages, 0 lines",
        "field activity: clear · 1 sources, 1 things",
        "field health: open · 1 sources, 1 things",
        "field technology: clear · 1 sources, 1 things",
        "rest: 1 ?, 1 mystery_watch",
      ]
    `));
  it("poolAndGadgets", () =>
    expect(decisionOf("poolAndGadgets")).toMatchInlineSnapshot(`
    [
      "candidate: pool",
      "rest: 40 mystery_gadget, 4 ?, 2 mystery_pool",
    ]
  `));
  it("developer", () =>
    expect(decisionOf("developer")).toMatchInlineSnapshot(`
      [
        "page projects: 45 projects",
        "field development: clear · 2 sources, 45 things",
        "rest: 352 mystery_tracker, 299 mystery_code",
      ]
    `));
  it("hobbyCoder", () =>
    expect(decisionOf("hobbyCoder")).toMatchInlineSnapshot(`
      [
        "page projects_technology: 2 projects 0 servers, 0 services, 0 storages, 1 lines",
        "field technology: clear · 1 sources, 1 things",
        "field development: clear · 1 sources, 3 things",
        "rest: 6 mystery_code, 1 ?",
      ]
    `));
  it("serverRoom", () =>
    expect(decisionOf("serverRoom")).toMatchInlineSnapshot(`
      [
        "page technology: 3 servers, 16 services, 17 storages, 1 lines",
        "field technology: clear · 3 sources, 21 things",
        "rest: 28 mystery_virtual, 8 mystery_nas, 1 ?",
      ]
    `));
  it("nothingUseful", () => {
    const decision = decisionOf("nothingUseful");
    expect(decision.filter((line) => /^(field|candidate)/.test(line))).toEqual([]);
    expect(decision).toMatchInlineSnapshot(`
      [
        "rest: 100 mystery_club, 100 mystery_quiz, 100 mystery_gadget, 1 ?, 1 mystery_car, 1 mystery_scale, 1 mystery_copy",
      ]
    `);
  });
  it("manyMeters", () =>
    expect(decisionOf("manyMeters")).toMatchInlineSnapshot(`
    [
      "candidate: mystery_meters",
      "candidate: tank",
      "rest: 300 mystery_meters, 1 ?, 1 mystery_tank",
    ]
  `));
  it("empty", () => expect(decisionOf("empty")).toMatchInlineSnapshot(`[]`));
});

/** The things on tiles and in Today, and the devices without a room. */
const placesOf = ({ layout: { today, tiles, unassigned } }: Discovery): Set<string> =>
  new Set([
    ...tiles.flatMap(({ household, security }) =>
      [...household, ...security].map(({ thing }) => thing.id),
    ),
    ...(today ? [...today.calendars, ...today.lists] : []),
    ...unassigned.entities,
  ]);
const missing = (before: Set<string>, after: Discovery): string[] => {
  const places = placesOf(after);
  return [...before].filter((id) => !places.has(id));
};

const NEW_DEVICES: Record<string, FixtureEntity[]> = {
  "a light": [light("new")],
  "a contact": contact("new"),
  "a smoke detector": [detector("smoke", "new")],
  "a machine": machine("new", "miele"),
  "a vacuum": vacuum("new"),
  "a plant": [single("plant", "new")],
  "a calendar": [calendar("new")],
  "a list": [list("new", EDITABLE)],
};

describe.each(Object.keys(HOMES))("in %s", (name) => {
  const hass = HOMES[name]!();
  const decision = discover(hass);

  it("the same input gives the same result", () =>
    expect(discover(HOMES[name]!())).toEqual(decision));

  it("other ids and names change nothing", () => {
    const { hass: other, back } = renamed(hass);
    expect(Object.keys(other.states)).not.toContain(Object.keys(hass.states)[0]);
    expect(mapIds(discover(other), back)).toEqual(decision);
  });

  it("another language changes nothing", () =>
    expect(discover({ ...hass, locale: { language: "de" }, language: "de" })).toEqual(decision));

  it("other states change nothing", () => expect(discover(offline(hass))).toEqual(decision));

  it.each(Object.entries(NEW_DEVICES))("%s removes nothing", (_kind, entities) => {
    const area = Object.keys(hass.areas)[0];
    for (const added of [entities, entities.map((entity) => ({ ...entity, area }))])
      expect(missing(placesOf(decision), discover(withDevice(hass, added)))).toEqual([]);
  });

  it("an area for a device removes no other", () => {
    const withoutArea = [...placesOf(decision)]
      .map((id) => hass.entities[id]?.device_id ?? id)
      .filter((id) => !hass.devices[id]?.area_id);
    for (const id of new Set(withoutArea))
      for (const area of ["new_area", ...Object.keys(hass.areas).slice(0, 1)]) {
        const gone = missing(placesOf(decision), discover(withArea(hass, id, area)));
        expect(gone.filter((other) => (hass.entities[other]?.device_id ?? other) !== id)).toEqual(
          [],
        );
      }
  });
});

/** The computers of GitHub differ, and the slow ones take half as long again as the limits allow. */
const SLOWNESS = process.env.CI ? 2 : 1;
const limit = (milliseconds: number): number => milliseconds * SLOWNESS;

/** The fastest of several runs, because a busy computer only ever adds time. */
function fastest(run: () => unknown): number {
  const times = Array.from({ length: 20 }, () => {
    const start = performance.now();
    run();
    return performance.now() - start;
  });
  return Math.min(...times);
}

function timeOf(hass: HomeAssistant, config: FullHouseConfig = CONFIG): number {
  const home = buildHome(hass, config);
  // Another object for the same home, so that nothing is taken from the cache.
  return fastest(() => discoveryOf(hass, config, { ...home }));
}

it.each([
  ["", () => false],
  [", half of them hidden", (index: number) => index % 2 === 0],
])("decides about 4000 entities%s in at most 30 ms", (_, isHidden) => {
  const hass = largeHome(3850);
  Object.values(hass.entities).forEach((entry, index) => (entry.hidden = isHidden(index)));
  expect(Object.keys(hass.states).length).toBeGreaterThanOrEqual(4000);
  expect(timeOf(hass)).toBeLessThan(limit(30));
});

it("decides about 4000 meters of one integration in at most 30 ms", () =>
  expect(timeOf(manyMeters(4000))).toBeLessThan(limit(30)));

describe.each([
  ["alike", () => manyMeters(4000, "mqtt"), 4001],
  ["of all kinds", () => manyKinds(4000), 1000],
])("4000 entities of a carrier, %s", (_, homeOf, count) => {
  const hass = { ...homeOf(), user: { is_admin: true } };
  const found = discover(hass);
  const linesIn = (discovery: Discovery, config: FullHouseConfig) =>
    foundIn(hass, config, discovery, checksWith());
  const allLeft = leaveAllOut([alikeSubject(found.fields.candidates.map(({ id }) => id))]);

  it("are decided about in at most 30 ms", () => {
    expect(found.fields.candidates.length).toBeGreaterThanOrEqual(count);
    expect(timeOf(hass)).toBeLessThan(limit(30));
  });

  it("are suggested in at most 10 ms, also when nothing is current", () => {
    const old = new Date("2100-01-01");
    for (const now of [new Date(), old])
      expect(fastest(() => suggestionsOf(hass, found, now))).toBeLessThan(limit(10));
  });

  it("are left out and listed without a delay", () => {
    expect(fastest(() => allLeft(CONFIG))).toBeLessThan(limit(10));
    const config = allLeft(CONFIG);
    const without = discoveryOf(hass, config, buildHome(hass, config));
    expect(without.fields.candidates).toEqual([]);
    expect(timeOf(hass, config)).toBeLessThan(limit(30));
    expect(fastest(() => linesIn(found, CONFIG))).toBeLessThan(limit(30));
    expect(fastest(() => linesIn(without, config))).toBeLessThan(limit(50));
  });
});

it.each<[string, TopicsConfig | undefined]>([
  ["", undefined],
  [
    " and choices about them",
    { sources: { mystery_code: "energy", repositories: "leave_out", project_2: "media" } },
  ],
])("decides about a large home with 1800 values of a developer%s in at most 30 ms", (_, topics) => {
  const large = largeHome(1500);
  const added = developer();
  expect(Object.keys(added.states)).toHaveLength(1800);
  const hass: HomeAssistant = {
    ...large,
    states: { ...large.states, ...added.states },
    entities: { ...large.entities, ...added.entities },
    devices: { ...large.devices, ...added.devices },
  };
  expect(timeOf(hass, { ...CONFIG, topics })).toBeLessThan(limit(30));
});
