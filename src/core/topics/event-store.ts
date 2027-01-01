import { reportedState } from "../state";
import type { HomeAssistant } from "../types";
import {
  dayOf,
  dayOfEvent,
  daysAfter,
  homeTime,
  nextEventOf,
  toEvent,
  type CalendarEvent,
} from "./events";
import { Feeds, type FeedState, type Known, type Span } from "./feed";

/**
 * What the calendars say together. They are loading until each has answered, with the events that
 * have arrived so far, and have failed when one has: nobody knows then what is missing.
 */
export type Events = { state: FeedState; events: CalendarEvent[] };

/** The same, with what is known of each calendar. */
export type CalendarEvents = Events & { states: Record<string, FeedState> };

/** What is known of each calendar, by its id. */
export type CalendarsKnown = ReadonlyMap<string, Known<CalendarEvent>>;

/** Enough to tell a calendar that only counts, see `onlyCounts`. */
export const DAYS = 28;

/**
 * What is asked for unless a card wants other days: yesterday too, so that what runs on after an
 * event is still known after midnight.
 */
function nextDays(hass: HomeAssistant, now: Date): Span {
  const today = dayOf(hass, now);
  return { first: daysAfter(today, -1), end: daysAfter(today, DAYS) };
}

const calendarFeeds = new Feeds<CalendarEvent>({
  message: (hass, calendar, now, { first, end } = nextDays(hass, now)) => ({
    type: "calendar/event/subscribe",
    entity_id: calendar,
    start: homeTime(hass, first).toISOString(),
    end: homeTime(hass, end).toISOString(),
  }),
  read: (calendar, answer) => {
    const { events } = Object(answer) as { events?: unknown };
    if (!Array.isArray(events)) return undefined;
    return events
      .map((raw: unknown) => toEvent(calendar, raw))
      .filter((event) => event !== undefined);
  },
  // At midnight, for the new days.
  renewAt: (hass, now) => homeTime(hass, daysAfter(dayOf(hass, now), 1)),
});

/**
 * What the calendars have from today on, or on the days of a span, taken together. Else like
 * `watchEachCalendar`, whose subscriptions it shares.
 */
export function watchEvents(
  hass: HomeAssistant,
  calendars: string[],
  listener: (events: CalendarEvents) => void,
  span?: Span,
): () => void {
  const tell = (known: CalendarsKnown): void => {
    const all = together(known);
    listener(span ? all : { ...all, events: fromToday(hass, all.events) });
  };
  return watchEachCalendar(hass, calendars, tell, span);
}

/**
 * One subscription per calendar for all cards; the returned function ends it when nobody listens.
 * Without a span it is for the next 28 days; every other span has one of its own. The listener is
 * told at once what is known of each calendar, without a span also of yesterday's events. Without a
 * connection that is all it is ever told.
 */
export function watchEachCalendar(
  hass: HomeAssistant,
  calendars: string[],
  listener: (known: CalendarsKnown) => void,
  span?: Span,
): () => void {
  const ids = [...new Set(calendars)];
  const tell = (parts: Known<CalendarEvent>[]): void =>
    listener(new Map(ids.map((id, index) => [id, parts[index]!])));
  if (hass.connection) return calendarFeeds.watch(hass, hass.connection, ids, tell, span);
  tell(ids.map((id) => fromAttributes(hass, id, span)));
  return () => undefined;
}

function together(known: CalendarsKnown): CalendarEvents {
  const parts = [...known.values()];
  const isAny = (wanted: FeedState): boolean => parts.some(({ state }) => state === wanted);
  return {
    state: isAny("loading") ? "loading" : isAny("failed") ? "failed" : "ready",
    events: parts.flatMap(({ entries }) => entries),
    states: Object.fromEntries([...known].map(([id, { state }]) => [id, state])),
  };
}

/** Without what was over when the day began, which the feed also tells of. */
function fromToday(hass: HomeAssistant, events: CalendarEvent[]): CalendarEvent[] {
  const today = dayOf(hass, new Date());
  const dayStart = homeTime(hass, today).getTime();
  return events.filter(({ isAllDay, start, end }) =>
    isAllDay ? end > today || start >= today : Date.parse(end) > dayStart,
  );
}

function fromAttributes(hass: HomeAssistant, calendar: string, span?: Span): Known<CalendarEvent> {
  if (reportedState(hass, calendar) === undefined) return { state: "failed", entries: [] };
  const now = new Date();
  const event = nextEventOf(hass, calendar);
  const { end } = span ?? nextDays(hass, now);
  const isNear = event && dayOfEvent(hass, event, now) < end;
  return { state: "ready", entries: isNear ? [event] : [] };
}
