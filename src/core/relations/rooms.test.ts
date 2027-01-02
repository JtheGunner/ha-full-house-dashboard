import { describe, expect, it } from "vitest";
import { findRelations } from "./find";
import { isSureOfRoom, likelihoodOfArea, likelihoodOfRoom } from "./room-model";
import type { Change, Recorded, Recording } from "./types";

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const DAYS = 7;
const ROOMS = 5;
/** How long somebody is seen in a room before they go on. */
const SEEN = 20_000;
/** How long a lamp burns. */
const LIT = 12 * MINUTE;
const VISITS = 300 * DAYS;

/** The same choices each time, and none that repeats day by day. */
function* choices(): Generator<number, never> {
  for (let seed = 7; ; seed = (seed * 48_271) % 2_147_483_647) yield seed / 2_147_483_647;
}

/** Walks of ten rooms, then a rest. */
const timeOf = (visit: number): number =>
  Math.floor(visit / 10) * ((DAYS * DAY * 10) / VISITS) + (visit % 10) * 30_000 + MINUTE;

interface Home {
  hasLight?: boolean;
  hasDoors?: boolean;
  /** Both sensors of every room, `m<room>a` and `m<room>b`, are on from then on. */
  hangsFrom?: number;
}

/** Somebody walks from room to room, where two sensors see them and the lamp lights up both. */
function homeWith({ hasLight = true, hasDoors = true, hangsFrom }: Home): Recording {
  const chance = choices();
  const history: Record<string, Change[]> = {};
  const entities: Recorded[] = [];
  const add = (id: string, kind: Recorded["kind"], device: string, value: number): void => {
    entities.push({ id, kind, device, area: null });
    history[id] = [[0, value]];
  };
  for (let room = 0; room < ROOMS; room += 1) {
    if (hasDoors) add(`c${room}`, "contact", `c${room}`, 1);
    for (const corner of ["a", "b"]) {
      add(`m${room}${corner}`, "motion", `d${room}${corner}`, 0);
      if (hasLight) add(`l${room}${corner}`, "illuminance", `d${room}${corner}`, 10);
    }
  }
  let room = 0;
  for (let visit = 0; visit < VISITS; visit += 1) {
    // The rooms lie in a ring, each with a door to the next one.
    const step = chance.next().value < 0.5 ? 1 : ROOMS - 1;
    const door = step === 1 ? room : (room + step) % ROOMS;
    room = (room + step) % ROOMS;
    const at = timeOf(visit) + chance.next().value * 5_000;
    if (hasDoors) history[`c${door}`]!.push([at - 10_000, visit % 2]);
    const isLit = chance.next().value < 0.6;
    // Which sensor sees them first depends on where they come from.
    const corners = chance.next().value < 0.5 ? ["a", "b"] : ["b", "a"];
    for (const [index, corner] of corners.entries()) {
      const from = at + index * 2_000;
      history[`m${room}${corner}`]!.push([from, 1], [from + SEEN, 0]);
      const levels = history[`l${room}${corner}`];
      if (isLit && levels && from > levels.at(-1)![0])
        levels.push([from + 1_000, 60], [from + 1_000 + LIT, 10]);
    }
  }
  if (hangsFrom !== undefined)
    for (const [id, changes] of Object.entries(history))
      history[id] = [...changes.filter(([at]) => at < hangsFrom), [hangsFrom, 1]];
  return { start: 0, end: DAYS * DAY, entities, history };
}

const roomsIn = (recording: Recording) =>
  findRelations(recording).filter(({ relation }) => relation === "same_room");
const roomOf = (id: string): string => id.slice(0, 2);

describe("motion sensors of one room", () => {
  it("are found from the way people walk and from the light", () => {
    const shown = roomsIn(homeWith({})).filter((found) => found.shown);
    expect(shown).toHaveLength(2 * ROOMS);
    for (const { a, b } of shown) expect(roomOf(a)).toBe(roomOf(b));
  });

  it("are less certain without light, but still the best guess", () => {
    const found = roomsIn(homeWith({ hasLight: false }));
    for (const { a, b } of found) expect(roomOf(a)).toBe(roomOf(b));
    const withLight = roomsIn(homeWith({}));
    for (const [index, { confidence }] of found.entries())
      expect(confidence).toBeLessThan(withLight[index]!.confidence);
  });

  it("do not depend on where the recording starts", () => {
    const recording = homeWith({});
    const by = Date.parse("2026-01-05T00:00:00Z");
    const moved: Recording = {
      ...recording,
      start: by,
      end: recording.end + by,
      history: Object.fromEntries(
        Object.entries(recording.history).map(([id, changes]) => [
          id,
          changes.map(([at, value]): Change => [at + by, value]),
        ]),
      ),
    };
    expect(roomsIn(moved)).toEqual(roomsIn(recording));
  });

  it("are not those that hang since the same moment", () => {
    const hanging = homeWith({ hasLight: false, hangsFrom: DAY / 24 });
    expect(roomsIn(hanging)).toEqual([]);
  });

  it("counts a device with several values once", () => {
    const recording = homeWith({});
    const moving = recording.history.m0a!.map(([at, value], index): Change =>
      value ? [at, 1] : [at - (index % 2 ? 0 : SEEN / 2), 0],
    );
    const found = roomsIn({
      ...recording,
      entities: [{ id: "raw", kind: "motion", device: "d0a", area: null }, ...recording.entities],
      history: { ...recording.history, raw: moving },
    });
    expect(found.some(({ a, b }) => a === "raw" || b === "raw")).toBe(false);
    expect(found).toEqual(roomsIn(recording));
  });
});

