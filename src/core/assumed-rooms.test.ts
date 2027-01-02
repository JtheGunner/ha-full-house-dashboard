import { describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../test/fixture";
import {
  allowRoom,
  areaIdOf,
  areasAmong,
  assumedRooms,
  isRefused,
  refuseRoom,
  storeRoom,
} from "./assumed-rooms";
import type { FullHouseConfig } from "./config";
import { takeInventory } from "./discovery/inventory";
import { buildHome } from "./home-model";
import type { Relation } from "./relations/types";

const CONFIG: FullHouseConfig = { type: "custom:full-house" };
const AREAS = { hall: "Hall", bath: "Bath" };

const entity = (id: string, device: string, area?: string): FixtureEntity => ({
  id,
  device,
  ...(area !== undefined && { area }),
  ...(id.startsWith("binary_sensor") && { attributes: { device_class: "motion" } }),
});

/** A lamp and a sensor without a room, beside sensors that have one. */
const home = (...more: FixtureEntity[]) =>
  fixtureHass(AREAS, [
    entity("light.lost", "lost"),
    entity("binary_sensor.hall", "hall-sensor", "hall"),
    entity("binary_sensor.bath", "bath-sensor", "bath"),
    ...more,
  ]);

const together = (a: string, b: string, more: Partial<Relation> = {}): Relation => ({
  relation: "same_room",
  a,
  b,
  confidence: 0.9,
  shown: true,
  ...more,
});
const IN_HALL = together("light.lost", "binary_sensor.hall");

describe("the room of a device that has none", () => {
  it("is that of what it goes with, whichever is named first", () => {
    const room = {
      deviceId: "lost",
      areaId: "hall",
      entityId: "light.lost",
      besideId: "binary_sensor.hall",
    };
    expect(assumedRooms(home(), [IN_HALL])).toEqual([room]);
    expect(assumedRooms(home(), [together(IN_HALL.b, IN_HALL.a)])).toEqual([room]);
  });

  it("is not assumed when it is unsure or about something else", () => {
    expect(assumedRooms(home())).toEqual([]);
    expect(assumedRooms(home(), [{ ...IN_HALL, shown: false }])).toEqual([]);
    expect(assumedRooms(home(), [{ ...IN_HALL, relation: "feeds" }])).toEqual([]);
  });

  it("is not assumed when two rooms are possible", () => {
    const both = [IN_HALL, together("light.lost", "binary_sensor.bath"), IN_HALL];
    expect(assumedRooms(home(), both)).toEqual([]);
  });

  it("never replaces one that the device, or a part of it, has in Home Assistant", () => {
    const hass = home(entity("sensor.lost", "lost"));
    hass.entities["sensor.lost"]!.area_id = "bath";
    expect(assumedRooms(hass, [IN_HALL])).toEqual([]);
    const between = together("binary_sensor.bath", "binary_sensor.hall");
    expect(assumedRooms(home(), [between])).toEqual([]);
  });

  it("is not told by something that has no room itself, or that is gone", () => {
    const hass = home(entity("binary_sensor.other", "other"));
    expect(assumedRooms(hass, [together("light.lost", "binary_sensor.other")])).toEqual([]);
    expect(assumedRooms(hass, [together("light.gone", "binary_sensor.hall")])).toEqual([]);
  });
});

describe("a home with assumed rooms", () => {
  it("shows the device in that room, also for the topics", () => {
    const built = buildHome(home(), CONFIG, [IN_HALL]);
    expect(built.rooms.find(({ id }) => id === "hall")?.lights).toEqual(["light.lost"]);
    expect(areaIdOf(home(), "light.lost", built.assumedAreas)).toBe("hall");
    const { things } = takeInventory(home(), [], built.assumedAreas);
    expect(things.find(({ id }) => id === "lost")?.areaId).toBe("hall");
  });

  it("is as before where nothing is assumed or the user has refused", () => {
    const before = buildHome(home(), CONFIG);
    expect(before.assumedAreas).toBeUndefined();
    expect(buildHome(home(), refuseRoom(CONFIG, "lost"), [IN_HALL])).toEqual(before);
  });
});

describe("a refusal", () => {
  it("counts for its device alone and can be taken back", () => {
    const refused = refuseRoom(refuseRoom(CONFIG, "other"), "lost");
    expect(isRefused(refused, "lost")).toBe(true);
    expect(areasAmong(assumedRooms(home(), [IN_HALL]), refused)).toEqual({});
    expect(isRefused(allowRoom(refused, "lost"), "other")).toBe(true);
    expect(allowRoom(allowRoom(refused, "lost"), "other")).toEqual(CONFIG);
  });
});

describe("an accepted room", () => {
  it("is written to the device in Home Assistant, and taken out again", async () => {
    const asked: unknown[] = [];
    const callWS = <T>(question: unknown): Promise<T> => {
      asked.push(question);
      return Promise.resolve({} as T);
    };
    const hass = { ...home(), callWS };
    await storeRoom(hass, "lost", "hall");
    await storeRoom(hass, "lost", null);
    const type = "config/device_registry/update";
    expect(asked).toEqual([
      { type, device_id: "lost", area_id: "hall" },
      { type, device_id: "lost", area_id: null },
    ]);
  });

  it("fails loudly without a connection or when it is refused", async () => {
    await expect(storeRoom(home(), "lost", "hall")).rejects.toThrow("no connection");
    const callWS = () => Promise.reject(new Error("unauthorized"));
    await expect(storeRoom({ ...home(), callWS }, "lost", "hall")).rejects.toThrow("unauthorized");
  });
});
