/** In which room a lamp is, from the light sensor that sees it go on and off. */
import { countShared, SLOT_MS } from "./moments";
import type { Change, Recorded, Recording, Relation, Steps } from "./types";

/** Within this time the light sensor reports what the lamp did; later, other things have changed too. */
const ANSWER_MS = 8_000;
/** Most sensors waver by one or two all day long. */
const MIN_STEP = 3;
/** Five in a row in the right direction are chance less than once in twenty times. */
const MIN_ANSWERS = 5;
/** The least that is certain of the share a sensor sees; low, as daylight hides many switchings. */
const MIN_CERTAIN = 0.1;
/** How far ahead of other rooms the room must be, in what it sees and in how bright it gets there. */
const MIN_LEAD = 1.5;
/** So many slots long somebody is on the way from one sensor of a room to the next. */
const PASSING_SLOTS = 3;
/** From here on the motion sensors of two devices tell that they are in one room. */
const MIN_ALIKE = 0.25;
/** The normal quantile for a certainty of 95 %. */
const Z = 1.96;

const SENSES: readonly string[] = ["motion", "occupancy"];

/** What one light sensor saw of one lamp. */
interface Sight {
  meter: Recorded;
  /** The answers in the right direction, less those in the wrong one: so often chance is right too. */
  answers: number;
  share: number;
  /** The usual size of an answer. */
  step: number;
}

interface Sighting {
  lamp: string;
  switchings: number;
  best: Sight;
  /** All sensors that saw the lamp, the best first. */
  sights: Sight[];
  /** Those of them that are in the room of the best. */
  room: Sight[];
  clear: boolean;
}

/** The value at a time; the last change before it counts. */
function valueAt(changes: readonly Change[], time: number): number {
  let low = 0;
  let high = changes.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (changes[middle]![0] <= time) low = middle + 1;
    else high = middle;
  }
  return changes[low - 1]?.[1] ?? Number.NaN;
}

/** Each time it went on or off; whatever follows a gap says nothing about when. */
const switchingsOf = (changes: readonly Change[]): Change[] =>
  changes.filter(([, value], index) => {
    const before = changes[index - 1]?.[1] ?? Number.NaN;
    return value !== before && !Number.isNaN(value) && !Number.isNaN(before);
  });

/** What is left of a share when chance was as kind as it can be (the lower end of Wilson's interval). */
function certainShare(share: number, count: number): number {
  const spread = Z * Math.sqrt((share * (1 - share)) / count + (Z * Z) / (4 * count * count));
  return (share + (Z * Z) / (2 * count) - spread) / (1 + (Z * Z) / count);
}

function sightOf(meter: Recorded, levels: readonly Change[], switchings: readonly Change[]): Sight {
  const steps = switchings.map(([at, value]) => {
    const step = valueAt(levels, at + ANSWER_MS) - valueAt(levels, at - 1);
    return value === 1 ? step : -step;
  });
  const right = steps.filter((step) => step >= MIN_STEP).sort((a, b) => a - b);
  const answers = right.length - steps.filter((step) => step <= -MIN_STEP).length;
  return {
    meter,
    answers,
    share: answers / switchings.length,
    step: right[right.length >> 1] ?? 0,
  };
}

/**
 * The slots, ascending, in which motion began or had just begun. How long a sensor stays on after
 * that depends on the sensor and would make two rooms alike.
 */
function slotsOfMotion(changes: readonly Change[], start: number): number[] {
  const slots: number[] = [];
  changes.forEach(([at, value], index) => {
    if (value !== 1 || changes[index - 1]?.[1] !== 0) return;
    const first = Math.floor((at - start) / SLOT_MS);
    for (let slot = first; slot < first + PASSING_SLOTS; slot += 1)
      if (slot > (slots.at(-1) ?? -1)) slots.push(slot);
  });
  return slots;
}

