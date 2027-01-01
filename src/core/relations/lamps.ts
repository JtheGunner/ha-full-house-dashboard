/** In which room a lamp is, from the light sensor that sees it go on and off. */
import type { Change, Recording, Relation, Steps } from "./types";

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

/** Each time it went on or off; whatever follows a gap says nothing about when. */
const switchingsOf = (changes: readonly Change[]): Change[] =>
  changes.filter(([, value], index) => {
    const before = changes[index - 1]?.[1] ?? Number.NaN;
    return value !== before && !Number.isNaN(value) && !Number.isNaN(before);
  });

export function* findLamps({ entities, history }: Recording): Steps<Relation[]> {
  const meters = entities.filter(({ kind }) => kind === "illuminance");
  const relations: Relation[] = [];
  for (const { id, kind } of entities) {
    if (kind !== "light") continue;
    const switchings = switchingsOf(history[id] ?? []);
    if (switchings.length < MIN_SWITCHINGS) continue;
    const seen: { id: string; share: number }[] = [];
    for (const meter of meters) {
      const levels = history[meter.id] ?? [];
      const answers = switchings.filter(([at, value]) => {
        const before = valueAt(levels, at - 1);
        const after = valueAt(levels, at + ANSWER_MS);
        if (before === undefined || after === undefined) return false;
        return value === 1 ? after - before >= MIN_STEP : before - after >= MIN_STEP;
      });
      seen.push({ id: meter.id, share: answers.length / switchings.length });
      yield;
    }
    const [best, second] = seen.sort((a, b) => b.share - a.share);
    if (!best || best.share === 0) continue;
    const shown = best.share >= MIN_SEEN && best.share >= MIN_LEAD * (second?.share ?? 0);
    relations.push({ relation: "same_room", a: id, b: best.id, confidence: best.share, shown });
  }
  return relations;
}
