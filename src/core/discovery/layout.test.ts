import { describe, expect, it } from "vitest";
import {
  fixtureHass,
  lampWithSwitch,
  LIGHT_PAIRS,
  PAIR,
  type FixtureEntity,
} from "../../../test/fixture";
import {
  calendar,
  contact,
  detector,
  EDITABLE,
  level,
  light,
  list,
  machine,
  many,
  single,
  unregistered,
  vacuum,
} from "../../../test/homes/parts";
import type { FullHouseConfig } from "../config";
import { buildHome, screenLights } from "../home-model";
import { understand } from "./abilities";
import { takeInventory } from "./inventory";
import { decide, idsInRooms } from "./layout";
import { rate } from "./rating";

const AREAS = { kitchen: "Kitchen", bath: "Bathroom" };
const layoutOf = (
  entities: FixtureEntity[],
  topics?: FullHouseConfig["topics"],
  rooms?: FullHouseConfig["rooms"],
  light_pairs?: FullHouseConfig["light_pairs"],
): ReturnType<typeof decide> => {
  const hass = fixtureHass(AREAS, entities);
  const inventory = takeInventory(hass);
  const home = buildHome(hass, { type: "custom:full-house", rooms, light_pairs });
  const { found } = understand(inventory, topics);
  const screens = screenLights(hass);
  return decide(rate(found, inventory, topics), { inventory, home, screens, topics, rooms });
};

/** One line per tile: `topic: things of Household | things of Security`. */
const tiles = (...args: Parameters<typeof layoutOf>): string[] =>
  layoutOf(...args).tiles.map(({ topic, household, security }) => {
    const [first, second] = [household, security].map((items) =>
      [...new Set(items.map(({ thing }) => thing.id))].join(" "),
    );
    return `${topic}: ${first} | ${second}`;
  });

const alex = unregistered("person.alex", "home");
const mia = unregistered("person.mia", "home");
const washer = machine("washer", "miele", "bath");
const dryer = machine("dryer", "miele", "bath");
const door = contact("door", "kitchen");
const window = contact("window", "kitchen");
const shopping = list("shopping_list", EDITABLE, { platform: "shopping_list" });