describe("a motion sensor without a room in a home whose rooms are known", () => {
  /** All sensors have their area but those, each of which says so. */
  const placedBut = (...missing: string[]): Recording => {
    const recording = homeWith({});
    const entities = recording.entities.map((entity) => ({
      ...entity,
      area: missing.includes(entity.id) ? null : entity.id.slice(1, 2),
    }));
    return { ...recording, entities };
  };

  it("is placed in the room that it fits to as a whole", () => {
    const found = roomsIn(placedBut("m2a")).find(({ a }) => a === "m2a");
    expect(found).toMatchObject({ b: "m2b", shown: true, isSure: true });
  });

  it("stays open when no sensor is in its room", () => {
    const recording = placedBut("m2a");
    const alone = recording.entities.filter(({ id }) => id !== "m2b");
    const found = roomsIn({ ...recording, entities: alone }).find(({ a }) => a === "m2a");
    expect(found?.shown).toBe(false);
    // One sensor in each of three rooms, so that the user can be asked which of them it is.
    expect(new Set(found!.candidates!.map(roomOf)).size).toBe(3);
    expect(found!.candidates![0]).toBe(found!.b);
  });

  it("leaves nothing to ask where it is clear, nor of sensors that have a room", () => {
    for (const found of roomsIn(placedBut("m2a"))) expect(found).not.toHaveProperty("candidates");
  });

  it("is not asked about while few rooms are known, because the right one may be missing", () => {
    const recording = placedBut("m0a", "m0b", "m1a", "m1b", "m2a");
    const alone = recording.entities.filter(({ id }) => id !== "m2b");
    for (const found of roomsIn({ ...recording, entities: alone }))
      expect(found).not.toHaveProperty("candidates");
  });

  it("is not placed by the weaker answer of a sensor that has a room", () => {
    const shown = roomsIn(placedBut("m2a")).filter((found) => found.shown);
    expect(shown.filter(({ a, b }) => [a, b].includes("m2a")).map(({ a }) => a)).toEqual(["m2a"]);
  });

  it("is compared with single sensors while few rooms are known", () => {
    const most = ["m0a", "m0b", "m1a", "m1b", "m2a", "m2b"];
    const found = roomsIn(placedBut(...most)).find(({ a }) => a === "m2a");
    const unplaced = roomsIn(homeWith({})).find(({ a }) => a === "m2a");
    expect(found).toEqual(unplaced);
    // So it is only asked about.
    expect(found).toMatchObject({ shown: true });
    expect(found).not.toHaveProperty("isSure");
  });
});

describe("the likelihood of an area", () => {
  it("grows with each sensor that fits and with the lead over the next area", () => {
    const likelihood = likelihoodOfArea([1, 1], [-2]);
    expect(likelihoodOfArea([1, 1, 1], [-2])).toBeGreaterThan(likelihood);
    expect(likelihoodOfArea([1, 1], [0.5])).toBeLessThan(likelihood);
    expect(likelihoodOfArea([1, -3], [-2])).toBeLessThan(likelihood);
  });
});

describe("the likelihood of a shared room", () => {
  const most = {
    sameEnd: 1,
    sameNeighbours: 1,
    together: 1,
    noDoor: 0,
    unusualLight: 1,
    lightJumps: 1,
  };

  it("is high only when all speaks for it", () => {
    expect(isSureOfRoom(likelihoodOfRoom(most))).toBe(true);
    for (const name of ["sameEnd", "sameNeighbours", "unusualLight", "lightJumps"] as const) {
      const less = likelihoodOfRoom({ ...most, [name]: -1 });
      expect(less).toBeLessThan(likelihoodOfRoom(most));
    }
  });

  it("is not high from motion alone when everything else is unknown", () => {
    const { sameEnd, together } = most;
    const unknown = { sameNeighbours: NaN, noDoor: NaN, unusualLight: NaN, lightJumps: NaN };
    expect(isSureOfRoom(likelihoodOfRoom({ sameEnd, together, ...unknown }))).toBe(false);
  });
});
