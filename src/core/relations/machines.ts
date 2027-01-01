/**
 * Which kind of machine is behind a smart plug, from the power it draws. Only three are told apart,
 * each by what it has to do physically; everything else stays open. A refrigerator and a freezer
 * are both `cooling`, because their compressors run alike.
 */
import type { Change, Recording, Relation, Steps } from "./types";

type Machine = "cooling" | "dishwasher" | "washing_machine";
/** From one bin up to, but not including, another. */
type Span = readonly [from: number, to: number];

const MINUTE = 60_000;
/** Means over this time are alike for plugs that report every 30 seconds and every few minutes. */
const BIN_MINUTES = 5;
const BIN = BIN_MINUTES * MINUTE;
const BINS_PER_DAY = (24 * 60) / BIN_MINUTES;
const CHANGES_PER_STEP = 1_000;

/**
 * What the compressor of a refrigerator draws while it runs, in watts; that of a dehumidifier draws
 * more. At rest it draws next to nothing.
 */
const COMPRESSOR_WATTS = [25, 160] as const;
const MAX_REST_SHARE = 0.15;
/** How long it is from one start of a compressor to the next, in minutes. */
const COMPRESSOR_CYCLE = [30, 180] as const;
const MAX_RUNNING_SHARE = 0.65;
/** In bins. What heats a little water again and again is done sooner. */
const MIN_COMPRESSOR_RUN = 2;
const MIN_CYCLES = 40;
/** The share of the time in which the cycles are about as long as usual, day and night. */
const MIN_STEADY = 0.85;
/** More starts at the same time of the next day come from a timer. */
const MAX_BY_THE_CLOCK = 0.75;

/** In watts: a program is running, and water is being heated. */
const RUNNING = 15;
const HEATING = 500;
/** What runs for longer than this share of the time is no machine that somebody fills. */
const MAX_BUSY = 0.4;
/** Soaking may pause a program for as long. In bins, as all that follow. */
const MAX_PAUSE = 4;
const PROGRAM_LENGTH = [12, 54] as const;
/** A shorter burst is no heating of water. */
const MIN_HEATING = 2;
/** A dishwasher heats for washing and again for rinsing; its pump runs evenly in between. */
const MIN_DISHWASHER_HEATER = 1_200;
const MIN_PUMPING = 3;
const MAX_PUMP_WATTS = 150;
const MAX_PUMP_SPREAD = 1.8;
/** A washing machine heats once at the beginning, turns the drum for long and spins at the end. */
const MAX_HEATING = 18;
const MIN_TURNING = 8;
const MAX_TURNING_WATTS = 200;
/** An oven keeps heating in bursts; a drum only now and then draws much more than usual. */
const BURST_RISE = 3;
const MAX_BURSTS = 0.15;
const SPINNING_BINS = 4;
const MIN_SPINNING_WATTS = 130;
const MIN_SPINNING_RISE = 1.8;
const MIN_PROGRAMS = 2;
/** The share of all programs with heating that must look like the machine. */
const MIN_AGREEING = 0.5;

const isWithin = (value: number, [low, high]: readonly [number, number]): boolean =>
  value >= low && value <= high;

/** The value below which the share of the values lies. */
function quantile(values: readonly number[], share: number): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(share * sorted.length))] ?? Number.NaN;
}

/** The mean power of each bin; `NaN` where less than half of it is known. */
function* meansOf(changes: readonly Change[], start: number, end: number): Steps<number[]> {
  const count = Math.max(0, Math.floor((end - start) / BIN));
  const energy = new Float64Array(count);
  const known = new Float64Array(count);
  for (const [index, [at, value]] of changes.entries()) {
    if (index % CHANGES_PER_STEP === CHANGES_PER_STEP - 1) yield;
    if (Number.isNaN(value)) continue;
    const until = Math.min(changes[index + 1]?.[0] ?? end, start + count * BIN);
    for (let from = Math.max(at, start); from < until;) {
      const bin = Math.floor((from - start) / BIN);
      const to = Math.min(until, start + (bin + 1) * BIN);
      energy[bin]! += value * (to - from);
      known[bin]! += to - from;
      from = to;
    }
  }
  yield;
  return Array.from(energy, (sum, bin) =>
    known[bin]! * 2 >= BIN ? sum / known[bin]! : Number.NaN,
  );
}

/** Where the values hold, with pauses of up to `maxPause` bins bridged. */
function spansWhere(
  means: readonly number[],
  holds: (watts: number) => boolean,
  maxPause = 0,
): Span[] {
  const spans: [number, number][] = [];
  for (const [bin, watts] of means.entries()) {
    if (!holds(watts)) continue;
    const last = spans.at(-1);
    if (last && bin - last[1] <= maxPause) last[1] = bin + 1;
    else spans.push([bin, bin + 1]);
  }
  return spans;
}

