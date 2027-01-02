/** Which value of a presence sensor is its result, when it also shows what it is worked out from. */
import { slotsOn, countShared, timesOn } from "./moments";
import type { Recording, Relation, Steps } from "./types";

/** With fewer, chance decides. */
const MIN_TIMES_ON = 20;
/** The result is on whenever one of the values behind it is, apart from a slot at the edges. */
const MIN_COVERED = 0.95;

const SENSES: readonly string[] = ["motion", "occupancy"];

/**
 * A result holds on for a while after the last movement. So it covers all other values of its
 * device, goes on less often than any of them and stays on for longer. If two do, it stays open.
 */
export function* findResults({ start, end, entities, history }: Recording): Steps<Relation[]> {
  const devices = new Map<string, { id: string; slots: number[]; times: number }[]>();
  for (const { id, kind, device } of entities) {
    if (device === null || !SENSES.includes(kind)) continue;
    const changes = history[id] ?? [];
    const times = timesOn(changes);
    if (times === 0) continue;
    const values = devices.get(device) ?? [];
    devices.set(device, [...values, { id, slots: slotsOn(changes, start, end), times }]);
    yield;
  }
  const relations: Relation[] = [];
  for (const [device, values] of devices) {
    const longest = [...values].sort((a, b) => b.slots.length - a.slots.length)[0]!;
    const others = values.filter((value) => value !== longest);
    if (others.length === 0) continue;
    const covered = others.map(
      ({ slots }) => countShared(slots, longest.slots) / (slots.length || 1),
    );
    yield;
    const confidence = Math.min(...covered);
    const isSteadier = others.every(
      ({ times, slots }) => longest.times < times && longest.slots.length > slots.length,
    );
    const shown = longest.times >= MIN_TIMES_ON && isSteadier && confidence >= MIN_COVERED;
    relations.push({ relation: "result", a: longest.id, b: device, confidence, shown });
  }
  return relations;
}
