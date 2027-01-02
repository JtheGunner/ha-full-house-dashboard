/** Which motion sensors are in the same room, from how people walk and from the light. */
import { type Brightness, brightnessOf, isUnusualWith, jumpsWith } from "./brightness";
import { MAX_ON_MS } from "./moments";
import { type Clues, isSureOfRoom, likelihoodOfRoom } from "./room-model";
import type { Change, Recording, Relation, Steps } from "./types";
import { walkingOf } from "./walking";

/** With fewer, chance decides. */
const MIN_TIMES_ON = 20;

const SENSES: readonly string[] = ["motion", "occupancy"];

interface Sensor {
  id: string;
  device: string | null;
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
  for (const { id, kind, device } of entities) {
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
    sensors.set(device ?? id, { id, device, ...sightings, light });
    yield;
  }
  return [...sensors.values()];
}

/** For each sensor the one that is most likely in its room, and whether that is sure enough. */
export function* findRooms(recording: Recording): Steps<Relation[]> {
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

  const best = sensors.map(() => ({ other: -1, likelihood: 0 }));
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
      const likelihood = likelihoodOfRoom(clues);
      if (likelihood > best[a]!.likelihood) best[a] = { other: b, likelihood };
      if (likelihood > best[b]!.likelihood) best[b] = { other: a, likelihood };
      yield;
    }
  }
  return sensors.flatMap(({ id }, index): Relation[] => {
    const { other, likelihood } = best[index]!;
    const partner = sensors[other];
    if (!partner) return [];
    const shown = isSureOfRoom(likelihood);
    return [{ relation: "same_room", a: id, b: partner.id, confidence: likelihood, shown }];
  });
}
