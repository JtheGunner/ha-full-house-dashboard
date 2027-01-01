/** In which room a lamp is, from the light sensor that sees it go on and off. */
import type { Change, Recording, Relation } from "./types";

const MIN_SWITCHINGS = 20;
/** Within this time the light sensor reports what the lamp did. */
const ANSWER_MS = 8_000;
const MIN_STEP = 3;
/** The share of switchings that a sensor must have seen, and how far ahead of the next it must be. */
const MIN_SEEN = 0.3;
const MIN_LEAD = 1.5;

/** The value at a time; the last change before it counts. */
function valueAt(changes: readonly Change[], time: number): number | undefined {
  let low = 0;
  let high = changes.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (changes[middle]![0] <= time) low = middle + 1;
    else high = middle;
  }
  return changes[low - 1]?.[1];
}

export function findLamps({ entities, history }: Recording): Relation[] {
  const meters = entities.filter(({ kind }) => kind === "illuminance");
  return entities.flatMap(({ id, kind }) => {
    const switchings = (history[id] ?? []).filter(
      ([, value], index, all) => index > 0 && value !== all[index - 1]![1],
    );
    if (kind !== "light" || switchings.length < MIN_SWITCHINGS) return [];
    const seen = meters
      .map((meter) => {
        const levels = history[meter.id] ?? [];
        const answers = switchings.filter(([at, value]) => {
          const before = valueAt(levels, at - 1);
          const after = valueAt(levels, at + ANSWER_MS);
          if (before === undefined || after === undefined) return false;
          return value === 1 ? after - before >= MIN_STEP : before - after >= MIN_STEP;
        });
        return { id: meter.id, share: answers.length / switchings.length };
      })
      .sort((a, b) => b.share - a.share);
    const [best, second] = seen;
    if (!best || best.share === 0) return [];
    const shown = best.share >= MIN_SEEN && best.share >= MIN_LEAD * (second?.share ?? 0);
    return [{ relation: "same_room" as const, a: id, b: best.id, confidence: best.share, shown }];
  });
}