/** Tells whether two light sensors are in one room: by their area, or by the motion both notice. */
function neighbours({ start, entities, history }: Recording) {
  const moments = new Map<string, number[]>();
  const momentsOf = ({ id, device }: Recorded): number[] => {
    const known = moments.get(id);
    if (known) return known;
    const sense = entities.find(
      (other) => device !== null && other.device === device && SENSES.includes(other.kind),
    );
    const slots = sense ? slotsOfMotion(history[sense.id] ?? [], start) : [];
    moments.set(id, slots);
    return slots;
  };
  return (a: Recorded, b: Recorded): boolean => {
    if (a.area !== null && b.area !== null) return a.area === b.area;
    const [one, other] = [momentsOf(a), momentsOf(b)];
    const size = Math.sqrt(one.length * other.length);
    return size > 0 && countShared(one, other) / size >= MIN_ALIKE;
  };
}

const sumOf = (sights: readonly Sight[]): number =>
  sights.reduce((sum, { share }) => sum + share, 0);

/**
 * Several sensors of a room see a lamp about equally well, so they are counted together. Only a
 * sensor of another room that sees it as well raises a doubt.
 */
function* sightingsIn(
  recording: Recording,
  inOneRoom: (a: Recorded, b: Recorded) => boolean,
): Steps<Sighting[]> {
  const { entities, history } = recording;
  const meters = entities.filter(({ kind }) => kind === "illuminance");
  const sightings: Sighting[] = [];
  for (const { id, kind } of entities) {
    if (kind !== "light") continue;
    const switchings = switchingsOf(history[id] ?? []);
    if (switchings.length < MIN_ANSWERS) continue;
    const sights: Sight[] = [];
    for (const meter of meters) {
      const sight = sightOf(meter, history[meter.id] ?? [], switchings);
      if (sight.answers > 0) sights.push(sight);
      yield;
    }
    sights.sort((a, b) => b.share - a.share);
    const best = sights[0];
    if (!best) continue;
    let others = sights.filter(({ share }) => share * MIN_LEAD > best.share);
    const room: Sight[] = [];
    for (let found = [best]; found.length > 0;) {
      room.push(...found);
      others = others.filter((sight) => !found.includes(sight));
      found = others.filter(({ meter }) => room.some((sight) => inOneRoom(sight.meter, meter)));
      yield;
    }
    const clear = sumOf(room) >= MIN_LEAD * sumOf(others);
    sightings.push({ lamp: id, switchings: switchings.length, best, sights, room, clear });
  }
  return sightings;
}

export function* findLamps(recording: Recording): Steps<Relation[]> {
  const inOneRoom = neighbours(recording);
  const sightings = yield* sightingsIn(recording, inOneRoom);
  const isCertain = ({ answers, share }: Sight, switchings: number) =>
    answers >= MIN_ANSWERS && certainShare(share, switchings) >= MIN_CERTAIN;
  const isSure = ({ best, switchings, clear }: Sighting) => clear && isCertain(best, switchings);

  /** Some sensors look into the next room. What they see no brighter than that may be there too. */
  const looksElsewhere = ({ lamp, best }: Sighting) =>
    sightings.some((other) => {
      if (other.lamp === lamp || !isSure(other)) return false;
      const foreign = other.sights.find(({ meter }) => meter.id === best.meter.id);
      return (
        foreign !== undefined &&
        isCertain(foreign, other.switchings) &&
        foreign.share * MIN_LEAD <= other.best.share &&
        best.step < MIN_LEAD * foreign.step
      );
    });

  /** At least half is the sensor's own room, however faint. */
  const isMostlySeen = ({ share }: Sight) => share >= 0.5;

  /** Faint beside what the sensor gets from another lamp, and seldom seen: the light of a next room. */
  const isFaint = ({ lamp, best }: Sighting) =>
    !isMostlySeen(best) &&
    sightings.some((other) => {
      const brighter = other.sights.find(({ meter }) => meter.id === best.meter.id);
      return (
        other.lamp !== lamp &&
        brighter !== undefined &&
        isCertain(brighter, other.switchings) &&
        best.step * MIN_LEAD < brighter.step
      );
    });

  return sightings.map((sighting) => ({
    relation: "same_room",
    a: sighting.lamp,
    b: sighting.best.meter.id,
    confidence: sighting.best.share,
    shown: isSure(sighting) && !looksElsewhere(sighting) && !isFaint(sighting),
  }));
}
