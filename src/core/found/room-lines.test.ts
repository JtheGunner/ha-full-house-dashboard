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
  { ofPersons = [] as string[], lostArea = undefined as string | undefined } = {},
): string[] => {
  const hass = fixtureHass({ hall: "Hall" }, [
    sensor("lost", "lost", lostArea),
    sensor("stairs", "stairs", "hall"),
  ]);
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
      expect(namesOf(config, { lostArea, ofPersons: ["lost"] })).toEqual([]);
    },
  );

  it("skip a refusal of a device that is gone", () => {
    store.relations = [];
    expect(namesOf({ assumed_rooms: { gone: false } })).toEqual([]);
  });
});
