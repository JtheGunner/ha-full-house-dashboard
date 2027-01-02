/** What the way people take through a home tells about which motion sensors share a room. */
import { correlation, cosine, type Matrix, square, sum } from "./matrix";
import type { Steps } from "./types";

/** When a sensor began to see somebody, ascending. */
export type Times = readonly number[];

export interface Walking {
  /** Whether a walk from sensor to sensor ends in the same place from both. */
  sameEnd: Matrix;
  /** Whether both are as near to all other sensors. */
  sameNeighbours: Matrix;
  /** How often both go on together while few others do. */
  together: Matrix;
  /** How rarely a door moves between one and the other, or `NaN` where no doors are known. */
  noDoor: Matrix;
}

/** After so long without motion a new walk begins. */
const PAUSE = 60_000;
/** Going on within this time around each other counts as together. */
const AROUND = 7_500;
const SLOT = 2_500;
/** A door belongs to a step from sensor to sensor when it moves around it. */
const DOOR_AROUND = 2_000;
const MAX_STEP = 30_000;
const MIN_DOORS = 10;
/** So many steps are assumed beforehand, so that one or two do not decide. */
const ASSUMED = 5;
/** Rounds and sharpening of the clustering of a walk (Markov clustering). */
const ROUNDS = 3;
const SHARPENING = 1.6;
/** Two values always go up and down together. */
const MIN_THIRDS = 3;

interface Seen {
  at: number;
  sensor: number;
}

const inOrder = (times: readonly Times[]): Seen[] =>
  times
    .flatMap((ofOne, sensor) => ofOne.map((at): Seen => ({ at, sensor })))
    .sort((a, b) => a.at - b.at || a.sensor - b.sensor);

/** How many of the steps of two sensors lead from one to the other, either way. */
function stepsBetween(seen: readonly Seen[], size: number): Matrix {
  const steps = square(size, () => 0);
  let last: Seen | undefined;
  for (const now of seen) {
    if (last && last.sensor !== now.sensor && now.at - last.at <= PAUSE)
      steps[last.sensor]![now.sensor]! += 1;
    last = now;
  }
  const both = square(size, (a, b) => (a === b ? 0 : steps[a]![b]! + steps[b]![a]!));
  const all = both.map(sum);
  return square(size, (a, b) => both[a]![b]! / (Math.sqrt(all[a]! * all[b]!) || 1));
}

const normalised = (rows: Matrix): Matrix =>
  rows.map((row) => {
    const all = sum(row) || 1;
    return row.map((value) => value / all);
  });

function* endsOfWalks(steps: Matrix): Steps<Matrix> {
  const size = steps.length;
  let walk = normalised(steps.map((row, a) => row.map((v, b) => (a === b ? Math.max(...row) : v))));
  for (let round = 0; round < ROUNDS; round += 1) {
    const further: Matrix = [];
    for (const row of walk) {
      const next = new Array<number>(size).fill(0);
      row.forEach((share, by) => {
        if (share > 0) for (let to = 0; to < size; to += 1) next[to]! += share * walk[by]![to]!;
      });
      further.push(next.map((value) => value ** SHARPENING));
      yield;
    }
    walk = normalised(further);
  }
  return square(size, (a, b) => cosine(walk[a]!, walk[b]!));
}

function* likeThirds(steps: Matrix): Steps<Matrix> {
  const size = steps.length;
  const roots = steps.map((row) => row.map(Math.sqrt));
  const alike = square(size, () => Number.NaN);
  for (let a = 0; a < size; a += 1) {
    for (let b = 0; b < a; b += 1) {
      const isThird = (_: number, index: number) => index !== a && index !== b;
      const value = correlation(roots[a]!.filter(isThird), roots[b]!.filter(isThird), MIN_THIRDS);
      alike[a]![b] = value;
      alike[b]![a] = value;
    }
    yield;
  }
  return alike;
}

/** The fewer sensors go on in a slot, the more it tells about those that do. */
function* goingOnTogether(times: readonly Times[], end: number): Steps<Matrix> {
  const inSlot = new Map<number, number[]>();
  const counts: number[] = [];
  for (const [sensor, ofOne] of times.entries()) {
    let last = -1;
    let count = 0;
    for (const at of ofOne) {
      const first = Math.floor(Math.max(at - AROUND, 0) / SLOT);
      const until = Math.floor((Math.min(at + AROUND, end) - 1) / SLOT);
      for (let slot = Math.max(first, last + 1); slot <= until; slot += 1) {
        const sensors = inSlot.get(slot);
        if (sensors) sensors.push(sensor);
        else inSlot.set(slot, [sensor]);
        count += 1;
        last = slot;
      }
    }
    counts.push(count);
    yield;
  }
  const shared = square(times.length, () => 0);
  let done = 0;
  for (const sensors of inSlot.values()) {
    const weight = 1 / (sensors.length - 1);
    for (const a of sensors) for (const b of sensors) if (a !== b) shared[a]![b]! += weight;
    done += 1;
    if (done % 2_000 === 0) yield;
  }
  return square(times.length, (a, b) => shared[a]![b]! / (Math.sqrt(counts[a]! * counts[b]!) || 1));
}

function withoutDoors(seen: readonly Seen[], doors: Times, size: number): Matrix {
  if (doors.length <= MIN_DOORS) return square(size, () => Number.NaN);
  const steps = square(size, () => 0);
  const withDoor = square(size, () => 0);
  let next = 0;
  for (const [index, { at, sensor }] of seen.entries()) {
    const to = seen[index + 1];
    while (next < doors.length && doors[next]! < at - DOOR_AROUND) next += 1;
    if (!to || to.sensor === sensor || to.at - at > MAX_STEP) continue;
    steps[sensor]![to.sensor]! += 1;
    if ((doors[next] ?? Infinity) < to.at + DOOR_AROUND) withDoor[sensor]![to.sensor]! += 1;
  }
  const usual = sum(withDoor.map(sum)) / (sum(steps.map(sum)) || 1);
  return square(size, (a, b) => {
    const moved = withDoor[a]![b]! + withDoor[b]![a]!;
    return -(moved + ASSUMED * usual) / (steps[a]![b]! + steps[b]![a]! + ASSUMED);
  });
}

/** All times count from the start of the recording. */
export function* walkingOf(times: readonly Times[], doors: Times, end: number): Steps<Walking> {
  const seen = inOrder(times);
  yield;
  const steps = stepsBetween(seen, times.length);
  yield;
  return {
    sameEnd: yield* endsOfWalks(steps),
    sameNeighbours: yield* likeThirds(steps),
    together: yield* goingOnTogether(times, end),
    noDoor: withoutDoors(seen, doors, times.length),
  };
}
