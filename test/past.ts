import type { Change, Recorded, Recording } from "../src/core/relations/types";
import type { FixtureEntity } from "./fixture";

export const END = Date.parse("2026-01-12T12:00:00Z");
export const DAY = 86_400_000;
export const START = END - 7 * DAY;
const MINUTE = 60_000;

/** An invented home whose every room has a motion sensor, a light sensor and a lamp. */
export const roomsWithSensors = (count: number): FixtureEntity[] =>
  Array.from({ length: count }, (_, index) => [
    sensor("binary_sensor", "motion", index),
    sensor("sensor", "illuminance", index),
    { id: `light.lamp_${index}`, device: `lamp_${index}` },
    // Watches the same room from another corner.
    sensor("binary_sensor", "occupancy", index),
  ]).flat();

const sensor = (domain: string, kind: string, index: number): FixtureEntity => ({
  id: `${domain}.${kind}_${index}`,
  device: `${kind}_${index}`,
  attributes: { device_class: kind },
});

/**
 * The past of such an entity: each room is used at its own times, and its lamp is on with it. The
 * light sensor answers the lamp after a second.
 */
export function pastOf(id: string, perDay = 40): Change[] {
  const room = Number(id.split("_").at(-1));
  const changes: Change[] = [];
  const [on, off] = id.startsWith("sensor.") ? [180, 20] : [1, 0];
  const delay = id.startsWith("sensor.") ? 1000 : 0;
  const every = DAY / perDay;
  for (let time = START + ((room * 7 * MINUTE) % every); time < END - every; time += every) {
    // No two rooms are used in step with each other.
    const at = time + (((time / 1000) * (room + 3)) % 300) * 1000;
    changes.push([at + delay, on], [at + delay + 4 * MINUTE, off]);
  }
  return changes;
}

export function recordingOf(entities: Recorded[], perDay?: number): Recording {
  const history = Object.fromEntries(entities.map(({ id }) => [id, pastOf(id, perDay)]));
  return { start: START, end: END, entities, history };
}

/** What Home Assistant answers about a past: the value at the start, then each change. */
export function rowsOf(id: string, past: Change[], from: number, to: number): unknown[] {
  const said = (value: number): string =>
    id.startsWith("sensor.") ? String(value) : value === 1 ? "on" : "off";
  const before = past.filter(([at]) => at < from).at(-1);
  return [
    ...(before ? [{ s: said(before[1]), a: {}, lu: from / 1000 }] : []),
    ...past
      .filter(([at]) => at >= from && at < to)
      .map(([at, value]) => ({ s: said(value), lu: at / 1000 })),
  ];
}
