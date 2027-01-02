import { asTitle, languageOf, t } from "../i18n";
import { friendlyName } from "../names";
import { formatTime } from "../state";
import type { HomeAssistant } from "../types";

export interface CalendarEvent {
  calendar: string;
  title: string;
  /** A day such as "2026-12-29" if it takes all day, else a point in time in ISO format. */
  start: string;
  /** Not part of the event any more, also when it is a day. */
  end: string;
  isAllDay: boolean;
  /** Text from outside, to be shown as it is. */
  location?: string;
  description?: string;
}

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
/** So many days the agenda shows at once, and the header looks ahead. */
export const PAGE_DAYS = 7;
/** From so many events on, a calendar can be told to only count. */
const MIN_COUNTED = 3;
const HOLIDAYS = "holiday";
const DATE = /^\d{4}-\d{2}-\d{2}$/;
/** Without an offset, nobody knows which point in time is meant. */
const DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}.*(Z|[+-]\d{2}:\d{2})$/;

const fieldsOf = (value: unknown): Record<string, unknown> =>
  Object(value) as Record<string, unknown>;

/** What Home Assistant sent, unless it cannot be read; dates are text, `{date}` or `{dateTime}`. */
export function toEvent(calendar: string, raw: unknown): CalendarEvent | undefined {
  const { summary, ...fields } = fieldsOf(raw);
  const title = textOf(summary);
  const [location, description] = [textOf(fields.location), textOf(fields.description)];
  const [start, end] = [fields.start, fields.end].map((value) => {
    const { date, dateTime } = fieldsOf(value);
    const text = date ?? dateTime ?? value;
    return typeof text === "string" ? text : "";
  }) as [string, string];
  const isAllDay = isDay(start) && isDay(end);
  if (title === "" || !(isAllDay || (isTime(start) && isTime(end)))) return undefined;
  return {
    calendar,
    title,
    start,
    end,
    isAllDay,
    ...(location && { location }),
    ...(description && { description }),
  };
}

const textOf = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

export const isDay = (text: string): boolean =>
  DATE.test(text) && !Number.isNaN(Date.parse(text)) && daysAfter(text, 0) === text;

export const isTime = (text: string): boolean =>
  DATE_TIME.test(text) && !Number.isNaN(Date.parse(text));

/** The next event as the attributes of a calendar tell it, whose times are those of the home. */
export function nextEventOf(hass: HomeAssistant, calendar: string): CalendarEvent | undefined {
  const { message, start_time, end_time, all_day } = hass.states[calendar]?.attributes ?? {};
  const [start, end] = [start_time, end_time].map((value) => {
    const [day = "", time = ""] = String(value).split(" ");
    if (all_day === true || !isTime(`${day}T${time}Z`)) return day;
    return homeTime(hass, day, time).toISOString();
  });
  return toEvent(calendar, { summary: message, start, end });
}

/**
 * Whether a calendar only counts, such as the weeks of the year, by all its events of 28 days. A
 * title that comes again does not count: it is a "Bin 240 l" every week.
 */
export const onlyCounts = (events: CalendarEvent[]): boolean =>
  events.length >= MIN_COUNTED &&
  events.every(({ title, isAllDay }) => isAllDay && /\p{Nd}/u.test(title)) &&
  new Set(events.map(({ title }) => title)).size === events.length &&
  new Set(events.map(({ title }) => title.replace(/\p{Nd}+/gu, ""))).size === 1;

const NONE: ReadonlySet<string> = new Set();

/** Leaves out calendars that only count, unless they are `chosen` by the user. */
export const withoutCounters = (
  events: CalendarEvent[],
  chosen: ReadonlySet<string>,
): CalendarEvent[] =>
  groupsOf(events, ({ calendar }) => calendar)
    .filter((ofCalendar) => chosen.has(ofCalendar[0]!.calendar) || !onlyCounts(ofCalendar))
    .flat();

export function isOver(
  hass: HomeAssistant,
  { isAllDay, start, end }: CalendarEvent,
  now: Date,
): boolean {
  const today = dayOf(hass, now);
  return isAllDay ? end <= today && start < today : Date.parse(end) <= now.getTime();
}

/**
 * The events that count and are not over, by day; within a day all-day ones first, then by time.
 * Of a calendar that is `chosen` by the user, all count.
 */
export function upcoming(
  hass: HomeAssistant,
  events: CalendarEvent[],
  now: Date,
  chosen: ReadonlySet<string> = NONE,
): CalendarEvent[] {
  return withoutRepeats(
    hass,
    withoutCounters(events, chosen).filter((event) => !isOver(hass, event, now)),
  )
    .map((event) => ({
      event,
      day: dayOfEvent(hass, event, now),
      time: event.isAllDay ? -Infinity : Date.parse(event.start),
    }))
    .sort((a, b) => compare(a.day, b.day) || compare(a.time, b.time))
    .map(({ event }) => event);
}