describe("decide", () => {
  describe("the topics", () => {
    it("gives none to a flat with a vacuum in a room", () =>
      expect(tiles([light("lamp", "kitchen"), ...vacuum("robot", "kitchen")])).toEqual([]));

    it("gives none to lights and a speaker", () => {
      const layout = layoutOf([
        ...many(6, (index) => light(`lamp${index}`, "kitchen")),
        single("media_player", "speaker", "kitchen"),
      ]);
      expect(layout).toEqual({
        today: undefined,
        tiles: [],
        people: [],
        unassigned: { entities: [], isMost: false },
      });
    });

    it("puts one machine and one contact together", () =>
      expect(tiles([...washer, ...door])).toEqual(["home: washer | door"]));

    it("shows thirty contacts without areas", () => {
      const [tile, ...others] = layoutOf(many(30, (index) => contact(`c${index}`))).tiles;
      expect(others).toEqual([]);
      expect(tile).toMatchObject({ topic: "security", household: [] });
      expect(tile!.security).toHaveLength(30);
    });

    it("gives a single dishwasher a section of Security", () =>
      expect(
        tiles([
          single("alarm_control_panel", "alarm"),
          ...door,
          ...window,
          ...machine("dishwasher", "home_connect", "kitchen"),
        ]),
      ).toEqual(["security: dishwasher | alarm door window"]));

    it("gives a single contact a section of Household", () =>
      expect(tiles([...washer, ...dryer, ...door])).toEqual(["household: washer dryer | door"]));

    it("gives both topics a tile when both are large, Security first on equal points", () => {
      expect(tiles([...washer, ...dryer, ...door, ...window])).toEqual([
        "security:  | door window",
        "household: washer dryer | ",
      ]);
    });

    it("puts the topic with more points first", () =>
      expect(
        tiles([...washer, ...dryer, ...machine("oven", "miele", "bath"), ...door, ...window]),
      ).toEqual(["household: washer dryer oven | ", "security:  | door window"]));

    it("counts only the five best of a topic, and a device once", () => {
      const plants = many(9, (index) => single("plant", `p${index}`, "kitchen"));
      const doors = many(5, (index) => contact(`c${index}`, "kitchen"));
      expect(tiles([...plants, ...doors])[0]).toMatch(/^security/);
      const robots = many(3, (index) => vacuum(`robot${index}`, "kitchen"));
      const four = many(4, (index) => contact(`c${index}`, "kitchen"));
      expect(tiles([...robots, ...four])[0]).toMatch(/^security/);
    });

    it("counts a vacuum with worn parts as one device", () =>
      expect(tiles(vacuum("robot"))).toEqual(["home: robot | "]));

    it("shows a single device only where no room does", () => {
      expect(tiles(washer)).toEqual(["home: washer | "]);
      expect(tiles(door)).toEqual([]);
      expect(tiles(contact("door"))).toEqual(["home:  | door"]);
      expect(tiles(door, undefined, { kitchen: { hide: true } })).toEqual(["home:  | door"]);
      const purifier = [single("fan", "air", "kitchen"), level("filter_left", "air", "kitchen")];
      expect(tiles([light("lamp", "kitchen"), ...purifier])).toEqual([]);
    });

    it.each([
      ["smoke detector", detector("smoke", "one", "kitchen")],
      ["alarm system", single("alarm_control_panel", "one", "kitchen")],
    ])("gives one %s a tile", (_name, device) =>
      expect(tiles([device])).toEqual(["security:  | one"]),
    );

    it("leaves out what is not shown", () =>
      expect(tiles([...washer, ...door], { leave_out: ["sensor.washer"] })).toEqual([]));
  });

  describe("people", () => {
    it("does not count them", () => {
      expect({ ...layoutOf([alex, mia]), people: [] }).toEqual(layoutOf([]));
      expect(tiles([alex, mia, ...door])).toEqual([]);
    });

    it("knows them whatever topics there are", () => {
      const people = ["person.alex", "person.mia"];
      expect(layoutOf([alex, mia]).people).toEqual(people);
      expect(layoutOf([alex, mia, ...washer, ...dryer]).people).toEqual(people);
      expect(layoutOf([alex, mia, ...door, ...window]).people).toEqual(people);
      expect(layoutOf([alex, mia, ...washer, ...door]).people).toEqual(people);
    });

    it("leaves out whom the user leaves out", () =>
      expect(
        layoutOf([alex, mia, ...door, ...window], { leave_out: ["person.mia"] }).people,
      ).toEqual(["person.alex"]));
  });

  describe("hidden topics", () => {
    const all = [...washer, ...dryer, ...door, ...window, alex, calendar("family")];

    it("removes Security, but not the people", () => {
      const layout = layoutOf(all, { hide: ["security"] });
      expect(layout.tiles.map(({ topic }) => topic)).toEqual(["household"]);
      expect(layout.tiles[0]!.security).toEqual([]);
      expect(layout.people).toEqual(["person.alex"]);
    });

    it("removes the others", () => {
      expect(tiles(all, { hide: ["household"] })).toEqual(["security:  | door window"]);
      expect(layoutOf(all, { hide: ["today"] }).today).toBeUndefined();
    });
  });

  describe("today", () => {
    it("needs more than the list that every installation has", () => {
      expect(layoutOf([shopping]).today).toBeUndefined();
      expect(layoutOf([shopping, calendar("family")]).today).toEqual({
        calendars: ["calendar.family"],
        lists: ["todo.shopping_list"],
      });
      expect(layoutOf([shopping, list("own", EDITABLE)]).today).toEqual({
        calendars: [],
        lists: ["todo.shopping_list", "todo.own"],
      });
    });

    it("takes that list when the user asks for it", () =>
      expect(layoutOf([shopping], { show: ["todo.shopping_list"] }).today?.lists).toEqual([
        "todo.shopping_list",
      ]));

    it("has only what is shown", () => {
      const work = calendar("work", { platform: "workday" });
      expect(layoutOf([work, list("tickets", 0)]).today).toBeUndefined();
    });
  });

  describe("without a room", () => {
    const lamps = (withArea: number): FixtureEntity[] =>
      many(10, (index) => light(`l${index}`, index <= withArea ? "kitchen" : undefined));

    it.each([
      [0, 10, true],
      [4, 6, true],
      [5, 5, false],
      [10, 0, false],
    ])("of ten lights %i have an area", (withArea, count, isMost) => {
      const { unassigned } = layoutOf(lamps(withArea));
      expect(unassigned.entities).toHaveLength(count);
      expect(unassigned.isMost).toBe(isMost);
    });

    it("lists only what one uses", () => {
      const kinds = ["light", "climate", "cover", "media_player", "fan", "lock", "vacuum"];
      const settings = [
        single("light", "led", undefined, { category: "config" }),
        single("switch", "relay"),
        single("camera", "camera"),
        ...contact("door"),
      ];
      expect(
        layoutOf([...kinds.map((kind) => single(kind, kind)), ...settings]).unassigned.entities,
      ).toEqual(kinds.map((kind) => `${kind}.${kind}`));
    });

    it("lists a device whose area is no room, until it becomes one", () => {
      const speaker = single("media_player", "speaker", "bath");
      const lamp = light("lamp", "kitchen");
      expect(layoutOf([speaker, lamp]).unassigned).toEqual({
        entities: ["media_player.speaker"],
        isMost: false,
      });
      expect(layoutOf([speaker, lamp, light("mirror", "bath")]).unassigned.entities).toEqual([]);
    });

    it("leaves out services, and does not count them", () => {
      const radio = single("media_player", "radio", "bath", { service: true });
      const stream = single("media_player", "stream", undefined, { service: true });
      const lamps = [light("lamp", "kitchen"), light("lost")];
      const lost = { entities: ["light.lost"], isMost: false };
      expect(layoutOf([...lamps, radio]).unassigned).toEqual(lost);
      expect(layoutOf([...lamps, stream]).unassigned).toEqual(lost);
      expect(layoutOf([light("lost"), radio]).unassigned.isMost).toBe(true);
    });

    it("keeps what has no device", () =>
      expect(layoutOf([unregistered("light.yaml")]).unassigned.entities).toEqual(["light.yaml"]));

    it("does not list the lights that a room shows in their group", () => {
      const group = single("light", "group", "kitchen", {
        attributes: { entity_id: ["light.a", "light.b"] },
      });
      expect(
        layoutOf([group, light("a", "kitchen"), light("b", "kitchen")]).unassigned.entities,
      ).toEqual([]);
    });

    it("does not take the screen of a tablet for a light, as in rooms", () => {
      const tablet = [single("media_player", "tablet"), light("tablet")];
      expect(layoutOf(tablet).unassigned.entities).toEqual(["media_player.tablet"]);
    });

    it("knows the screen also while the media player is hidden", () => {
      const player = single("media_player", "tablet", undefined, { hidden: true });
      expect(layoutOf([player, light("tablet"), light("lamp", "kitchen")]).unassigned).toEqual({
        entities: [],
        isMost: false,
      });
    });
  });
});

describe("a lamp and its switch", () => {
  it("counts as one device that no room shows", () => {
    const { unassigned } = layoutOf(
      [...lampWithSwitch(), light("shelf", "kitchen")],
      undefined,
      undefined,
      LIGHT_PAIRS,
    );
    expect(unassigned).toEqual({ entities: [PAIR.switchId], isMost: false });
  });

  it("has both parts in its room", () => {
    const hass = fixtureHass(AREAS, lampWithSwitch("kitchen"));
    const home = buildHome(hass, { type: "", light_pairs: LIGHT_PAIRS });
    expect([...idsInRooms(home)]).toEqual([PAIR.switchId, PAIR.lampId]);
  });
});
