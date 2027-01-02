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
/** Before this hour, a value can still be all of the day before, sent late. */
const NOON = 12;
/** Until this hour, a counter that is read often has told more than what is left of yesterday. */
const AFTERNOON = 15;
/** So many days that only go on, before a counter passes for one that never starts anew. */
const MIN_CARRIED = 3;
/** Nobody walks that much twice in a week, so a counter with more has run for longer than a day. */
const MAX_DAILY_STEPS = 50_000;
const MIN_HUGE = 2;
/** Up to this part of the value before is small: the counter began anew. */
const SMALL = 0.5;
/** A correction takes away less than what this leaves. */
const CORRECTED = 0.9;
/** So far both readings of a day may differ, by a correction or by what came right after midnight. */
const AGREED = 0.01;
/** What the falls of a week weigh together. Two small ones can be those of a phone started twice. */
const MIN_WEIGHT = 3;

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

export interface CounterHints {
  /** Whether the sensor itself says that it starts anew every day. */
  isDaily?: boolean;
  /** Whether its key says so, which its past can still contradict. */
  isNamedDaily?: boolean;
  /** More than this is no total of a day. */
  most?: number;
}

/** Where a value falls by more than a correction does; the first one is compared with the night. */
const dropsIn = (day: Day): { index: number; isMiddling: boolean; isZero: boolean }[] =>
  day.points.flatMap(({ value }, index) => {
    const last = lastOf(day, index);
    if (last === undefined || last <= 0 || value >= last * CORRECTED) return [];
    return [{ index, isMiddling: !isSmall(value, last), isZero: value === 0 }];
  });

/**
 * Whether a day only went on from the evening before. By the afternoon, a counter that starts every
 * day would have fallen, or would have to be above all of yesterday already at the second value.
 */
function isCarried(hass: HomeAssistant, day: Day): boolean {
  const { before, beforeAt, points } = day;
  if (before === undefined || before <= 0 || isAfterSilence(hass, day)) return false;
  if (hourAt(hass, beforeAt) < NOON) return false;
  // A phone that is started later on the day went on as well until then.
  const end = dropsIn(day)[0]?.index ?? points.length;
  const early = points.slice(0, end).filter(({ at }) => {
    const hour = hourAt(hass, at);
    return hour >= LATE_HOURS && hour < AFTERNOON;
  });
  return early.length >= 2 && early.at(-1)!.at - early[0]!.at >= HOUR;
}

type Counting = "daily" | "since a start" | "unsure";

/**
 * What a counter is. One that runs since a start falls only when it starts anew, and then to almost
 * nothing. So a fall to more than half of the value, or to zero at midnight, weighs double for one
 * that starts every day. A phone can be started several times in a week, so small falls alone have
 * to be many.
 */
function countingOf(hass: HomeAssistant, all: Day[], most = MAX_DAILY_STEPS): Counting {
  const nights = all.filter(({ before }) => before !== undefined && before > 0);
  const carried = new Set(nights.filter((day) => isCarried(hass, day)));
  let [middling, weight] = [0, 0];
  for (const day of nights) {
    const drops = dropsIn(day);
    const [first] = drops;
    if (!first) continue;
    const isMiddling = drops.some((drop) => drop.isMiddling);
    // After a morning that only went on, it was started during the day.
    if (!isMiddling && carried.has(day)) continue;
    const isMidnight = first.isZero && hourAt(hass, day.points[first.index]!.at) < LATE_HOURS;
    middling += Number(isMiddling);
    weight += isMiddling || isMidnight ? 2 : 1;
  }
  const huge = all.filter(({ points }) => points.some(({ value }) => value >= most)).length;
  const fitsDaily = carried.size === 0 || (middling >= 2 && carried.size * 3 <= weight);
  if (weight >= MIN_WEIGHT && fitsDaily) return huge >= MIN_HUGE ? "unsure" : "daily";
  if (huge >= MIN_HUGE) return "since a start";
  return carried.size >= MIN_CARRIED && middling === 0 && weight <= carried.size
    ? "since a start"
    : "unsure";
}

/**
 * What a counter reached on each day at home. One that starts from zero every day says so with its
 * highest value, and what it still had of the day before does not count. One that runs since a
 * start, such as all steps since a phone was switched on, says so with what was added. While its
 * past does not tell which one it is, only a day counts that is the same in both readings.
 */
