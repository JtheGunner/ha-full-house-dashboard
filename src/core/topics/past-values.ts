/**
 * What the past of a sensor says: since when it has its value, and what it reached on each day. Home
 * Assistant renews the times of a state when it starts, so a value counts as new only when it is
 * another one.
 */
import { isRecord } from "../config";
import type { HomeAssistant } from "../types";
import { dayOf, daysAfter } from "./events";

/** A value and since when it is there, in milliseconds. */
export interface Point {
  at: number;
  value: number;
}

/** The values of a sensor one after the other, each another one than the one before. */
export interface Past {
  /** Since when they are known. What was there by then may be older. */
  start: number;
  points: readonly Point[];
}

/** A device that syncs so many hours after midnight can still tell of the day before. */
const LATE_HOURS = 3;
/** Converted into another unit, the same value differs a little. */
const TOLERANCE = 5e-4;
/** Points in time are such large numbers that a share of them would be days. */
const MAX_TOLERANCE = 100;
/** So many nights without a fall, before a counter passes for one that never starts anew. */
const MIN_NIGHTS = 3;

export const isSame = (a: number, b: number): boolean =>
  Math.abs(a - b) <= Math.min(Math.max(Math.abs(a), Math.abs(b)) * TOLERANCE, MAX_TOLERANCE);

function changesIn(points: Point[]): Point[] {
  const changes: Point[] = [];
  for (const point of points) {
    const last = changes.at(-1);
    if (!last || !isSame(last.value, point.value)) changes.push(point);
  }
  return changes;
}

const rowsOf = (rows: unknown): Record<string, unknown>[] =>
  Array.isArray(rows) ? rows.filter(isRecord) : [];

/** A number, or the point in time that a state tells, such as the end of a night. */
export function valueOf(state: unknown): number {
  const text = typeof state === "string" ? state.trim() : "";
  if (text === "") return NaN;
  return /^\d{4}-\d{2}-\d{2}T/.test(text) ? Date.parse(text) : Number(text);
}

/** From the history of Home Assistant. Silence is no value and no change. */
export const pastOfHistory = (rows: unknown, start: number): Past => ({
  start,
  points: changesIn(
    rowsOf(rows)
      .map(({ s, lu }) => ({ at: Math.max(Number(lu) * 1000, start), value: valueOf(s) }))
      .filter(({ at, value }) => Number.isFinite(at) && Number.isFinite(value)),
  ),
});

/**
 * From the statistics, by the hour or by the day. A counter has its last value of each, everything
 * else what it was between. What changed within one is known only from the next one on.
 */
export function pastOfStatistics(rows: unknown, start: number): Past {
  const points: Point[] = [];
  let since: number | undefined;
  for (const { start: from, state, min, max } of rowsOf(rows)) {
    const at = Math.max(Number(from), start);
    const value = typeof state === "number" ? state : max;
    if (!Number.isFinite(at) || typeof value !== "number") continue;
    if (value !== state && typeof min === "number" && !isSame(min, value)) {
      since ??= at;
      continue;
    }
    points.push({ at: since ?? at, value });
    since = undefined;
  }
  return { start, points: changesIn(points) };
}

/** The newer past goes on where the older one ends. */
export function joined(older: Past, newer: Past): Past {
  const points = [...older.points.filter(({ at }) => at < newer.start), ...newer.points];
  return { start: older.start, points: changesIn(points) };
}

/** With the value that a sensor has now, which is new since `changed` if the past does not know it. */
export function withNow(past: Past, value: number | undefined, changed: number): Past {
  const last = past.points.at(-1);
  if (value === undefined || !last || isSame(last.value, value) || !Number.isFinite(changed))
    return past;
  return { ...past, points: [...past.points, { at: Math.max(changed, last.at), value }] };
}

/** Since when it has its last value; with `isOlder`, it had that already when the past begins. */
export const lastChange = ({
  start,
  points,
}: Past): { at: number; isOlder: boolean } | undefined => {
  const last = points.at(-1);
  return last && { at: last.at, isOlder: points.length === 1 && last.at <= start };
};

/** The newest value that fits. */
export const lastPoint = ({ points }: Past, fits: (point: Point) => boolean): Point | undefined =>
  points.filter(fits).at(-1);

/** The value that a sensor had at a point in time. */
export const valueAt = (past: Past, time: number): number | undefined =>
  lastPoint(past, ({ at }) => at <= time)?.value;

/** What a day began with, and the values that came on it. */
interface Day {
  name: string;
  before: number | undefined;
  points: Point[];
}

function daysOf(hass: HomeAssistant, { start, points }: Past): Day[] {
  const days: Day[] = [];
  let before: number | undefined;
  for (const point of points) {
    // Nobody knows of which day that is.
    const isLeft = before === undefined && point.at <= start;
    const name = dayOf(hass, new Date(point.at));
    const last = days.at(-1);
    if (!isLeft && last?.name === name) last.points.push(point);
    else if (!isLeft) days.push({ name, before, points: [point] });
    before = point.value;
  }
  return days;
}

/** Where a counter begins anew on a day; -1 where it only goes on. */
const fallOf = ({ before, points }: Day): number =>
  points.findIndex(({ value }, index) => {
    const last = index === 0 ? before : points[index - 1]!.value;
    return last !== undefined && value < last;
  });

/** How much was added on a day to a counter that goes on. */
const addedOn = ({ before = 0, points }: Day): number =>
  points.reduce(
    ({ last, total }, { value }) => ({
      last: value,
      total: total + (value < last ? value : value - last),
    }),
    { last: before, total: 0 },
  ).total;

const hourFormats = new Map<string | undefined, Intl.DateTimeFormat>();

function hourAt(hass: HomeAssistant, at: number): number {
  const timeZone = hass.config?.time_zone;
  const format =
    hourFormats.get(timeZone) ??
    new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone });
  hourFormats.set(timeZone, format);
  return Number(format.format(at));
}

export interface DailyTotals {
  /** By the day at home, only where there is more than nothing. */
  days: ReadonlyMap<string, number>;
  /** Whether the counter starts from zero every day. */
  isRestarting: boolean;
}

/**
 * What a counter reached on each day at home. One that starts from zero every day says so with its
 * highest value, and what it still had of the day before does not count. One that never does, such
 * as all steps since a phone was switched on, says so with what was added.
 */
export function dailyTotals(hass: HomeAssistant, past: Past): DailyTotals {
  const all = daysOf(hass, past);
  const nights = all.filter(({ before }) => before !== undefined && before > 0);
  const falls = nights.filter((day) => fallOf(day) >= 0);
  const isRestarting = nights.length < MIN_NIGHTS || falls.length * 4 > nights.length;
  const days = new Map<string, number>();
  const reach = (day: string, value: number): void => {
    if (value > 0) days.set(day, Math.max(value, days.get(day) ?? 0));
  };
  for (const day of all) {
    const { name, before, points } = day;
    if (!isRestarting) {
      // Of its first day, nobody knows where it began.
      if (before !== undefined) reach(name, addedOn(day));
      continue;
    }
    const fall = fallOf(day);
    const isLate = ({ at }: Point, index: number): boolean => {
      if (before === undefined || before === 0) return false;
      return fall < 0 ? hourAt(hass, at) < LATE_HOURS : index < fall;
    };
    for (const [index, point] of points.entries())
      reach(isLate(point, index) ? daysAfter(name, -1) : name, point.value);
  }
  return { days, isRestarting };
}
