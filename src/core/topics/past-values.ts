/**
 * What the past of a sensor says: since when it has its value, and what it reached on each day. Home
 * Assistant renews the times of a state when it starts, so a value counts as new only when it is
 * another one.
 */
import { isRecord } from "../config";
import type { HomeAssistant } from "../types";
import { dayOf, daysAfter, homeTime } from "./events";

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

const HOUR = 3_600_000;
/** The last time that a date can have. */
const MAX_TIME = 8.64e15 - HOUR;
/** A device that syncs so many hours after midnight can still tell of the day before. */
const LATE_HOURS = 3;
/** Converted into another unit, the same value differs a little. */
const TOLERANCE = 5e-4;
/** So many nights without a fall, before a counter passes for one that never starts anew. */
const MIN_NIGHTS = 3;
/** Up to this part of the value before is small: the counter began anew. */
const SMALL = 0.5;
/** A correction takes away less than what this leaves. */
const CORRECTED = 0.9;
/** One fall alone can be that of a phone that was switched off and on. */
const MIN_FALLS = 2;

/** Whole numbers, such as steps and points in time, are the same or not. */
export const isSame = (a: number, b: number): boolean =>
  Number.isInteger(a) && Number.isInteger(b)
    ? a === b
    : Math.abs(a - b) <= Math.max(Math.abs(a), Math.abs(b)) * TOLERANCE;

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

interface Row {
  at: number;
  low: number;
  high: number;
}

/**
 * When the values of a row count from. Statistics by the hour begin at the full hour in UTC, so where
 * the clocks differ by a part of an hour, one row runs across midnight at home. Its last value is of
 * the new day. What was added in its part before midnight is not known, so the day before keeps what
 * it had at the last full hour.
 */
function startOfRow(hass: HomeAssistant, start: number): number {
  const day = dayOf(hass, new Date(start + HOUR - 1));
  return dayOf(hass, new Date(start)) === day ? start : homeTime(hass, day).getTime();
}

function rowOf(
  hass: HomeAssistant,
  { start, state, min, max }: Record<string, unknown>,
  since: number,
): Row[] {
  const begin = Number(start);
  // An invalid time is no date.
  const at = Math.abs(begin) <= MAX_TIME ? Math.max(startOfRow(hass, begin), since) : NaN;
  const high = typeof state === "number" ? state : max;
  if (!Number.isFinite(at) || typeof high !== "number") return [];
  return [{ at, high, low: high !== state && typeof min === "number" ? min : high }];
}

const isOne = ({ low, high }: Row): boolean => isSame(low, high);

/**
 * From the statistics, by the hour or by the day. A counter has its last value of each, everything
 * else what it was between, and the next one tells where it ended.
 */
export function pastOfStatistics(hass: HomeAssistant, rows: unknown, start: number): Past {
  const all = rowsOf(rows).flatMap((row) => rowOf(hass, row, start));
  const points: Point[] = [];
  for (const [index, row] of all.entries()) {
    const { at, low, high } = row;
    const next = all[index + 1];
    const last = points.at(-1)?.value;
    if (isOne(row)) points.push({ at, value: high });
    else {
      const hasFallen = last !== undefined && low < last && !isSame(low, last);
      // Where the next one goes on from the highest, that came after the fall.
      const isHighLast = next !== undefined && !isSame(next.low, low) && next.low >= high;
      if (!hasFallen) points.push({ at, value: high });
      else if (isHighLast) points.push({ at, value: low }, { at, value: high });
      // Without a next one, nobody knows on which side of the fall the highest was.
      else if (next && high > last) points.push({ at, value: high }, { at, value: low });
      else points.push({ at, value: low });
      if (next && isOne(next)) points.push({ at, value: next.high });
    }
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
  /** Since when it was there; for what was there before anybody looked, just before that. */
  beforeAt: number;
  points: Point[];
}

function daysOf(hass: HomeAssistant, { start, points }: Past): Day[] {
  const days: Day[] = [];
  let before: number | undefined;
  let beforeAt = start;
  for (const point of points) {
    // Nobody knows of which day that is.
    const isLeft = before === undefined && point.at <= start;
    const name = dayOf(hass, new Date(point.at));
    const last = days.at(-1);
    if (!isLeft && last?.name === name) last.points.push(point);
    else if (!isLeft) days.push({ name, before, beforeAt, points: [point] });
    before = point.value;
    beforeAt = isLeft ? start - 1 : point.at;
  }
  return days;
}

const hourFormats = new Map<string | undefined, Intl.DateTimeFormat>();

function hourAt(hass: HomeAssistant, at: number): number {
  const timeZone = hass.config?.time_zone;
  const format =
    hourFormats.get(timeZone) ??
    new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone });
  hourFormats.set(timeZone, format);
  return Number(format.format(at));
}