export function dailyTotals(
  hass: HomeAssistant,
  past: Past,
  hints: CounterHints = {},
): DailyTotals {
  const all = daysOf(hass, past);
  const counting = hints.isDaily ? "daily" : countingOf(hass, all, hints.most);
  if (hints.isNamedDaily && counting === "since a start") return unclearIn(all);
  if (counting === "daily" || hints.isNamedDaily) {
    // What was there when a sensor came can be that of any day.
    const isNew = all.length === 1 && all[0]!.before === undefined && all[0]!.points[0]!.value > 0;
    return isNew ? { ...unclearIn(all), first: all[0]!.name } : reachedIn(hass, all);
  }
  const added = addedIn(hass, all, past.start, counting === "unsure");
  return counting === "unsure" ? agreed(reachedIn(hass, all), added) : added;
}

const unclearIn = (all: Day[]): DailyTotals => ({
  days: new Map(),
  unclear: new Set(all.map(({ name }) => name)),
  isRestarting: false,
});

/** What both readings say. Of a correction, the one counts that follows it. */
function agreed(reached: DailyTotals, added: DailyTotals): DailyTotals {
  const days = new Map<string, number>();
  const unclear = new Set([...reached.unclear, ...added.unclear]);
  for (const name of new Set([...reached.days.keys(), ...added.days.keys()])) {
    const [high, sum] = [reached.days.get(name), added.days.get(name)];
    const isAgreed =
      !unclear.has(name) &&
      high !== undefined &&
      sum !== undefined &&
      Math.abs(high - sum) <= high * AGREED;
    if (isAgreed) days.set(name, sum);
    else unclear.add(name);
  }
  return { ...added, days, unclear };
}

/** Where the values of the day begin, and not what is left of the day before; -1 if none fell. */
function beginOf(hass: HomeAssistant, day: Day): number {
  const fall = fallOf(hass, day);
  if (fall >= 0) return fall;
  // What came in the morning and was higher than all that followed was that of yesterday.
  const drop = dropsIn(day)[0]?.index ?? -1;
  return drop > 0 && hourAt(hass, day.points[drop - 1]!.at) < NOON ? drop : -1;
}

/**
 * The days of a counter that starts from zero each day. One value in the morning can be all of
 * yesterday that was sent late, or what there is of today, and what came after it is not known.
 */
function reachedIn(hass: HomeAssistant, all: Day[]): DailyTotals {
  const days = new Map<string, number>();
  const unclear = new Set<string>();
  const add = (name: string, value: number): void => {
    if (value > 0) days.set(name, Math.max(value, days.get(name) ?? 0));
  };
  for (const [index, day] of all.entries()) {
    const { name, before, beforeAt, points } = day;
    const yesterday = daysAfter(name, -1);
    const hasBefore = before !== undefined && before > 0;
    const begin = hasBefore ? beginOf(hass, day) : 0;
    // What is late then can be that of any day of the silence.
    const isOfSeveral = isAfterSilence(hass, day);
    const isMorning = (at: number): boolean => {
      const hour = hourAt(hass, at);
      return hour >= LATE_HOURS && hour < NOON;
    };
    // After a morning without anything since, even a fall does not tell of which day it is.
    const wasOnlyMorning = hasBefore && !isOfSeveral && isMorning(beforeAt);
    let isSure = false;
    for (const [place, { at, value }] of points.entries()) {
      const isLate = begin < 0 ? hourAt(hass, at) < LATE_HOURS : place < begin;
      if (isLate) {
        if (!isOfSeveral) add(yesterday, value);
        continue;
      }
      const isOpen =
        isMorning(at) && (begin < 0 || (begin === place && place === 0 && wasOnlyMorning));
      if (isOpen) continue;
      if (value > 0) isSure = true;
      add(name, value);
    }
    const next = all[index + 1];
    const last = points.at(-1)!;
    // It was read next on the following day, so nobody knows what the rest of this day added.
    const isCut =
      next?.name === daysAfter(name, 1) &&
      isMorning(last.at) &&
      hourAt(hass, next.points[0]!.at) >= LATE_HOURS &&
      !(next.before !== undefined && beginOf(hass, next) > 0);
    if (isCut || (!isSure && points.some(({ at, value }) => value > 0 && isMorning(at)))) {
      unclear.add(name);
      if (isCut) days.delete(name);
    }
  }
  for (const name of unclear) days.delete(name);
  return { days, unclear, isRestarting: true };
}

/** Less than before, but by more than a correction and not by enough for a start. */
const isDoubtful = (value: number, last: number | undefined): boolean =>
  last !== undefined && value < last * (1 - AGREED) && !isSmall(value, last);

/** `isNew`: it can also be one that starts from zero every day. */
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
    if (points.some(({ value }, index) => isDoubtful(value, lastOf(day, index)))) unclear.add(name);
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
