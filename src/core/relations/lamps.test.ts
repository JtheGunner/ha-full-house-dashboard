import { describe, expect, it } from "vitest";
import { findLamps } from "./lamps";
import type { Change, Kind, Recording, Relation } from "./types";

const MINUTE = 60_000;
const SPACING = 10 * MINUTE;

/** How much brighter a light sensor gets at a switching; 0 when it does not notice. */
type Brightening = (turn: number) => number;

interface Invented {
  turns?: number;
  /** For each lamp, in turn, what the light sensors `m1`, `m2`, ... see of it. */
  lamps: Brightening[][];
  /** For each light sensor the minutes after a switching in which its device notices somebody. */
  motion?: number[];
  areas?: string[];
}

const always =
  (step: number): Brightening =>
  () =>
    step;
/** Sees only some of the switchings, on and off alike. */
const sometimes =
  (step: number, every: number): Brightening =>
  (turn) =>
    Math.floor((turn - 1) / 2) % every === 0 ? step : 0;

/** Lamps `l1`, `l2`, ... that go on and off one after the other, every ten minutes. */
function recordingOf({ turns = 40, lamps, motion = [], areas = [] }: Invented): Recording {
  const meters = lamps[0]!.length;
  const history: Record<string, Change[]> = {};
  const entities: Recording["entities"] = [];
  const add = (id: string, kind: Kind, device: string, area: string | null, value: number) => {
    entities.push({ id, kind, device, area });
    history[id] = [[0, value]];
  };
  lamps.forEach((_, lamp) => add(`l${lamp + 1}`, "light", `l${lamp + 1}`, null, 0));
  for (let meter = 1; meter <= meters; meter += 1) {
    add(`m${meter}`, "illuminance", `d${meter}`, areas[meter - 1] ?? null, 10);
    add(`s${meter}`, "motion", `d${meter}`, areas[meter - 1] ?? null, 0);
  }
  let at = 0;
  lamps.forEach((seenBy, lamp) => {
    for (let turn = 1; turn <= turns; turn += 1) {
      at += SPACING;
      const isOn = turn % 2;
      history[`l${lamp + 1}`]!.push([at, isOn]);
      seenBy.forEach((brightening, meter) => {
        const step = brightening(turn);
        if (step) history[`m${meter + 1}`]!.push([at + 2_000, isOn ? 10 + step : 10]);
        const start = motion[meter];
        if (start !== undefined)
          history[`s${meter + 1}`]!.push([at + start * MINUTE, 1], [at + (start + 1) * MINUTE, 0]);
      });
    }
  });
  return { start: 0, end: at + SPACING, entities, history };
}

function lampsOf(recording: Recording): Relation[] {
  const steps = findLamps(recording);
  for (;;) {
    const step = steps.next();
    if (step.done) return step.value;
  }
}

const shownIn = (recording: Recording): string[] =>
  lampsOf(recording)
    .filter(({ shown }) => shown)
    .map(({ a, b }) => `${a} ${b}`);

describe("the room of a lamp", () => {
  it("is that of the light sensor that sees it go on and off", () => {
    expect(lampsOf(recordingOf({ lamps: [[always(50), always(0)]] }))).toEqual([
      { relation: "same_room", a: "l1", b: "m1", confidence: 1, shown: true },
    ]);
  });

  it("does not take a lost connection for a switching", () => {
    const recording = recordingOf({ lamps: [[always(50), always(0)]] });
    const expected = lampsOf(recording);
    recording.history["l1"] = recording.history["l1"]!.flatMap(([at, value]): Change[] => [
      [at, value],
      [at + 3 * MINUTE, Number.NaN],
      [at + 4 * MINUTE, value],
    ]);
    expect(lampsOf(recording)).toEqual(expected);
  });

  it("needs few switchings when each is seen, but not fewer than five", () => {
    expect(shownIn(recordingOf({ turns: 5, lamps: [[always(50)]] }))).toEqual(["l1 m1"]);
    expect(shownIn(recordingOf({ turns: 4, lamps: [[always(50)]] }))).toEqual([]);
  });

  it("is found when daylight hides most switchings, if there are many", () => {
    const lamps = [[sometimes(20, 5)]];
    expect(shownIn(recordingOf({ turns: 80, lamps }))).toEqual(["l1 m1"]);
    expect(shownIn(recordingOf({ turns: 30, lamps }))).toEqual([]);
  });

  it("is not told by a sensor that jumps up and down whatever the lamp does", () => {
    const recording = recordingOf({ lamps: [[always(15)]] });
    // Back to the same level between the switchings, so that each is a jump of its own.
    recording.history["m1"] = recording.history["m1"]!.flatMap(([at], index): Change[] => [
      [at, index % 4 < 2 ? 40 : 10],
      [at + MINUTE, 25],
    ]);
    expect(shownIn(recording)).toEqual([]);
  });

  it("stays open between two sensors that see it equally well", () => {
    expect(shownIn(recordingOf({ lamps: [[always(50), always(40)]] }))).toEqual([]);
  });

  it("is clear if these two notice the same motion or are in the same area", () => {
    const lamps = [[always(50), always(40)]];
    expect(shownIn(recordingOf({ lamps, motion: [1, 1] }))).toEqual(["l1 m1"]);
    expect(shownIn(recordingOf({ lamps, motion: [1, 5] }))).toEqual([]);
    expect(shownIn(recordingOf({ lamps, areas: ["a1", "a1"] }))).toEqual(["l1 m1"]);
    expect(shownIn(recordingOf({ lamps, motion: [1, 1], areas: ["a1", "a2"] }))).toEqual([]);
  });

  it("stays open if motion only lasts long at both", () => {
    const recording = recordingOf({ lamps: [[always(50), always(40)]], motion: [1, 5] });
    for (const id of ["s1", "s2"])
      recording.history[id] = recording.history[id]!.map(([at, value]) => [
        value ? at : at + (at > 0 ? 7 * MINUTE : 0),
        value,
      ]);
    expect(shownIn(recording)).toEqual([]);
  });

  it("stays open if the sensor sees a lamp of another room just as bright", () => {
    const other = [sometimes(7, 2), always(30)];
    expect(shownIn(recordingOf({ lamps: [other, [always(8), always(0)]] }))).toEqual(["l1 m2"]);
    expect(shownIn(recordingOf({ lamps: [other, [always(20), always(0)]] }))).toEqual([
      "l1 m2",
      "l2 m1",
    ]);
  });

  it("stays open if it is faint beside another lamp there and seldom seen", () => {
    expect(shownIn(recordingOf({ lamps: [[always(30)], [sometimes(7, 3)]] }))).toEqual(["l1 m1"]);
    expect(shownIn(recordingOf({ lamps: [[always(30)], [always(7)]] }))).toEqual([
      "l1 m1",
      "l2 m1",
    ]);
  });
});
