/** Which switch cuts the power of a smart lamp: the lamp vanishes with it and returns with it. */
import type { Change, Kind, Recording, Relation, Steps } from "./types";

const MINUTE = 60_000;
/** A lamp is reported as gone only some time after it lost its power. */
const NOTICED_AFTER = 45 * MINUTE;
/** So long a lamp takes at most to report again once it has power. */
const RETURNED_AFTER = 3_000;
/** With fewer of them, chance decides. */
const MIN_SPELLS = 5;
/** A lamp without power answers never; some slack for what is missing in the history. */
const MAX_ALIVE = 0.05;
/** A lamp with power may still be gone, when its radio network is down. */
const MAX_GONE = 0.15;
/** After an outage of the network the lamp returns at another time than the switch goes on. */
const MIN_RETURNED = 0.5;
/** How much better than the next switch, as people turn several off when they leave. */
const MIN_LEAD = 1.2;

const SWITCHING: readonly Kind[] = ["switch", "light"];

/** From when until when something had one value. */
interface Spell {
  from: number;
  to: number;
  value: number;
}

function spellsOf(changes: readonly Change[], end: number): Spell[] {
  const spells: Spell[] = [];
  for (const [at, value] of changes) {
    const last = spells.at(-1);
    if (last && Object.is(last.value, value)) continue;
    if (last) last.to = at;
    spells.push({ from: at, to: end, value });
  }
  return spells;
}

/** Whether the value is known at a time; before the first value it is taken as known. */
function isKnownAt(spells: readonly Spell[], time: number): boolean {
  let low = 0;
  let high = spells.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (spells[middle]!.from <= time) low = middle + 1;
    else high = middle;
  }
  return !Number.isNaN(spells[low - 1]?.value ?? 0);
}

const shareOf = (spells: readonly Spell[], holds: (spell: Spell) => boolean): number =>
  spells.filter(holds).length / (spells.length || 1);

interface Feeding {
  feeder: string;
  returned: number;
  isConsistent: boolean;
}

function feedingOf(feeder: string, power: readonly Spell[], lamp: readonly Spell[]): Feeding {
  const isGone = (time: number) => !isKnownAt(lamp, time);
  const off = power.filter(({ value, from, to }) => value === 0 && to - from > NOTICED_AFTER);
  const on = power.filter(({ value, from, to }) => value === 1 && to - from > MINUTE);
  const awaited = on.filter(({ from }) => isGone(from - 1));
  const returned = shareOf(awaited, ({ from }) => !isGone(from + RETURNED_AFTER));
  const isConsistent =
    off.length >= MIN_SPELLS &&
    awaited.length >= MIN_SPELLS &&
    shareOf(off, ({ to }) => !isGone(to - 1)) <= MAX_ALIVE &&
    shareOf(on, ({ to }) => isGone(to - 1)) <= MAX_GONE;
  return { feeder, returned, isConsistent };
}

/** The feeders of a lamp, the best first; only those that nothing speaks against. */
export function* findFeeds({ end, entities, history }: Recording): Steps<Relation[]> {
  const feeders = entities
    .filter(({ kind }) => SWITCHING.includes(kind))
    .map((entity) => ({ ...entity, spells: spellsOf(history[entity.id] ?? [], end) }))
    .filter(({ spells }) => spells.filter(({ value }) => value === 0).length >= MIN_SPELLS);
  const lamps = entities.filter(({ kind }) => kind === "light");
  const relations: Relation[] = [];
  for (const { id, device } of lamps) {
    const lamp = spellsOf(history[id] ?? [], end);
    if (lamp.filter(({ value }) => Number.isNaN(value)).length < MIN_SPELLS) continue;
    const feedings: Feeding[] = [];
    for (const feeder of feeders) {
      if (feeder.id === id || (device !== null && feeder.device === device)) continue;
      const feeding = feedingOf(feeder.id, feeder.spells, lamp);
      if (feeding.isConsistent && feeding.returned > 0) feedings.push(feeding);
      yield;
    }
    const [best, second] = feedings.sort((a, b) => b.returned - a.returned);
    if (!best) continue;
    const isClear = best.returned >= MIN_LEAD * (second?.returned ?? 0);
    const shown = best.returned >= MIN_RETURNED && isClear;
    relations.push({ relation: "feeds", a: best.feeder, b: id, confidence: best.returned, shown });
  }
  return relations;
}
