/** What the light tells about which light sensors share a room. */
import { correlation, cosine } from "./matrix";
import type { Change } from "./types";

const DAY = 86_400_000;
/** The course of the light is looked at in steps of five minutes. */
const GRID = 300_000;
const PER_DAY = DAY / GRID;
/** Many battery sensors report every ten minutes, so a change may be that much older. */
const REPORTED_WITHIN = 620_000;
/** A lamp or a blind, in lux. */
const MIN_JUMP = 4;
const MIN_JUMPS = 8;
const MIN_REPORTS = 50;
const MIN_KNOWN = 50;

interface Jump {
  from: number;
  to: number;
  by: number;
}

export interface Brightness {
  levels: readonly Change[];
  /** What each moment did differently from the same time on the other days. */
  unusual: Float64Array;
  jumps: Jump[];
}

/** The value at a time; `NaN` before the first one. */
export function valueAt(changes: readonly Change[], time: number): number {
  let low = 0;
  let high = changes.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (changes[middle]![0] <= time) low = middle + 1;
    else high = middle;
  }
  return changes[low - 1]?.[1] ?? Number.NaN;
}

/** All times count from the start of the recording. Nothing while there are few reports. */
export function brightnessOf(levels: readonly Change[], end: number): Brightness | undefined {
  if (levels.length < MIN_REPORTS) return undefined;
  const days = Math.floor(end / DAY);
  const course = new Float64Array(days * PER_DAY);
  let report = -1;
  for (let step = 0; step < course.length; step += 1) {
    const time = (step + 1) * GRID - 1;
    while (report + 1 < levels.length && levels[report + 1]![0] <= time) report += 1;
    // People and sensors tell light apart by its ratio, not by its difference.
    course[step] = Math.log1p(Math.max(0, levels[report]?.[1] ?? Number.NaN));
  }
  const unusual = new Float64Array(course.length);
  for (let time = 0; time < PER_DAY; time += 1) {
    let all = 0;
    let known = 0;
    for (let step = time; step < course.length; step += PER_DAY) {
      if (Number.isNaN(course[step]!)) continue;
      all += course[step]!;
      known += 1;
    }
    for (let step = time; step < course.length; step += PER_DAY)
      unusual[step] = course[step]! - all / known;
  }
  const jumps = levels.slice(1).flatMap(([to, value], index): Jump[] => {
    const [before, previous] = levels[index]!;
    const by = value - previous;
    return Math.abs(by) >= MIN_JUMP
      ? [{ from: Math.max(before, to - REPORTED_WITHIN), to, by }]
      : [];
  });
  return { levels, unusual, jumps };
}

/** How well the light of one answers the jumps of the other, in direction and size. */
function answers({ jumps }: Brightness, { levels }: Brightness): number {
  const steps: number[] = [];
  const answered: number[] = [];
  for (const { from, to, by } of jumps) {
    const change = valueAt(levels, to + REPORTED_WITHIN) - valueAt(levels, from);
    if (Number.isNaN(change)) continue;
    steps.push(by);
    answered.push(change);
  }
  return steps.length < MIN_JUMPS ? Number.NaN : cosine(steps, answered);
}

/** Whether both have brighter and darker moments than usual at the same times. */
export const isUnusualWith = (a: Brightness, b: Brightness): number =>
  correlation(a.unusual, b.unusual, MIN_KNOWN);

/** The better of both directions; `NaN` if one of them jumps too rarely. */
export const jumpsWith = (a: Brightness, b: Brightness): number =>
  Math.max(answers(a, b), answers(b, a));