/** The three for the home view: those with a time win over all-day ones, and these over holidays. */
export function nextThree(
  hass: HomeAssistant,
  events: CalendarEvent[],
  now: Date,
  chosen?: ReadonlySet<string>,
): CalendarEvent[] {
  const inOrder = upcoming(hass, events, now, chosen);
  const next = byRank(hass, inOrder, now).slice(0, 3);
  return inOrder.filter((event) => next.includes(event));
}

/** The one beside the date, which looks as far ahead as the page. */
export function nextOne(
  hass: HomeAssistant,
  events: CalendarEvent[],
  now: Date,
  chosen?: ReadonlySet<string>,
): CalendarEvent | undefined {
  const [next] = byRank(hass, upcoming(hass, events, now, chosen), now);
  const isNear = next && dayOfEvent(hass, next, now) < daysAfter(dayOf(hass, now), PAGE_DAYS);
  return isNear ? next : undefined;
}

/** By day; within a day those with a time first, then all-day ones, then holidays. */
function byRank(hass: HomeAssistant, inOrder: CalendarEvent[], now: Date): CalendarEvent[] {
  const rankOf = (event: CalendarEvent): number =>
    isHoliday(hass, event) ? 2 : Number(event.isAllDay);
  return inOrder
    .map((event) => ({ event, day: dayOfEvent(hass, event, now), rank: rankOf(event) }))
    .sort((a, b) => compare(a.day, b.day) || a.rank - b.rank)
    .map(({ event }) => event);
}

const isHoliday = (hass: HomeAssistant, { calendar }: CalendarEvent): boolean =>
  hass.entities[calendar]?.platform === HOLIDAYS;

export const compare = <T extends string | number>(a: T, b: T): number =>
  a < b ? -1 : a > b ? 1 : 0;

export function groupsOf(
  events: CalendarEvent[],
  keyOf: (event: CalendarEvent) => string | number,
): CalendarEvent[][] {
  const groups = new Map<string | number, CalendarEvent[]>();
  for (const event of events) {
    const key = keyOf(event);
    groups.set(key, [...(groups.get(key) ?? []), event]);
  }
  return [...groups.values()];
}

/** Whether a title says the same as a longer one that goes on after a word, such as "New Year". */
const isShortFor = (title: string, longer: string): boolean =>
  longer.startsWith(title) && !/^[\p{L}\p{M}\p{N}]/u.test(longer.slice(title.length));

/**
 * Whether two events that start together are one. Titles that only begin alike can be two events
 * of one's own ("Meeting", "Meeting Anna"), so that is enough only for a holiday, which another
 * calendar may have under a shorter or longer name.
 */
function isSameEvent(hass: HomeAssistant, a: CalendarEvent, b: CalendarEvent): boolean {
  if (a.title === b.title) return true;
  return (
    a.isAllDay &&
    a.calendar !== b.calendar &&
    (isHoliday(hass, a) || isHoliday(hass, b)) &&
    (isShortFor(a.title, b.title) || isShortFor(b.title, a.title))
  );
}

/**
 * One event for all that are the same, with the fullest title, and rather one's own than a holiday.
 * It takes over the place and description it does not have itself.
 */
export function withoutRepeats(hass: HomeAssistant, events: CalendarEvent[]): CalendarEvent[] {
  // Decides every case, so that the order of the calendars does not matter.
  const byWorth = (a: CalendarEvent, b: CalendarEvent): number =>
    b.title.length - a.title.length ||
    Number(isHoliday(hass, a)) - Number(isHoliday(hass, b)) ||
    compare(a.calendar, b.calendar) ||
    compare(a.title, b.title);
  return groupsOf(events, ({ isAllDay, start }) => (isAllDay ? start : Date.parse(start))).flatMap(
    (together) => {
      const same: CalendarEvent[][] = [];
      for (const event of [...together].sort(byWorth)) {
        // With each of them, so that a holiday does not join two events that are not the same.
        const known = same.find((group) => group.every((other) => isSameEvent(hass, other, event)));
        if (known) known.push(event);
        else same.push([event]);
      }
      return same.map((group) => {
        const own = group.find((event) => !isHoliday(hass, event)) ?? group[0]!;
        const { location } = group.find((event) => event.location) ?? {};
        const { description } = group.find((event) => event.description) ?? {};
        return {
          ...(location && { location }),
          ...(description && { description }),
          ...own,
          title: group[0]!.title,
        };
      });
    },
  );
}

/** One per time zone: creating them is slow, and every event of a month needs its day. */
const dayFormats = new Map<string | undefined, Intl.DateTimeFormat>();

/** The day at home, such as "2026-12-29", wherever the browser is. */
export function dayOf(hass: HomeAssistant, date: Date): string {
  const timeZone = hass.config?.time_zone;
  const format = dayFormats.get(timeZone) ?? new Intl.DateTimeFormat("en-CA", { timeZone });
  dayFormats.set(timeZone, format);
  return format.format(date);
}

/** The day an event belongs to: that of its start, or today once it has begun. */
export function dayOfEvent(hass: HomeAssistant, event: CalendarEvent, now: Date): string {
  const start = event.isAllDay ? event.start : dayOf(hass, new Date(event.start));
  const today = dayOf(hass, now);
  return start < today ? today : start;
}

