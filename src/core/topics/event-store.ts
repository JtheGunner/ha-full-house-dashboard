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

/** Enough to tell a calendar that only counts, see `onlyCounts`. */
export const DAYS = 28;

/** What is asked for unless a card wants other days. */
function nextDays(hass: HomeAssistant, now: Date): Span {
  const first = dayOf(hass, now);
  return { first, end: daysAfter(first, DAYS) };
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
 * One subscription per calendar for all cards; the returned function ends it when nobody listens.
 * Without a span it is for the next 28 days; every other span has one of its own.
 * The listener is told at once what is known. Without a connection that is all it is ever told.
 */
export function watchEvents(
  hass: HomeAssistant,
  calendars: string[],
  listener: (events: CalendarEvents) => void,
  span?: Span,
): () => void {
  const ids = [...new Set(calendars)];
  const tell = (known: Known<CalendarEvent>[]): void => listener(together(ids, known));
  if (hass.connection) return calendarFeeds.watch(hass, hass.connection, ids, tell, span);
  tell(ids.map((id) => fromAttributes(hass, id, span)));
  return () => undefined;
}

function together(ids: string[], parts: Known<CalendarEvent>[]): CalendarEvents {
  const isAny = (wanted: FeedState): boolean => parts.some(({ state }) => state === wanted);
  return {
    state: isAny("loading") ? "loading" : isAny("failed") ? "failed" : "ready",
    events: parts.flatMap(({ entries }) => entries),
    states: Object.fromEntries(parts.map(({ state }, index) => [ids[index]!, state])),
  };
}

function fromAttributes(hass: HomeAssistant, calendar: string, span?: Span): Known<CalendarEvent> {
  if (reportedState(hass, calendar) === undefined) return { state: "failed", entries: [] };
  const now = new Date();
  const event = nextEventOf(hass, calendar);
  const { end } = span ?? nextDays(hass, now);
  const isNear = event && dayOfEvent(hass, event, now) < end;
  return { state: "ready", entries: isNear ? [event] : [] };
}
