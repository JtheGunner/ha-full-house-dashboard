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
 * have arrived so far, and have failed when one has: nobody knows then what is missing.
 */
export type Events = { state: FeedState; events: CalendarEvent[] };

/** What is known of each calendar, by its id. */
export type CalendarsKnown = ReadonlyMap<string, Known<CalendarEvent>>;

const DAYS = 28;

/** The first day that is not asked for any more. */
const endDay = (hass: HomeAssistant, now: Date): string => daysAfter(dayOf(hass, now), DAYS);

const calendarFeeds = new Feeds<CalendarEvent>({
  message: (hass, calendar, now) => ({
    type: "calendar/event/subscribe",
    entity_id: calendar,
    // Yesterday too, so that what runs on after an event is still known after midnight.
    start: homeTime(hass, daysAfter(dayOf(hass, now), -1)).toISOString(),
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
 * What the calendars have from today on, taken together. Else like `watchEachCalendar`, whose
 * subscriptions it shares.
 */
export function watchEvents(
  hass: HomeAssistant,
  calendars: string[],
  listener: (events: Events) => void,
): () => void {
  return watchEachCalendar(hass, calendars, (known) => {
    const { state, events } = together([...known.values()]);
    listener({ state, events: fromToday(hass, events) });
  });
}

/**
 * One subscription per calendar for all cards; the returned function ends it when nobody listens.
 * The listener is told at once what is known of each calendar, also of yesterday's events. Without
 * a connection that is all it is ever told.
 */
export function watchEachCalendar(
  hass: HomeAssistant,
  calendars: string[],
  listener: (known: CalendarsKnown) => void,
): () => void {
  const ids = [...new Set(calendars)];
  const tell = (parts: Known<CalendarEvent>[]): void =>
    listener(new Map(ids.map((id, index) => [id, parts[index]!])));
  if (hass.connection) return calendarFeeds.watch(hass, hass.connection, ids, tell);
  tell(ids.map((id) => fromAttributes(hass, id)));
  return () => undefined;
}

function together(parts: Known<CalendarEvent>[]): Events {
  const isAny = (wanted: FeedState): boolean => parts.some(({ state }) => state === wanted);
  return {
    state: isAny("loading") ? "loading" : isAny("failed") ? "failed" : "ready",
    events: parts.flatMap(({ entries }) => entries),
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

function fromAttributes(hass: HomeAssistant, calendar: string): Known<CalendarEvent> {
  if (reportedState(hass, calendar) === undefined) return { state: "failed", entries: [] };
  const now = new Date();
  const event = nextEventOf(hass, calendar);
  const isNear = event && dayOfEvent(hass, event, now) < endDay(hass, now);
  return { state: "ready", entries: isNear ? [event] : [] };
}
