import { describe, expect, it, vi } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../test/fixture";
import {
  acceptRoom,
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
  isSure: true,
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

  it("is only asked about for a device with several lights or switches", () => {
    const channel = (id: string, more: object = {}) => ({ id, device: "relay", ...more });
    const rooms = (second: object): unknown[] => {
      const hall = { id: "binary_sensor.hall", device: "hall", area: "hall" };
      const hass = fixtureHass({ hall: "Hall" }, [
        hall,
        channel("switch.one"),
        channel("switch.two", second),
      ]);
      const found = assumedRooms(hass, [together("switch.one", hall.id)]);
      return [found.map(({ isQuestion }) => isQuestion), areasAmong(found, { type: "" })];
    };
    expect(rooms({})).toEqual([[true], {}]);
    expect(rooms({ category: "config" })).toEqual([[undefined], { relay: "hall" }]);
    expect(rooms({ id: "light.two" })).toEqual([[true], {}]);
  });

  it("is only asked about for a device with several detectors, but not for one that tells both", () => {
    const detector = (id: string, device_class: string): FixtureEntity => ({
      id: `binary_sensor.${id}`,
      device: "panel",
      attributes: { device_class },
    });
    const areasWith = (second: string, first = "motion"): object => {
      const hass = home(detector("one", first), detector("two", second));
      const relation = together("binary_sensor.one", "binary_sensor.hall");
      return areasAmong(assumedRooms(hass, [relation]), CONFIG);
    };
    expect(areasWith("motion")).toEqual({});
    expect(areasWith("presence", "presence")).toEqual({});
    expect(areasWith("presence", "occupancy")).toEqual({});
    expect(areasWith("occupancy")).toEqual({ panel: "hall" });
    expect(areasWith("door")).toEqual({ panel: "hall" });
  });

  it.each([
    ["contacts of an alarm panel", "binary_sensor", ["door", "window"]],
    ["light sensors", "sensor", ["illuminance", "illuminance"]],
    ["power meters", "sensor", ["power", "power"]],
  ])("is only asked about for a device with several %s", (_, domain, classes) => {
    const part = (device_class: string, index: number): FixtureEntity => ({
      id: `${domain}.part_${index}`,
      device: "panel",
      attributes: { device_class },
    });
    const motion = { ...entity("binary_sensor.seen", "panel") };
    const areasWith = (parts: string[]): object => {
      const relation = together(motion.id, "binary_sensor.hall");
      const hass = home(motion, ...parts.map(part));
      return areasAmong(assumedRooms(hass, [relation]), CONFIG);
    };
    expect(areasWith(classes)).toEqual({});
    expect(areasWith(classes.slice(1))).toEqual({ panel: "hall" });
  });

  it("is only asked about beside a device with several parts, unless that part has an area", () => {
    const channels = [entity("light.one", "relay", "hall"), entity("light.two", "relay", "hall")];
    const besideRelay = together("light.lost", "light.one");
    const hass = home(...channels);
    const areas = (relations: Relation[]): object =>
      areasAmong(assumedRooms(hass, relations), CONFIG);
    expect(assumedRooms(hass, [besideRelay])).toMatchObject([{ areaId: "hall", isQuestion: true }]);
    expect(areas([besideRelay])).toEqual({});
    expect(areas([besideRelay, IN_HALL])).toEqual({ lost: "hall" });
    hass.entities["light.one"]!.area_id = "hall";
    expect(areas([besideRelay])).toEqual({ lost: "hall" });
  });

  it("is only asked about when it is not sure enough, until something surer says the same", () => {
    const unsure = { ...IN_HALL };
    delete unsure.isSure;
    const found = assumedRooms(home(), [unsure]);
    expect(found).toMatchObject([{ areaId: "hall", isQuestion: true }]);
    expect(areasAmong(found, CONFIG)).toEqual({});
    for (const both of [
      [unsure, IN_HALL],
      [IN_HALL, unsure],
    ])
      expect(areasAmong(assumedRooms(home(), both), CONFIG)).toEqual({ lost: "hall" });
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

  it("is neither told by something hidden nor assumed for it", () => {
    expect(assumedRooms(home(), [IN_HALL], ["binary_sensor.hall"])).toEqual([]);
    expect(assumedRooms(home(), [IN_HALL], [{ entity: "light.lost" }])).toEqual([]);
    const hidden = { ...CONFIG, hide: ["binary_sensor.hall"] };
    expect(buildHome(home(), hidden, [IN_HALL]).assumedAreas).toBeUndefined();
  });

  it.each([["light.lost"], ["binary_sensor.hall"]])(
    "is not assumed once %s is hidden in Home Assistant, also before a new calculation",
    (id) => {
      const hass = home();
      hass.entities[id]!.hidden = true;
      expect(assumedRooms(hass, [IN_HALL])).toEqual([]);
    },
  );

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

  it.each([["lost"], ["hall-sensor"]])(
    "assumes nothing once %s belongs to a person, also before a new calculation",
    (device) => {
      const config = { ...CONFIG, topics: { owners: { [device]: "person.anna" } } };
      expect(buildHome(home(), config, [IN_HALL]).assumedAreas).toBeUndefined();
    },
  );

  it("is as before where nothing is assumed or the user has refused", () => {
    const before = buildHome(home(), CONFIG);
    expect(before.assumedAreas).toBeUndefined();
    expect(buildHome(home(), refuseRoom(CONFIG, "lost"), [IN_HALL])).toEqual(before);
  });
});

describe("a pair of lights with assumed rooms", () => {
  const paired = { ...CONFIG, light_pairs: { "light.switch": "light.lost" } };
  const hass = (area?: string) => home(entity("light.switch", "switch", area));
  const lightsOf = (built: ReturnType<typeof buildHome>) =>
    built.rooms.filter(({ lights }) => lights.length > 0).map(({ id, lights }) => [id, lights]);

  it("is one light in the room that is assumed for one of its parts", () => {
    const built = buildHome(hass(), paired, [IN_HALL]);
    expect(built.lightPairs).toEqual(paired.light_pairs);
    expect(lightsOf(built)).toEqual([["hall", ["light.switch"]]]);
    expect(areaIdOf(hass(), "light.switch", built.assumedAreas)).toBe("hall");
  });

  it("takes the room that one part really has before an assumed one", () => {
    const built = buildHome(hass("bath"), paired, [IN_HALL]);
    expect(lightsOf(built)).toEqual([["bath", ["light.switch"]]]);
    expect(areaIdOf(hass("bath"), "light.lost", built.assumedAreas)).toBe("bath");
  });

  it("is where the switch is assumed when each part seems to be elsewhere", () => {
    const both = [IN_HALL, together("light.switch", "binary_sensor.bath")];
    expect(lightsOf(buildHome(hass(), paired, both))).toEqual([["bath", ["light.switch"]]]);
  });

  it("stays without a room while neither part has one", () => {
    const built = buildHome(hass(), paired);
    expect(built.lightPairs).toEqual(paired.light_pairs);
    expect(built.assumedAreas).toBeUndefined();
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

  it("is replaced by the room that is accepted", () => {
    const accepted = acceptRoom(refuseRoom(CONFIG, "lost"), "lost", "hall");
    expect(accepted.assumed_rooms).toEqual({ lost: "hall" });
    expect(isRefused(accepted, "lost")).toBe(false);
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
    await expect(storeRoom(home(), "lost", "hall")).rejects.toThrow(
      "Home Assistant cannot be reached.",
    );
    // Home Assistant refuses with this, which is no `Error`.
    const callWS = () => Promise.reject({ code: "unauthorized", message: "Unauthorized" });
    await expect(storeRoom({ ...home(), callWS }, "lost", "hall")).rejects.toThrow("Unauthorized");
  });

  it("fails loudly when Home Assistant does not answer", async () => {
    vi.useFakeTimers();
    const callWS = <T>(): Promise<T> => new Promise<T>(() => undefined);
    const failed = expect(storeRoom({ ...home(), callWS }, "lost", "hall")).rejects.toThrow(
      "Home Assistant does not answer.",
    );
    await vi.advanceTimersByTimeAsync(15_000);
    await failed;
    vi.useRealTimers();
  });
});
