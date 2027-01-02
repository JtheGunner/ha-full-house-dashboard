import type { Change } from "./types";

/** Long enough that two sensors of a room share a moment, short enough to tell rooms apart. */
export const SLOT_MS = 5_000;

/** Nobody is seen for longer without a break; a sensor that is on for longer hangs. */
export const MAX_ON_MS = 16 * 3_600_000;

/** The slots, ascending, in which something was on. A sensor that hangs tells nothing. */
export function slotsOn(changes: readonly Change[], start: number, end: number): number[] {
  const slots: number[] = [];
  changes.forEach(([at, value], index) => {
    if (value !== 1) return;
    const until = Math.min(changes[index + 1]?.[0] ?? end, end);
    if (until - at > MAX_ON_MS) return;
    const first = Math.floor((Math.max(at, start) - start) / SLOT_MS);
    const last = Math.floor((Math.max(until - 1, at) - start) / SLOT_MS);
    for (let slot = Math.max(first, (slots.at(-1) ?? -1) + 1); slot <= last; slot += 1)
      slots.push(slot);
  });
  return slots;
}

/** How many values two ascending lists share. */
export function countShared(a: readonly number[], b: readonly number[]): number {
  let shared = 0;
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    const difference = a[i]! - b[j]!;
    if (difference === 0) shared += 1;
    if (difference <= 0) i += 1;
    if (difference >= 0) j += 1;
  }
  return shared;
}

/** How often something went on. */
export const timesOn = (changes: readonly Change[]): number =>
  changes.filter(([, value], index) => value === 1 && changes[index - 1]?.[1] !== 1).length;
