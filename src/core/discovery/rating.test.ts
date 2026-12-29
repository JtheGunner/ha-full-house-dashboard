import { describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../../test/fixture";
import {
  button,
  calendar,
  contact,
  detector,
  EDITABLE,
  level,
  list,
  machine,
  many,
  reading,
  single,
  unregistered,
  vacuum,
} from "../../../test/homes/parts";
import type { TopicsConfig } from "../config";
import { understand } from "./abilities";
import { takeInventory } from "./inventory";
import { MAX_PER_INTEGRATION, rate, type Rated } from "./rating";

const ratedOf = (entities: FixtureEntity[], topics?: TopicsConfig): Rated[] => {
  const inventory = takeInventory(fixtureHass({ kitchen: "Kitchen" }, entities));
  return rate(understand(inventory, topics).found, inventory, topics);
};
const only = (entities: FixtureEntity[], topics?: TopicsConfig): Rated => {
  const rated = ratedOf(entities, topics);
  expect(rated).toHaveLength(1);
  return rated[0]!;
};
const shownIds = (rated: Rated[]): string[] =>
  rated.filter(({ isShown }) => isShown).flatMap(({ entities }) => entities);

const lamp = single("light", "lamp", "kitchen");
const account = { device: "account", service: true };
const mirrored = list("tickets", 0, { area: "kitchen" });

describe("rate", () => {
  it.each<[string, FixtureEntity[], number, string[]]>([
    [
      "machine in a room",
      [...machine("washer", "miele", "kitchen"), button("pause", "washer", "kitchen")],
      5,
      ["can_act", "in_room"],
    ],
    ["contact in a room", contact("door", "kitchen"), 4, ["in_room"]],
    ["contact without area", contact("door"), 3, []],
    ["plant in a room", [single("plant", "fern", "kitchen")], 3, ["in_room"]],
    ["calendar of a service", [calendar("family", account)], 2, ["service"]],
    ["personal list", [list("home", EDITABLE)], 3, ["can_act"]],
    [
      "calendar of workday",
      [calendar("work", { ...account, platform: "workday" })],
      -1,
      ["service", "only_counts"],
    ],
    ["lock in a room", [single("lock", "front", "kitchen")], 5, ["can_act", "in_room"]],
    ["alarm system", [single("alarm_control_panel", "alarm")], 3, []],
    ["ink", [level("marker", "printer")], 2, []],
  ])("%s", (_name, entities, points, reasons) => {
    const rated = only(entities);
    expect(rated.points).toBe(points);
    expect(rated.isShown).toBe(points >= 2);
    expect(rated.reasons).toEqual(reasons);
  });

  it("leaves out a list that only mirrors something", () => {
    const rated = ratedOf([lamp, mirrored]);
    expect(rated).toMatchObject([{ points: 1, reasons: ["in_room", "mirror"], isShown: false }]);
  });

  it("does not take ticking off for more than a mirror", () =>
    expect(only([lamp, { ...mirrored, attributes: { supported_features: 4 } }]).isShown).toBe(
      false,
    ));

  it("leaves out the schedule of a mower, but not the mower", () => {
    const mower = { device: "mower", area: "kitchen" };
    const rated = ratedOf([calendar("mower", mower), single("lawn_mower", "mower", "kitchen")]);
    expect(rated).toMatchObject([
      { ability: "cleans", points: 3, isShown: true },
      { ability: "events", points: 1, reasons: ["in_room", "device_schedule"], isShown: false },
    ]);
  });

  it("keeps the calendar of a device that only informs", () => {
    const bins = { device: "bins" };
    const setting = { ...single("switch", "light", undefined, { category: "config" }), ...bins };
    const rated = only([calendar("bins", bins), { id: "sensor.next", ...bins }, setting]);
    expect(rated.reasons).toEqual([]);
  });

  it("gives nothing for an area with services only", () =>
    expect(only([calendar("family", { ...account, area: "kitchen" })]).points).toBe(2));

  it("can act on a vacuum and on a part with a button", () =>
    expect(ratedOf(vacuum("robot", "kitchen"))).toMatchObject([
      { ability: "cleans", points: 4 },
      { ability: "wears", points: 4 },
    ]));

  it("always shows danger and does not rate it", () => {
    const smoke = { ...detector("smoke", "smoke"), service: true };
    expect(only([smoke])).toMatchObject({ points: 0, isShown: true });
  });

  it("does not rate a person", () =>
    expect(ratedOf([unregistered("person.alex", "home")])).toEqual([]));

  it("rates the lists of an account one by one", () =>
    expect(
      ratedOf([list("own", EDITABLE, account), list("tickets", 0, account)]).map(
        ({ entities, isShown }) => [entities, isShown],
      ),
    ).toEqual([
      [["todo.own"], true],
      [["todo.tickets"], false],
    ]));

  describe("mass", () => {
    it.each([
      ["one account", account],
      ["no device", {}],
    ])("uses 20 calendars of one integration with %s", (_name, rest) => {
      const rated = ratedOf([
        ...many(MAX_PER_INTEGRATION + 1, (index) => calendar(`a${index}`, rest)),
        calendar("other", { platform: "caldav" }),
      ]);
      const [last] = rated.filter(({ reasons }) => reasons.includes("too_many"));
      expect(shownIds(rated)).toHaveLength(21);
      expect(shownIds(rated)).toContain("calendar.other");
      expect(last).toMatchObject({ entities: ["calendar.a21"], isShown: false });
    });

    it("lets a new calendar of an earlier account remove none of a later one", () => {
      const of = (name: string): FixtureEntity[] =>
        many(10, (index) => calendar(`${name}${index}`, { device: name }));
      const before = shownIds(ratedOf([...of("a"), ...of("b")]));
      const added = ratedOf([...of("a"), ...of("b"), calendar("new", { device: "a" })]);
      expect(before).toHaveLength(20);
      expect(shownIds(added)).toEqual(before);
      expect(added.find(({ entities }) => entities[0] === "calendar.new")!.reasons).toEqual([
        "too_many",
      ]);
    });

    it("does not count what is left out anyway", () => {
      const rated = ratedOf([
        ...many(30, (index) => list(`ticket${index}`, 0)),
        ...many(20, (index) => list(`own${index}`, EDITABLE)),
      ]);
      expect(shownIds(rated)).toHaveLength(20);
    });

    it("has no limit for what people own", () => {
      const rated = ratedOf([
        ...many(40, (index) => unregistered(`plant.p${index}`)),
        ...many(40, (index) => contact(`door${index}`)),
      ]);
      expect(shownIds(rated)).toHaveLength(80);
    });
  });

  describe("corrections", () => {
    it("shows what the user wants, and says so", () => {
      const topics = { show: ["todo.tickets", { entity: "calendar.a21" }] };
      const calendars = many(21, (index) => calendar(`a${index}`));
      const rated = ratedOf([mirrored, ...calendars], topics);
      expect(shownIds(rated)).toHaveLength(22);
      expect(rated.filter(({ reasons }) => reasons.includes("chosen"))).toHaveLength(2);
    });

    it("does not give a reason that was not needed", () =>
      expect(only(contact("door"), { show: ["binary_sensor.door"] }).reasons).toEqual([]));

    it("shows a settled doubt on a service", () => {
      const filter = level("filter", "cloud", undefined, { service: true });
      const topics = { show: ["sensor.cloud_filter"] };
      expect(only([filter], topics)).toMatchObject({
        points: 1,
        reasons: ["service", "chosen"],
        isShown: true,
      });
    });

    it("lets `leave_out` win over everything", () => {
      const ids = ["binary_sensor.smoke", "binary_sensor.door"];
      const rated = ratedOf([detector("smoke", "smoke"), ...contact("door")], {
        show: ids,
        leave_out: ids,
      });
      expect(rated).toHaveLength(2);
      for (const { reasons, isShown } of rated) {
        expect(isShown).toBe(false);
        expect(reasons).toEqual(["left_out"]);
      }
    });

    it("makes room for others when a calendar is left out", () => {
      const calendars = many(21, (index) => calendar(`a${index}`));
      expect(shownIds(ratedOf(calendars, { leave_out: ["calendar.a1"] }))).toContain(
        "calendar.a21",
      );
    });

    it("leaves out a vacuum with its parts, but a part without the vacuum", () => {
      const shown = (id: string): string[] =>
        shownIds(ratedOf(vacuum("robot"), { leave_out: [id] }));
      expect(shown("vacuum.robot")).toEqual([]);
      expect(shown("sensor.robot_filter_left")).toEqual([
        "vacuum.robot",
        "sensor.robot_main_brush_left",
      ]);
    });

    it("keeps the leak sensor of a machine that is left out", () => {
      const leak = { ...detector("moisture", "leak"), device: "washer" };
      const rated = ratedOf([...machine("washer", "miele"), leak], {
        leave_out: ["sensor.washer"],
      });
      expect(shownIds(rated)).toEqual(["binary_sensor.leak"]);
    });

    describe("of a device with several of a kind", () => {
      const on = (entity: FixtureEntity): FixtureEntity => ({ ...entity, device: "one" });
      const detectors = [on(detector("smoke", "smoke")), on(detector("carbon_monoxide", "co"))];
      const zones = many(4, (index) => on(detector("window", `zone${index}`)));
      const inks = ["black", "cyan"].map((ink) =>
        level("marker", "one", undefined, { id: `sensor.${ink}` }),
      );
      const beds = many(2, (index) => on(single("plant", `bed${index}`)));

      it.each([
        ["a detector", detectors, "binary_sensor.co"],
        ["a zone", zones, "binary_sensor.zone2"],
        ["an ink level", inks, "sensor.cyan"],
        ["a plant", beds, "plant.bed1"],
      ])("leaves out only %s", (_name, entities, id) => {
        const rated = ratedOf(entities, { leave_out: [id] });
        const others = entities.map((entity) => entity.id).filter((other) => other !== id);
        expect(rated).toMatchObject([
          { entities: others, isShown: true },
          { entities: [id], isShown: false, reasons: ["left_out"] },
        ]);
        for (const { parts, entities } of rated)
          expect(parts?.map(({ sensor }) => sensor) ?? entities).toEqual(entities);
      });

      it.each([
        ["detectors", detectors],
        ["zones", zones],
        ["ink levels", inks],
      ])("leaves out all %s together", (_name, entities) => {
        const ids = entities.map(({ id }) => id);
        const rated = ratedOf(entities, { leave_out: ids });
        expect(rated).toMatchObject([{ entities: ids, isShown: false, reasons: ["left_out"] }]);
      });

      it("rates a door by what remains of it", () => {
        const front = [on(single("lock", "front")), on(detector("door", "front"))];
        expect(ratedOf(front, { leave_out: ["lock.front"] })).toMatchObject([
          { entities: ["binary_sensor.front"], points: 3, isShown: true },
          { entities: ["lock.front"], points: 4, isShown: false },
        ]);
      });

      it("shows of a split finding only what is named", () => {
        const online = inks.map((ink) => ({ ...ink, service: true }));
        const leave_out = ["sensor.cyan"];
        const isShown = (show: string[]): boolean[] =>
          ratedOf(online, { show, leave_out }).map((entry) => entry.isShown);
        expect(isShown(["sensor.black"])).toEqual([true, false]);
        expect(isShown(["sensor.cyan"])).toEqual([false, false]);
      });
    });

    it("ignores ids that do not exist", () => {
      const home = [...contact("door"), mirrored, reading("temperature", "air")];
      const gone = ["sensor.gone"];
      expect(ratedOf(home, { show: gone, used: gone, leave_out: gone, switchable: gone })).toEqual(
        ratedOf(home),
      );
    });
  });
});