/** What a counter had before one of the values of a day. */
const lastOf = ({ before, points }: Day, index: number): number | undefined =>
  index === 0 ? before : points[index - 1]!.value;

/** Whether nothing was known for a whole day or longer before the values of a day. */
const isAfterSilence = (hass: HomeAssistant, { name, before, beforeAt }: Day): boolean =>
  before !== undefined && before > 0 && dayOf(hass, new Date(beforeAt)) < daysAfter(name, -1);

const isSmall = (value: number, last: number): boolean => value < last && value <= last * SMALL;

/**
 * Where a counter begins anew on a day; -1 where it only goes on or is corrected. During the day only
 * a small value says so. The first one after the night can be higher, because a device that is
 * synchronised late has many steps by then.
 */
const fallOf = (hass: HomeAssistant, day: Day): number =>
  day.points.findIndex(({ value }, index) => {
    const last = lastOf(day, index);
    if (last === undefined || value >= last * CORRECTED) return false;
    const isFirst = index === 0 || hourAt(hass, day.points[index - 1]!.at) < LATE_HOURS;
    return isFirst || isSmall(value, last);
  });

export interface DailyTotals {
  /** By the day at home, only where there is more than nothing. */
  days: ReadonlyMap<string, number>;
  /** Days with values of which nobody knows how much of them came on that day. */
  unclear: ReadonlySet<string>;
  /** The one among them on which the counter was there for the first time. */
  first?: string;
  /** Whether the counter is known to start from zero every day. */
  isRestarting: boolean;
}

/**
 * What a counter reached on each day at home. One that starts from zero every day says so with its
 * highest value, and what it still had of the day before does not count. Every other one says so
 * with what was added: it can be one that never starts anew, such as all steps since a phone was
 * switched on, and its value alone is never that of a day.
 */
export function dailyTotals(hass: HomeAssistant, past: Past): DailyTotals {
  const all = daysOf(hass, past);
  const nights = all.filter(({ before }) => before !== undefined && before > 0);
  const falls = nights.filter((day) => fallOf(hass, day) >= 0);
  return falls.length >= MIN_FALLS && falls.length * 2 >= nights.length
    ? reachedIn(hass, all)
    : addedIn(hass, all, past.start, nights.length < MIN_NIGHTS);
}

function reachedIn(hass: HomeAssistant, all: Day[]): DailyTotals {
  const days = new Map<string, number>();
  for (const day of all) {
    const { name, before, points } = day;
    const fall = fallOf(hass, day);
    const isLate = ({ at }: Point, index: number): boolean => {
      if (before === undefined || before === 0) return false;
      return fall < 0 ? hourAt(hass, at) < LATE_HOURS : index < fall;
    };
    // What is late then can be that of any day of the silence.
    const isOfSeveral = isAfterSilence(hass, day);
    for (const [index, point] of points.entries()) {
      if (isOfSeveral && isLate(point, index)) continue;
      const to = isLate(point, index) ? daysAfter(name, -1) : name;
      if (point.value > 0) days.set(to, Math.max(point.value, days.get(to) ?? 0));
    }
  }
  return { days, unclear: new Set(), isRestarting: true };
}

/** `isNew`: it may still turn out to start from zero every day. */
function addedIn(hass: HomeAssistant, all: Day[], start: number, isNew: boolean): DailyTotals {
  const days = new Map<string, number>();
  const unclear = new Set<string>();
  let first: string | undefined;
  for (const day of all) {
    const { name, before, points } = day;
    const fall = fallOf(hass, day);
    const isFirst = before === undefined && points[0]!.value > 0;
    if (isFirst) first = name;
    // What was added since several days ago is not that of the last one.
    const isOfSeveral = fall !== 0 && isAfterSilence(hass, day);
    if (isFirst || isOfSeveral) {
      unclear.add(name);
      continue;
    }
    // It may have begun anew or have lost a part: both are possible, so the day has no number.
    if (fall >= 0 && !isSmall(points[fall]!.value, lastOf(day, fall)!)) unclear.add(name);
    let last = before ?? 0;
    for (const [index, { at, value }] of points.entries()) {
      // A correction takes away what was too much.
      const added = isSmall(value, last) ? value : value - last;
      last = value;
      const isLate =
        before !== undefined &&
        before > 0 &&
        (fall < 0 ? isNew : index < fall) &&
        hourAt(hass, at) < LATE_HOURS;
      const to = isLate ? daysAfter(name, -1) : name;
      const isKnown = !unclear.has(to) && to >= dayOf(hass, new Date(start));
      if (isKnown) days.set(to, added + (days.get(to) ?? 0));
    }
  }
  for (const [name, total] of days) if (total <= 0) days.delete(name);
  return { days, unclear, ...(first !== undefined && { first }), isRestarting: false };
}
