import { asTitle, languageOf, t } from "../i18n";
import { formatTime } from "../state";
import type { HomeAssistant } from "../types";
import { DAYS } from "./event-store";
import {
  compare,
  dayOf,
  daysAfter,
  formatDay,
  groupsOf,
  isOver,
  PAGE_DAYS,
  withoutCounters,
  withoutRepeats,
  type CalendarEvent,
} from "./events";
import type { Span } from "./feed";

/** What a view shows, and what is asked for it: nothing where the usual days are enough. */
export interface Period {
  shown: Span;
  asked: Span | undefined;
}

const WEEK = 7;
/** So many that every month fits, wherever its weeks begin. */
const GRID_DAYS = 6 * WEEK;
const DAY_MS = 24 * 60 * 60_000;
const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const MONDAY = 1;

/** The seven days that are `offset` pages away from the one that begins today. */
export function agendaOf(today: string, offset: number): Period {
  const first = daysAfter(today, offset * PAGE_DAYS);
  // More than is shown, because only then a calendar can be told to only count.
  const asked = offset === 0 ? undefined : { first, end: daysAfter(first, DAYS) };
  return { shown: { first, end: daysAfter(first, PAGE_DAYS) }, asked };
}

/** The weeks around the month that is `offset` months away from today, and its first day. */
export function monthOf(
  today: string,
  offset: number,
  firstWeekday: number,
): Period & { month: string } {
  const [year, month] = today.split("-").map(Number) as [number, number];
  const start = new Date(Date.UTC(year, month - 1 + offset, 1)).toISOString().slice(0, 10);
  const before = (new Date(start).getUTCDay() - firstWeekday + WEEK) % WEEK;
  const first = daysAfter(start, -before);
  const span = { first, end: daysAfter(first, GRID_DAYS) };
  return { shown: span, asked: span, month: start };
}

/** Which page of the agenda has the day. */
export const agendaOffset = (today: string, day: string): number =>
  Math.floor((Date.parse(day) - Date.parse(today)) / DAY_MS / PAGE_DAYS);

export function monthOffset(today: string, day: string): number {
  const [from, to] = [today, day].map((each) => {
    const [year, month] = each.split("-").map(Number) as [number, number];
    return year * 12 + month;
  }) as [number, number];
  return to - from;
}

export const isIn = ({ first, end }: Span, day: string): boolean => first <= day && day < end;

export const isSameMonth = (a: string, b: string): boolean => a.slice(0, 7) === b.slice(0, 7);

export const daysOf = ({ first, end }: Span): string[] =>
  Array.from({ length: (Date.parse(end) - Date.parse(first)) / DAY_MS }, (_, index) =>
    daysAfter(first, index),
  );

/** With which day a week begins, from 0 for Sunday: as in the profile, else in the language. */
export function firstWeekday({ locale }: Pick<HomeAssistant, "locale">): number {
  const chosen = WEEKDAYS.indexOf(locale?.first_weekday ?? "");
  if (chosen >= 0) return chosen;
  // Not every browser knows it, and older ones have it as a value.
  type WithWeek = Intl.Locale & {
    getWeekInfo?: () => { firstDay: number };
    weekInfo?: { firstDay: number };
  };
  try {
    const language = new Intl.Locale(locale?.language ?? "") as WithWeek;
    const week = language.getWeekInfo?.() ?? language.weekInfo;
    return week ? week.firstDay % WEEK : MONDAY;
  } catch {
    // Not a language tag.
    return MONDAY;
  }
}

/** The first and the last day an event takes. Its end is not part of it, also when that is midnight. */
export function daysOfEvent(hass: HomeAssistant, event: CalendarEvent): [string, string] {
  if (event.isAllDay)
    return [event.start, event.end > event.start ? daysAfter(event.end, -1) : event.start];
  const [start, end] = [Date.parse(event.start), Date.parse(event.end)];
  const first = dayOf(hass, new Date(start));
  return [first, end > start ? dayOf(hass, new Date(end - 1)) : first];
}

interface Choice {
  /** The calendars that are switched off. */
  hidden: ReadonlySet<string>;
  /** The calendars that also show events that only count. */
  chosen: ReadonlySet<string>;
  /** Leaves out what is over at this time. */
  now?: Date;
}

