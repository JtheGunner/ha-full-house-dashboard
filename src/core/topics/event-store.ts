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

/**
 * What the calendars say together. They are loading until each has answered, with the events that
 * have arrived so far, and have failed only when all have.
 */
export type Events = { state: "loading" | "ready" | "failed"; events: CalendarEvent[] };

type Connection = NonNullable<HomeAssistant["connection"]>;

const DAYS = 28;
/** While Home Assistant starts, its calendars are not ready yet. */
const RETRY_MS = 30_000;
const LOADING: Events = { state: "loading", events: [] };
const FAILED: Events = { state: "failed", events: [] };

/** By connection, because `hass` is a new object after every change. */
const feedsOf = new WeakMap<Connection, Map<string, CalendarFeed>>();

/**
 * One subscription per calendar for all cards; the returned function ends it when nobody listens.
 * The listener is told at once what is known. Without a connection that is all it is ever told.
 */
export function watchEvents(
  hass: HomeAssistant,
  calendars: string[],
  listener: (events: Events) => void,
): () => void {
  const { connection } = hass;
  const ids = [...new Set(calendars)];
  if (!connection) {
    listener(together(ids.map((id) => fromAttributes(hass, id))));
    return () => undefined;
  }
  const feeds = feedsOf.get(connection) ?? new Map<string, CalendarFeed>();
  feedsOf.set(connection, feeds);
  const watched = ids.map((id) => {
    const feed = feeds.get(id) ?? new CalendarFeed(hass, connection, id);
    feed.hass = hass;
    feeds.set(id, feed);
    return { id, feed };
  });
  // One card that cannot take it must not keep the others from being told.
  const tell = (): void => {
    try {
      listener(together(watched.map(({ feed }) => feed.known)));
    } catch (error) {
      console.error("Full House Dashboard: a card could not show the events", error);
    }
  };
  for (const { feed } of watched) feed.listeners.add(tell);
  tell();
  return () => {
    for (const { id, feed } of watched) {
      if (!feed.listeners.delete(tell) || feed.listeners.size > 0) continue;
      feed.stop();
      feeds.delete(id);
    }
  };
}

function together(parts: Events[]): Events {
  const isFailed = parts.length > 0 && parts.every(({ state }) => state === "failed");
  const isLoading = parts.some(({ state }) => state === "loading");
  return {
    state: isFailed ? "failed" : isLoading ? "loading" : "ready",
    events: parts.flatMap(({ events }) => events),
  };
}

/** The first day that is not asked for any more. */
const endDay = (hass: HomeAssistant, now: Date): string => daysAfter(dayOf(hass, now), DAYS);

function fromAttributes(hass: HomeAssistant, calendar: string): Events {
  if (reportedState(hass, calendar) === undefined) return FAILED;
  const now = new Date();
  const event = nextEventOf(hass, calendar);
  const isNear = event && dayOfEvent(hass, event, now) < endDay(hass, now);
  return { state: "ready", events: isNear ? [event] : [] };
}

/** The events of one calendar, for as long as somebody listens. */
class CalendarFeed {
  known = LOADING;
  readonly listeners = new Set<() => void>();
  private subscription: Promise<() => Promise<void>> | undefined;
  /** Counts the subscriptions, so that an earlier one is not listened to any more. */
  private turn = 0;
  /** Whether the connection was lost and the calendar has not answered since. */
  private isReturning = false;
  private retry: ReturnType<typeof setTimeout> | undefined;
  private midnight: ReturnType<typeof setTimeout> | undefined;

  constructor(
    /** That of the newest card, for the next subscription. */
    public hass: HomeAssistant,
    private readonly connection: Connection,
    private readonly calendar: string,
  ) {
    connection.addEventListener?.("ready", this.onReady);
    this.start();
  }

  stop(): void {
    this.connection.removeEventListener?.("ready", this.onReady);
    this.end();
  }

  /** A lost connection took its subscriptions with it; to end one now could hit another. */
  private readonly onReady = (): void => {
    this.subscription = undefined;
    this.isReturning = true;
    this.start();
  };

  /** Whether the connection is lost and will tell when it is back. */
  private isAway(): boolean {
    return this.connection.connected === false && this.connection.addEventListener !== undefined;
  }

  private end(): void {
    this.turn += 1;
    clearTimeout(this.retry);
    clearTimeout(this.midnight);
    // It may not be confirmed yet. One that failed or lost its connection has already ended.
    this.subscription?.then((end) => end()).catch(() => undefined);
    this.subscription = undefined;
  }

  /** Also starts anew; what is known stays until the answer arrives. */
  private start(): void {
    this.end();
    // A message sent now could be lost, or be sent once more when the connection is back.
    if (this.isAway()) return;
    const { turn } = this;
    const now = new Date();
    const today = dayOf(this.hass, now);
    const beginningOf = (day: string): Date => homeTime(this.hass, day);
    this.subscription = this.connection.subscribeMessage<unknown>(
      (message) => turn === this.turn && this.receive(message),
      {
        type: "calendar/event/subscribe",
        entity_id: this.calendar,
        start: beginningOf(today).toISOString(),
        end: beginningOf(endDay(this.hass, now)).toISOString(),
      },
      // The connection would not tell that a calendar is not ready yet after a restart.
      { resubscribe: this.connection.addEventListener === undefined },
    );
    this.subscription.catch(() => turn === this.turn && !this.isAway() && this.fail());
    this.midnight = setTimeout(
      () => this.start(),
      beginningOf(daysAfter(today, 1)).getTime() - now.getTime(),
    );
  }

  private receive(message: unknown): void {
    const { events } = Object(message) as { events?: unknown };
    if (!Array.isArray(events)) return this.fail();
    clearTimeout(this.retry);
    this.isReturning = false;
    this.tell({
      state: "ready",
      events: events
        .map((raw: unknown) => toEvent(this.calendar, raw))
        .filter((event) => event !== undefined),
    });
  }

  private fail(): void {
    clearTimeout(this.retry);
    this.retry = setTimeout(() => this.start(), RETRY_MS);
    // After a restart the calendar may only need a moment, so its events stay for one more try.
    const mayRecover = this.isReturning && this.known.state === "ready";
    this.isReturning = false;
    if (!mayRecover) this.tell(FAILED);
  }

  private tell(events: Events): void {
    this.known = events;
    for (const listener of this.listeners) listener();
  }
}