/** Counts in UTC, where every day has 24 hours. */
export const daysAfter = (day: string, count: number): string =>
  new Date(Date.parse(day) + count * DAY).toISOString().slice(0, 10);

/** The point in time at which clocks at home show `time` on `day`; without a time, its beginning. */
export function homeTime(hass: HomeAssistant, day: string, time = "00:00:00"): Date {
  const wanted = Date.parse(`${day}T${time}Z`);
  // A day earlier and later the clocks run as before and after a change of theirs on this day.
  const [before, after] = [-DAY, DAY].map(
    (distance) => new Date(wanted - clockOffset(hass, new Date(wanted + distance))),
  ) as [Date, Date];
  const isRight = (date: Date): boolean => date.getTime() + clockOffset(hass, date) === wanted;
  // A time that is skipped counts by the clock before the change, one that comes twice the first time.
  return !isRight(before) && isRight(after) ? after : before;
}

/** How far the clocks at home are ahead of UTC. */
function clockOffset(hass: HomeAssistant, date: Date): number {
  const time = new Intl.DateTimeFormat("en-GB", {
    timeStyle: "medium",
    timeZone: hass.config?.time_zone,
  }).format(date);
  return Date.parse(`${dayOf(hass, date)}T${time}Z`) - Math.floor(date.getTime() / 1000) * 1000;
}

/** When an event is, and a second line about it. */
export function eventWords(
  hass: HomeAssistant,
  event: CalendarEvent,
  now: Date,
): { when: string; detail: string } {
  const day = dayOfEvent(hass, event, now);
  const calendar = friendlyName(hass.states[event.calendar], event.calendar);
  const time = timeOfEvent(hass, event, now);
  const start = new Date(event.start);
  if (day === dayOf(hass, now)) {
    const isLater = !event.isAllDay && start > now;
    return { when: time, detail: isLater ? timeUntil(hass, start, now) : calendar };
  }
  return { when: dayWords(hass, day, now), detail: event.isAllDay ? calendar : time };
}

/** When an event of the next days is, in as few words as possible: a time, a day, or both. */
export function shortWhen(hass: HomeAssistant, event: CalendarEvent, now: Date): string {
  const [day, today] = [dayOfEvent(hass, event, now), dayOf(hass, now)];
  const time = timeOfEvent(hass, event, now);
  if (day === today) return time;
  const name =
    day === daysAfter(today, 1)
      ? t(hass, "tomorrow")
      : asTitle(formatDay(hass, day, { weekday: "short" }));
  return event.isAllDay ? name : t(hass, "day_and_time", { day: name, time });
}

/** When an event is, where its day is already said. */
export function timeOfEvent(hass: HomeAssistant, event: CalendarEvent, now: Date): string {
  if (event.isAllDay) return t(hass, "all_day");
  const start = new Date(event.start);
  return start <= now ? t(hass, "now") : formatTime(hass, start);
}

/** "Today", "Tomorrow" or the weekday; with the date where that would be mistaken. */
export function dayWords(hass: HomeAssistant, day: string, now: Date): string {
  const today = dayOf(hass, now);
  if (day === today) return t(hass, "today");
  return day === daysAfter(today, 1) ? t(hass, "tomorrow") : weekdayOf(hass, day, today);
}

/** "in 42 min" or "in 2 h", which is enough beside the exact time. */
function timeUntil(hass: HomeAssistant, start: Date, now: Date): string {
  const minutes = Math.max(1, Math.round((start.getTime() - now.getTime()) / MINUTE));
  return minutes < 60
    ? t(hass, "in_minutes", { value: minutes })
    : t(hass, "in_hours", { value: Math.round(minutes / 60) });
}

/** The weekday; in the past and from the seventh day on with the date, as it means the next one. */
function weekdayOf(hass: HomeAssistant, day: string, today: string): string {
  const parts: Intl.DateTimeFormatOptions =
    day >= today && day < daysAfter(today, 7)
      ? { weekday: "long" }
      : { weekday: "short", day: "numeric", month: "short" };
  return asTitle(formatDay(hass, day, parts));
}

/** A day of the calendar, whose name must not depend on any time zone. */
export const formatDay = (
  hass: HomeAssistant,
  day: string,
  parts: Intl.DateTimeFormatOptions,
): string =>
  new Intl.DateTimeFormat(languageOf(hass), { ...parts, timeZone: "UTC" }).format(Date.parse(day));

/** A longer short form, such as "segunda", does not fit into the seventh part of a phone. */
const MAX_WEEKDAY_LETTERS = 4;

/** What stands above or below seven columns, all in the same form. */
export function weekdaysOf(hass: HomeAssistant, days: string[]): string[] {
  const named = (weekday: "short" | "narrow"): string[] =>
    days.map((day) => formatDay(hass, day, { weekday }));
  const short = named("short");
  return short.some((name) => name.length > MAX_WEEKDAY_LETTERS) ? named("narrow") : short;
}