/** How surely a compressor runs there: the share of the time with steady cycles, or 0. */
function coolingShare(means: readonly number[]): number {
  const known = means.filter((watts) => !Number.isNaN(watts));
  const running = quantile(known, 0.9);
  const resting = quantile(known, 0.1);
  if (!isWithin(running, COMPRESSOR_WATTS) || resting > MAX_REST_SHARE * running) return 0;
  const half = (running + resting) / 2;
  if (known.filter((watts) => watts > half).length > MAX_RUNNING_SHARE * known.length) return 0;

  const runs = spansWhere(means, (watts) => watts > half);
  const lengths = runs.map(([from, to]) => to - from);
  if (quantile(lengths, 0.5) < MIN_COMPRESSOR_RUN) return 0;
  const starts = runs.map(([from]) => from);
  const cycles = starts.slice(1).map((start, index) => start - starts[index]!);
  const usual = quantile(cycles, 0.5);
  if (cycles.length < MIN_CYCLES || !isWithin(usual * BIN_MINUTES, COMPRESSOR_CYCLE)) return 0;

  const isStart = new Set(starts);
  const withNextDay = starts.filter((start) => start + BINS_PER_DAY < means.length);
  const byTheClock = withNextDay.filter((start) =>
    [-1, 0, 1].some((shift) => isStart.has(start + BINS_PER_DAY + shift)),
  );
  // With short cycles some start is always near, so chance is taken off.
  const chance = Math.min(1, 3 / usual);
  const repeated = byTheClock.length / (withNextDay.length || 1);
  if ((repeated - chance) / (1 - chance) > MAX_BY_THE_CLOCK) return 0;

  const steady = cycles.filter((cycle) => cycle >= 0.6 * usual && cycle <= 1.6 * usual);
  return steady.reduce((sum, cycle) => sum + cycle, 0) / known.length;
}

/** The low power strictly between heatings or after them, without the bins that heating shares. */
const isEvenPumping = (watts: readonly number[]): boolean =>
  watts.length >= MIN_PUMPING &&
  Math.min(...watts) >= RUNNING &&
  Math.max(...watts) <= Math.min(MAX_PUMP_WATTS, MAX_PUMP_SPREAD * quantile(watts, 0.5));

function isDishwashing(program: readonly number[], heatings: readonly Span[]): boolean {
  const first = heatings[0]!;
  const last = heatings.at(-1)!;
  if (heatings.length < 2 || heatings.length > 3) return false;
  const pauses = heatings
    .slice(1)
    .map(([from], index) => program.slice(heatings[index]![1] + 1, from - 1));
  const after = program.slice(last[1] + 1);
  return (
    first[0] <= program.length / 3 &&
    heatings.every(([from, to]) => Math.max(...program.slice(from, to)) >= MIN_DISHWASHER_HEATER) &&
    pauses.every(isEvenPumping) &&
    after.every((watts) => watts <= MAX_PUMP_WATTS)
  );
}

function isLaundering(program: readonly number[], heatings: readonly Span[]): boolean {
  const [from, to] = heatings[0]!;
  if (heatings.length !== 1 || to - from > MAX_HEATING || from > program.length / 3) return false;
  const after = program.slice(to + 1);
  const turning = after.slice(0, -SPINNING_BINS);
  if (turning.length < MIN_TURNING) return false;
  const usual = quantile(turning, 0.5);
  const bursts = turning.filter((watts) => watts > BURST_RISE * usual);
  const spinning = Math.max(...after.slice(-SPINNING_BINS));
  return (
    isWithin(usual, [RUNNING, MAX_TURNING_WATTS]) &&
    bursts.length <= MAX_BURSTS * turning.length &&
    spinning >= Math.max(MIN_SPINNING_WATTS, MIN_SPINNING_RISE * usual)
  );
}

/** The machine that runs programs with hot water there, and the share of programs that say so. */
function washing(means: readonly number[]): { machine: Machine; share: number } | undefined {
  const busy = means.filter((watts) => watts >= RUNNING);
  if (busy.length > MAX_BUSY * means.length) return undefined;
  let heated = 0;
  let dishes = 0;
  let laundry = 0;
  for (const [from, to] of spansWhere(means, (watts) => watts >= RUNNING, MAX_PAUSE)) {
    const program = means.slice(from, to);
    const isWhole = from > 0 && to < means.length && !program.some(Number.isNaN);
    if (!isWhole || !program.some((watts) => watts >= HEATING)) continue;
    heated += 1;
    if (!isWithin(program.length, PROGRAM_LENGTH)) continue;
    const heatings = spansWhere(program, (watts) => watts >= HEATING, 1).filter(
      ([start, end]) => end - start >= MIN_HEATING,
    );
    if (heatings.length === 0) continue;
    if (isDishwashing(program, heatings)) dishes += 1;
    else if (isLaundering(program, heatings)) laundry += 1;
  }
  if (dishes > 0 && laundry > 0) return undefined;
  const agreeing = dishes + laundry;
  if (agreeing < MIN_PROGRAMS) return undefined;
  return { machine: dishes > 0 ? "dishwasher" : "washing_machine", share: agreeing / heated };
}

export function* findMachines({ start, end, entities, history }: Recording): Steps<Relation[]> {
  const relations: Relation[] = [];
  const add = (a: string, b: Machine, confidence: number, shown: boolean): void => {
    relations.push({ relation: "machine", a, b, confidence: Math.min(1, confidence), shown });
  };
  for (const { id, kind } of entities) {
    if (kind !== "power") continue;
    const means = yield* meansOf(history[id] ?? [], start, end);
    yield;
    const steady = coolingShare(means);
    yield;
    const washed = washing(means);
    yield;
    if (steady > 0) add(id, "cooling", steady, steady >= MIN_STEADY);
    else if (washed) add(id, washed.machine, washed.share, washed.share >= MIN_AGREEING);
  }
  return relations;
}
