/** The power that a meter measured, as means over some minutes. Nothing finer is ever needed. */
import type { Change, Steps } from "./types";

/** Means over this time are alike for plugs that report every 30 seconds and every few minutes. */
export const BIN_MINUTES = 5;
const BIN = BIN_MINUTES * 60_000;
const CHANGES_PER_STEP = 1_000;

/** The mean power of each bin; `NaN` where less than half of it is known. */
export function* meansOf(changes: readonly Change[], start: number, end: number): Steps<number[]> {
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

/**
 * The same past in far fewer changes, because a meter can report every second. It leads to the same
 * means, as long as `start` is the beginning of a bin.
 */
export function* thinned(changes: readonly Change[], start: number, end: number): Steps<Change[]> {
  const means = yield* meansOf(changes, start, end);
  return means.map((mean, bin): Change => [start + bin * BIN, mean]);
}
