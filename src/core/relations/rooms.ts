/** Which motion sensors are in the same room, from when they see somebody. */
import { countShared, slotsOn, timesOn } from "./moments";
import type { Recording, Relation, Steps } from "./types";

/** With fewer, chance decides. */
const MIN_TIMES_ON = 20;
/** Two neighbouring rooms reach less, unless somebody keeps walking between them. */
const MIN_ALIKE = 0.3;
/** How much more alike the best has to be than the second best. */
const MIN_LEAD = 1.5;

const SENSES: readonly string[] = ["motion", "occupancy"];

/**
 * For each sensor the one most like it: the time both see somebody, divided by the root of the
 * product of both times. It is shown only if each is the best for the other, or if it is far ahead.
 */
export function* findRooms({ start, end, entities, history }: Recording): Steps<Relation[]> {
  const sensors: { id: string; device: string | null; slots: number[] }[] = [];
  for (const { id, kind, device } of entities) {
    const changes = history[id] ?? [];
    if (!SENSES.includes(kind) || timesOn(changes) < MIN_TIMES_ON) continue;
    sensors.push({ id, device, slots: slotsOn(changes, start, end) });
    yield;
  }
  const ranked = new Map<string, { id: string; alike: number }[]>();
  for (const one of sensors) {
    const others: { id: string; alike: number }[] = [];
    for (const other of sensors) {
      if (other === one || (one.device && other.device === one.device)) continue;
      const shared = countShared(one.slots, other.slots);
      const alike = shared / (Math.sqrt(one.slots.length * other.slots.length) || 1);
      others.push({ id: other.id, alike });
      yield;
    }
    ranked.set(
      one.id,
      others.sort((a, b) => b.alike - a.alike),
    );
  }
  return sensors.flatMap(({ id }) => {
    const [best, second] = ranked.get(id)!;
    if (!best || best.alike === 0) return [];
    const isMutual = ranked.get(best.id)![0]?.id === id;
    const lead = best.alike / (second?.alike || best.alike / 10);
    const shown = best.alike >= MIN_ALIKE && (isMutual || lead >= MIN_LEAD);
    return [{ relation: "same_room" as const, a: id, b: best.id, confidence: best.alike, shown }];
  });
}
