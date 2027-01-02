import { beforeEach, describe, expect, it, vi } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../../test/fixture";
import type { FullHouseConfig } from "../config";
import type { Discovery } from "../discovery/discovery";
import type { Relation } from "../relations/types";
import { roomLines } from "./room-lines";

const store = vi.hoisted(() => ({ relations: [] as Relation[] }));
vi.mock("../relations/store", () => ({ relationsOf: () => store.relations }));

const sensor = (id: string, device: string, area?: string): FixtureEntity => ({
  id: `binary_sensor.${id}`,
  device,
  deviceName: device,
  ...(area !== undefined && { area }),
});
const IN_HALL: Relation = {
  relation: "same_room",
  a: "binary_sensor.lost",
  b: "binary_sensor.stairs",
  confidence: 0.9,
  shown: true,
};

const namesOf = (
  config: Partial<FullHouseConfig> = {},
  {
    ofPersons = [] as string[],
    lostArea = undefined as string | undefined,
    isHiddenThere = false,
  } = {},
): string[] => {
  const hass = fixtureHass({ hall: "Hall" }, [
    sensor("lost", "lost", lostArea),
    sensor("stairs", "stairs", "hall"),
  ]);
  hass.entities["binary_sensor.lost"]!.hidden = isHiddenThere;
  const privateOwners = { devices: new Map(), values: new Map(), open: new Set<string>() };
  const discovery = { privateOwners: { ...privateOwners, all: new Set(ofPersons) } };
  return roomLines({
    hass,
    config: { type: "custom:full-house", ...config },
    discovery: discovery as Pick<Discovery, "privateOwners"> as Discovery,
  }).map(({ name }) => name);
};

beforeEach(() => {
  store.relations = [IN_HALL];
});

describe("the question in which room a sensor is", () => {
  const AREAS = { hall: "Hall", bath: "Bath", study: "Study", attic: "Attic" };
  const beside = (area: string): FixtureEntity => sensor(`in_${area}`, `in_${area}`, area);
  const linesWith = ({
    ofPersons = [] as string[],
    entityArea = "",
    room = "",
    hidden = "",
  } = {}) => {
    const hass = fixtureHass(AREAS, [
      sensor("lost", "lost"),
      sensor("more", "lost"),
      ...["hall", "bath", "study"].map(beside),
    ]);
    if (entityArea) hass.entities["binary_sensor.more"]!.area_id = entityArea;
    if (hidden) hass.entities[hidden]!.hidden = true;
    const privateOwners = { devices: new Map(), values: new Map(), open: new Set<string>() };
    const discovery = { privateOwners: { ...privateOwners, all: new Set(ofPersons) } };
    return roomLines({
      hass,
      config: { type: "custom:full-house", ...(room && { rooms: { bath: { name: room } } }) },
      discovery: discovery as Pick<Discovery, "privateOwners"> as Discovery,
    });
  };
  const likelyIn = (lines: ReturnType<typeof linesWith>): string[][] =>
    lines.map(({ subject }) => subject!.room!.choice!.likely.map(({ name }) => name));

  beforeEach(() => {
    store.relations = [
      {
        ...IN_HALL,
        b: "binary_sensor.in_hall",
        shown: false,
        candidates: ["hall", "bath", "study"].map((area) => `binary_sensor.in_${area}`),
      },
    ];
  });

  it("names the rooms as the dashboard does", () =>
    expect(likelyIn(linesWith({ room: "Spa" }))).toEqual([["Hall", "Spa", "Study"]]));

  it("is not asked where an entity of the device has a room of its own", () =>
    expect(linesWith({ entityArea: "attic" })).toEqual([]));

  it("says nothing of a sensor that belongs to somebody, nor through one", () => {
    expect(linesWith({ ofPersons: ["lost"] })).toEqual([]);
    expect(likelyIn(linesWith({ ofPersons: ["in_bath"] }))).toEqual([["Hall", "Study"]]);
  });

  it("says nothing of a sensor that was hidden in Home Assistant meanwhile, nor through one", () => {
    expect(linesWith({ hidden: "binary_sensor.lost" })).toEqual([]);
    const lines = linesWith({ hidden: "binary_sensor.in_bath" });
    expect(likelyIn(lines)).toEqual([["Hall", "Study"]]);
  });

  it("is not asked where another relation tells the room", () => {
    store.relations.push({ ...IN_HALL, b: "binary_sensor.in_bath", a: "binary_sensor.more" });
    const lines = linesWith();
    expect(lines.map(({ subject }) => subject!.room)).toMatchObject([{ areaId: "bath" }]);
  });
});

describe("the lines about rooms", () => {
  it("name the device of which a room is assumed", () => expect(namesOf()).toEqual(["lost"]));

  it.each([["binary_sensor.lost"], ["binary_sensor.stairs"]])("say nothing with %s hidden", (id) =>
    expect(namesOf({ hide: [id] })).toEqual([]),
  );

  it.each([["lost"], ["stairs"], ["binary_sensor.stairs"]])(
    "say nothing where %s belongs to somebody",
    (id) => expect(namesOf({}, { ofPersons: [id] })).toEqual([]),
  );

  it.each([
    ["a refusal", { assumed_rooms: { lost: false as const } }, undefined],
    ["an accepted room", { assumed_rooms: { lost: "hall" } }, "hall"],
  ])(
    "keep %s without any relation, but not of what is hidden or private",
    (_, config, lostArea) => {
      store.relations = [];
      expect(namesOf(config, { lostArea })).toEqual(["lost"]);
      expect(namesOf({ ...config, hide: ["binary_sensor.lost"] }, { lostArea })).toEqual([]);
      expect(namesOf(config, { lostArea, isHiddenThere: true })).toEqual([]);
      expect(namesOf(config, { lostArea, ofPersons: ["lost"] })).toEqual([]);
    },
  );

  it("skip a refusal of a device that is gone", () => {
    store.relations = [];
    expect(namesOf({ assumed_rooms: { gone: false } })).toEqual([]);
  });
});
