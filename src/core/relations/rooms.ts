/** Which motion sensors are in the same room, from how people walk and from the light. */
import { type Brightness, brightnessOf, isUnusualWith, jumpsWith } from "./brightness";
import { MAX_ON_MS } from "./moments";
import {
  type Clues,
  evidenceOfRoom,
  isSureOfArea,
  isSureOfRoom,
  likelihoodOfArea,
  likelihoodOfEvidence,
} from "./room-model";
import { type Matrix, square } from "./matrix";
import type { Change, Recording, Relation, Steps } from "./types";
import { walkingOf } from "./walking";

/** With fewer, chance decides. */
const MIN_TIMES_ON = 20;

/** With fewer sensors in known areas, the right area may be one that no sensor tells of. */
const MOST_PLACED = 0.75;

/**
 * How many areas a question offers. In 13 homes whose sensors nearly all had an area, the right one
 * was among three for 97 of 100 sensors that could not be placed (seven days); with three quarters
 * of them for 92, and with half of them only for 83.
 */
const CANDIDATES = 3;

const SENSES: readonly string[] = ["motion", "occupancy"];

interface Sensor {
  id: string;
  area: string | null;
  /** When it went on, from the start of the recording. */
  times: number[];
  onFor: number;
  light: Brightness | undefined;
}

/** When somebody came into sight and for how long; a sensor that hangs tells nothing. */
function sightingsOf(
  changes: readonly Change[],
  { start, end }: Recording,
): Pick<Sensor, "times" | "onFor"> {
  const times: number[] = [];
  let onFor = 0;
  for (const [index, [at, value]] of changes.entries()) {
    if (value !== 1 || changes[index - 1]?.[1] === 1) continue;
    const spell = (changes[index + 1]?.[0] ?? end) - at;
    if (spell > MAX_ON_MS) continue;
    times.push(at - start);
    onFor += spell;
  }
  return { times, onFor };
}

/** One sensor for each device: several values of one device are always in the same room. */
function* sensorsOf(recording: Recording): Steps<Sensor[]> {
  const { start, end, entities, history } = recording;
  const sensors = new Map<string, Sensor>();
  for (const { id, kind, device, area } of entities) {
    if (!SENSES.includes(kind)) continue;
    const sightings = sightingsOf(history[id] ?? [], recording);
    yield;
    const known = sensors.get(device ?? id);
    if (sightings.times.length < MIN_TIMES_ON || (known && known.onFor >= sightings.onFor))
      continue;
    const meter = entities.find(
      (other) => device !== null && other.device === device && other.kind === "illuminance",
    );
    const levels = (meter && history[meter.id]) ?? [];
    const light =
      known?.light ??
      brightnessOf(
        levels.map(([at, value]): Change => [at - start, value]),
        end - start,
      );
    sensors.set(device ?? id, { id, area, ...sightings, light });
    yield;
  }
  return [...sensors.values()];
}

export interface Rooms {
  relations: Relation[];
  /** Whether most sensors have an area. On homes that nobody had seen, only then enough was right. */
  hasMostPlaced: boolean;
}

/** For each sensor the one that is most likely in its room, and whether that is sure enough. */
export function* findRooms(recording: Recording): Steps<Rooms> {
  const { start, end, entities, history } = recording;
  const sensors = yield* sensorsOf(recording);
  const doors = entities
    .filter(({ kind }) => kind === "contact")
    // The first value only tells how the door was before.
    .flatMap(({ id }) => (history[id] ?? []).slice(1))
    .filter(([, value]) => !Number.isNaN(value))
    .map(([at]) => at - start)
    .sort((a, b) => a - b);
  const times = sensors.map((sensor) => sensor.times);
  const walking = yield* walkingOf(times, doors, end - start);

  const evidence = square(sensors.length, () => -Infinity);
  for (const [a, one] of sensors.entries()) {
    for (const [b, other] of sensors.slice(0, a).entries()) {
      const clues: Clues = {
        sameEnd: walking.sameEnd[a]![b]!,
        sameNeighbours: walking.sameNeighbours[a]![b]!,
        together: walking.together[a]![b]!,
        noDoor: walking.noDoor[a]![b]!,
        unusualLight: one.light && other.light ? isUnusualWith(one.light, other.light) : NaN,
        lightJumps: one.light && other.light ? jumpsWith(one.light, other.light) : NaN,
      };
      evidence[a]![b] = evidenceOfRoom(clues);
      evidence[b]![a] = evidence[a]![b]!;
      yield;
    }
  }
  return {
    relations: sensors.flatMap((_, index) => roomOf(index, sensors, evidence) ?? []),
    hasMostPlaced: hasMostPlaced(sensors),
  };
}

/** Whether a sensor without an area is compared with whole areas. */
function hasMostPlaced(sensors: readonly Sensor[]): boolean {
  const areas = sensors.flatMap(({ area }) => area ?? []);
  return new Set(areas).size > 1 && areas.length >= MOST_PLACED * (sensors.length - 1);
}

/** Where a sensor belongs: to an area if most of the others have one, else beside another sensor. */
function roomOf(index: number, sensors: readonly Sensor[], evidence: Matrix): Relation | undefined {
  const { id, area } = sensors[index]!;
  const row = evidence[index]!;
  const nearestOf = (candidates: readonly number[]): number | undefined =>
    candidates.reduce<number | undefined>(
      (best, other) => (best === undefined || row[other]! > row[best]! ? other : best),
      undefined,
    );
  const relationWith = (other: number, confidence: number, shown: boolean): Relation => ({
    relation: "same_room",
    a: id,
    b: sensors[other]!.id,
    confidence,
    shown,
  });
  const others = sensors.flatMap((_, other) => (other === index ? [] : [other]));

  const placed = others.filter((other) => sensors[other]!.area !== null);
  const areas = [...new Set(placed.map((other) => sensors[other]!.area))]
    .map((name) => placed.filter((other) => sensors[other]!.area === name))
    .map((members) => ({ nearest: nearestOf(members)!, members }))
    .sort((a, b) => row[b.nearest]! - row[a.nearest]!);
  const [first, second] = areas;
  if (area === null && first && second && hasMostPlaced(sensors)) {
    const evidenceWith = (members: readonly number[]) => members.map((other) => row[other]!);
    const likelihood = likelihoodOfArea(evidenceWith(first.members), evidenceWith(second.members));
    const isSure = isSureOfArea(likelihood);
    return {
      ...relationWith(first.nearest, likelihood, isSure),
      ...(!isSure && {
        candidates: areas.slice(0, CANDIDATES).map(({ nearest }) => sensors[nearest]!.id),
      }),
    };
  }

  const nearest = nearestOf(others);
  if (nearest === undefined) return undefined;
  const likelihood = likelihoodOfEvidence(row[nearest]!);
  // Where that one is asked for its area, only its own answer counts, which has to be surer.
  const isSure =
    isSureOfRoom(likelihood) &&
    !(area !== null && sensors[nearest]!.area === null && hasMostPlaced(sensors));
  return relationWith(nearest, likelihood, isSure);
}