/** The events of each day that has one: those that take all of it first, then by begin. */
export function eventsByDay(
  hass: HomeAssistant,
  events: CalendarEvent[],
  span: Span,
  { hidden, chosen, now }: Choice,
): Map<string, CalendarEvent[]> {
  // All that was asked for tells whether a calendar only counts, not only what is shown.
  const counting = withoutCounters(
    events.filter(({ calendar }) => !hidden.has(calendar)),
    chosen,
  ).filter((event) => !now || !isOver(hass, event, now));
  // Only what also ends together is the same, or the longer one would be missing. The end of an
  // all-day event can be written in two ways, and that of the others with any time zone.
  const endOf = (event: CalendarEvent): string | number =>
    event.isAllDay ? daysOfEvent(hass, event)[1] : Date.parse(event.end);
  const single = groupsOf(counting, endOf).flatMap((together) => withoutRepeats(hass, together));
  const placed = single.map((event) => ({ event, days: daysOfEvent(hass, event) }));
  const byDay = new Map<string, CalendarEvent[]>();
  for (const day of daysOf(span)) {
    const ofDay = placed
      .filter(({ days: [first, last] }) => first <= day && day <= last)
      .map(({ event, days }) => ({
        event,
        isWhole: takesWholeDay(event, days, day),
        start: Date.parse(event.start),
      }))
      .sort((a, b) => Number(b.isWhole) - Number(a.isWhole) || compare(a.start, b.start))
      .map(({ event }) => event);
    if (ofDay.length > 0) byDay.set(day, ofDay);
  }
  return byDay;
}

const takesWholeDay = (
  { isAllDay }: CalendarEvent,
  [first, last]: [string, string],
  day: string,
): boolean => isAllDay || (first < day && day < last);

/** From when until when an event goes on one of its days. */
export function timeOnDay(hass: HomeAssistant, event: CalendarEvent, day: string): string {
  const days = daysOfEvent(hass, event);
  if (takesWholeDay(event, days, day)) return t(hass, "all_day");
  const [start, end] = timesOf(hass, event);
  const [first, last] = days;
  if (first === last) return start === end ? start : t(hass, "from_to", { start, end });
  return day === first
    ? t(hass, "from_time", { time: start })
    : t(hass, "until_time", { time: end });
}

/** Begin and end; a time such as "8:00 AM" stays on one line. */
const timesOf = (hass: HomeAssistant, { start, end }: CalendarEvent): [string, string] => {
  const timeOf = (point: string): string =>
    formatTime(hass, new Date(point)).replace(/\s/g, "\u00a0");
  return [timeOf(start), timeOf(end)];
};

export const isRunning = ({ isAllDay, start, end }: CalendarEvent, now: Date): boolean =>
  !isAllDay && Date.parse(start) <= now.getTime() && now.getTime() < Date.parse(end);

const FULL_DATE = { weekday: "long", day: "numeric", month: "long", year: "numeric" } as const;
const SHORT_DATE = { weekday: "short", day: "numeric", month: "short", year: "numeric" } as const;

/** When an event is, with its whole date, on one line or two. */
export function datesOfEvent(hass: HomeAssistant, event: CalendarEvent): string[] {
  const [first, last] = daysOfEvent(hass, event);
  if (first === last)
    return [asTitle(formatDay(hass, first, FULL_DATE)), timeOnDay(hass, event, first)];
  const dateOf = (day: string): string => asTitle(formatDay(hass, day, SHORT_DATE));
  if (event.isAllDay)
    return [t(hass, "from_to", { start: dateOf(first), end: dateOf(last) }), t(hass, "all_day")];
  const [startTime, endTime] = timesOf(hass, event);
  // Midnight belongs to the day after, on which nothing of the event is left.
  const endDay = dayOf(hass, new Date(event.end));
  const start = t(hass, "day_and_time", { day: dateOf(first), time: startTime });
  const end = t(hass, "day_and_time", { day: dateOf(endDay), time: endTime });
  return [t(hass, "from_to", { start, end })];
}

/** "30 Dec – 5 Jan", with the year where it is not this one. */
export function wordsOfSpan(hass: HomeAssistant, { first, end }: Span, today: string): string {
  const last = daysAfter(end, -1);
  const isThisYear = [first, last].every((day) => day.slice(0, 4) === today.slice(0, 4));
  return new Intl.DateTimeFormat(languageOf(hass), {
    day: "numeric",
    month: "short",
    year: isThisYear ? undefined : "numeric",
    timeZone: "UTC",
  }).formatRange(Date.parse(first), Date.parse(last));
}

export const wordsOfMonth = (hass: HomeAssistant, month: string): string =>
  asTitle(formatDay(hass, month, { month: "long", year: "numeric" }));

export const wordsOfDay = (hass: HomeAssistant, day: string): string =>
  asTitle(formatDay(hass, day, { weekday: "long", day: "numeric", month: "long" }));
