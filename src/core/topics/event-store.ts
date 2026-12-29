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
import { Feeds, type FeedState, type Known } from "./feed";

/**
 * What the calendars say together. They are loading until each has answered, with the events that
 * have arrived so far, and have failed only when all have.
 */
export type Events = { state: FeedState; events: CalendarEvent[] };

const DAYS = 28;

/** The first day that is not asked for any more. */
const endDay = (hass: HomeAssistant, now: Date): string => daysAfter(dayOf(hass, now), DAYS);

const calendarFeeds = new Feeds<CalendarEvent>({
  message: (hass, calendar, now) => ({
    type: "calendar/event/subscribe",
    entity_id: calendar,
    start: homeTime(hass, dayOf(hass, now)).toISOString(),
    end: homeTime(hass, endDay(hass, now)).toISOString(),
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
 * The listener is told at once what is known. Without a connection that is all it is ever told.
 */
export function watchEvents(
  hass: HomeAssistant,
  calendars: string[],
  listener: (events: Events) => void,
): () => void {
  const ids = [...new Set(calendars)];
  if (hass.connection)
    return calendarFeeds.watch(hass, hass.connection, ids, (known) => listener(together(known)));
  listener(together(ids.map((id) => fromAttributes(hass, id))));
  return () => undefined;
}

function together(parts: Known<CalendarEvent>[]): Events {
  const isFailed = parts.length > 0 && parts.every(({ state }) => state === "failed");
  const isLoading = parts.some(({ state }) => state === "loading");
  return {
    state: isFailed ? "failed" : isLoading ? "loading" : "ready",
    events: parts.flatMap(({ entries }) => entries),
  };
}

function fromAttributes(hass: HomeAssistant, calendar: string): Known<CalendarEvent> {
  if (reportedState(hass, calendar) === undefined) return { state: "failed", entries: [] };
  const now = new Date();
  const event = nextEventOf(hass, calendar);
  const isNear = event && dayOfEvent(hass, event, now) < endDay(hass, now);
  return { state: "ready", entries: isNear ? [event] : [] };
}
