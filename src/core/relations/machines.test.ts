import { describe, expect, it } from "vitest";
import { findMachines } from "./machines";
import type { Change, Relation } from "./types";

const MINUTE = 60_000;
const DAYS = 7;
const MINUTES = DAYS * 24 * 60;

/** Minutes and the watts during them. */
type Phase = readonly [minutes: number, watts: number];

const DISHES: Phase[] = [
  [10, 70],
  [20, 2000],
  [40, 70],
  [20, 2000],
  [20, 20],
];
const LAUNDRY: Phase[] = [
  [10, 60],
  [25, 1900],
  [70, 80],
  [10, 300],
];
const ROAST: Phase[] = [
  [15, 2400],
  ...Array.from({ length: 6 }, (): Phase[] => [
    [10, 40],
    [5, 2400],
  ]).flat(),
];
const TUMBLING: Phase[] = [
  [80, 2200],
  [10, 200],
];

/** What is drawn in each minute if the phases begin at these minutes. */
function powerOf(phases: readonly Phase[], beginnings: readonly number[]): number[] {
  const watts = new Array<number>(MINUTES).fill(1);
  const program = phases.flatMap(([minutes, value]) => new Array<number>(minutes).fill(value));
  for (const beginning of beginnings) {
    for (const [minute, value] of program.entries()) {
      if (beginning + minute < MINUTES) watts[beginning + minute] = value;
    }
  }
  return watts;
}

/** Three times within the week, at different times of the day. */
const SOMETIMES = [1_000, 4_100, 7_300];

/** Beginnings from the first to the last minute, with these pauses in turn. */
function again(pauses: readonly number[]): number[] {
  const beginnings: number[] = [];
  for (let at = 30; at < MINUTES; at += pauses[beginnings.length % pauses.length]!) {
    beginnings.push(at);
  }
  return beginnings;
}

const COMPRESSOR = powerOf([[20, 70]], again([61, 66, 58, 70]));

/** As a plug reports it: every so many minutes, and only if the value is another one. */
function reported(watts: readonly number[], every = 1): Change[] {
  const changes: Change[] = [];
  for (let minute = 0; minute < watts.length; minute += every) {
    const value = watts[minute]!;
    if (value !== changes.at(-1)?.[1]) changes.push([minute * MINUTE, value]);
  }
  return changes;
}

function machinesOf(changes: Change[], kind: "power" | "illuminance" = "power"): Relation[] {
  const steps = findMachines({
    start: 0,
    end: MINUTES * MINUTE,
    entities: [{ id: "e1", kind, device: "d1", area: null }],
    history: { e1: changes },
  });
  for (;;) {
    const step = steps.next();
    if (step.done) return step.value;
  }
}

const shownOf = (changes: Change[]): string[] =>
  machinesOf(changes)
    .filter(({ shown }) => shown)
    .map(({ b }) => b);

describe("the machine behind a plug", () => {
  it.each([
    ["cooling", COMPRESSOR],
    ["dishwasher", powerOf(DISHES, SOMETIMES)],
    ["washing_machine", powerOf(LAUNDRY, SOMETIMES)],
  ])("is known as %s, however often the plug reports", (machine, watts) => {
    expect(shownOf(reported(watts))).toEqual([machine]);
    expect(shownOf(reported(watts, 5))).toEqual([machine]);
    expect(shownOf(reported(watts.map((value) => value * 0.8)))).toEqual([machine]);
  });

  it.each([
    ["a kettle", powerOf([[3, 2000]], again([300, 500]))],
    ["an oven", powerOf(ROAST, SOMETIMES)],
    ["a dryer", powerOf(TUMBLING, SOMETIMES)],
    ["a television", powerOf([[150, 120]], again([1_440, 1_300]))],
    ["a pump on a timer", powerOf([[20, 70]], again([60]))],
    ["a dehumidifier", powerOf([[20, 280]], again([61, 66, 58, 70]))],
    ["a lamp that stays on", powerOf([[MINUTES, 40]], [0])],
    ["a plug without anything", powerOf([], [])],
  ])("stays open for %s", (_, watts) => {
    expect(shownOf(reported(watts))).toEqual([]);
  });

  it("stays open after a single program", () => {
    expect(shownOf(reported(powerOf(LAUNDRY, [1_000])))).toEqual([]);
  });

  it("stays open if dishes and laundry are both washed there", () => {
    const dishes = powerOf(DISHES, SOMETIMES);
    const laundry = powerOf(LAUNDRY, [2_500, 5_500, 8_500]);
    expect(shownOf(reported(dishes.map((value, at) => Math.max(value, laundry[at]!))))).toEqual([]);
  });

  it("does not count a program during which the connection was lost", () => {
    const changes = reported(powerOf(LAUNDRY, [1_000, 4_100]));
    const lost: Change[] = [
      [4_150 * MINUTE, Number.NaN],
      [4_170 * MINUTE, 80],
    ];
    const withGap = [...changes, ...lost].sort(([a], [b]) => a - b);
    expect(shownOf(changes)).toEqual(["washing_machine"]);
    expect(shownOf(withGap)).toEqual([]);
  });

  it("is only looked for where power is measured", () => {
    expect(machinesOf(reported(COMPRESSOR), "illuminance")).toEqual([]);
    expect(machinesOf([])).toEqual([]);
  });
});
