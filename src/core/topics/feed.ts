import { isUnavailable } from "../state";
import type { HomeAssistant } from "../types";

export type FeedState = "loading" | "ready" | "failed";

/** What is known of one entity, such as the events of a calendar. */
export interface Known<T> {
  state: FeedState;
  entries: T[];
}

export type Connection = NonNullable<HomeAssistant["connection"]>;

/** The days asked for, such as those of a month; `end` is not one of them any more. */
export interface Span {
  first: string;
  end: string;
}

/** What differs between the kinds of entities one can subscribe to. */
export interface Source<T> {
  /** What Home Assistant is asked for. */
  message(
    hass: HomeAssistant,
    id: string,
    now: Date,
    span?: Span,
  ): { type: string; [key: string]: unknown };
  /** What it answered, or nothing if that cannot be read. */
  read(id: string, answer: unknown): T[] | undefined;
  /** When to ask anew, although nothing went wrong; not for a span, which stays the same. */
  renewAt?(hass: HomeAssistant, now: Date): Date;
}

/** While Home Assistant starts, its calendars and lists are not ready yet. */
const RETRY_MS = 30_000;

/** One subscription per entity and span for all cards, for as long as somebody listens. */
export class Feeds<T> {
  /** By connection, because `hass` is a new object after every change. */
  private readonly feedsOf = new WeakMap<Connection, Map<string, Feed<T>>>();

  constructor(private readonly source: Source<T>) {}

  /**
   * Tells the listener at once what is known, in the order of `ids`, and again after every change
   * until the returned function is called. To be called again when an entity comes back, see `follow`.
   */
  watch(
    hass: HomeAssistant,
    connection: Connection,
    ids: string[],
    listener: (known: Known<T>[]) => void,
    span?: Span,
  ): () => void {
    const feeds = this.feedsOf.get(connection) ?? new Map<string, Feed<T>>();
    this.feedsOf.set(connection, feeds);
    const watched = ids.map((id) => {
      const key = span ? [id, span.first, span.end].join() : id;
      const feed = feeds.get(key) ?? new Feed(this.source, hass, connection, id, span);
      feed.follow(hass);
      feeds.set(key, feed);
      return { key, feed };
    });
    // One card that cannot take it must not keep the others from being told.
    const tell = (): void => {
      try {
        listener(watched.map(({ feed }) => feed.known));
      } catch (error) {
        console.error("Full House Dashboard: a card could not show what it was told", error);
      }
    };
    for (const { feed } of watched) feed.listeners.add(tell);
    tell();
    return () => {
      for (const { key, feed } of watched) {
        if (!feed.listeners.delete(tell) || feed.listeners.size > 0) continue;
        feed.stop();
        feeds.delete(key);
      }
    };
  }
}

/** The subscription to one entity. */
class Feed<T> {
  known: Known<T> = { state: "loading", entries: [] };
  readonly listeners = new Set<() => void>();
  private subscription: Promise<() => Promise<void>> | undefined;
  /** Counts the subscriptions, so that an earlier one is not listened to any more. */
  private turn = 0;
  /** Whether the connection or the entity was gone, and the entity has not answered since. */
  private isReturning = false;
  private retry: ReturnType<typeof setTimeout> | undefined;
  private renewal: ReturnType<typeof setTimeout> | undefined;

  constructor(
    private readonly source: Source<T>,
    /** That of the newest card, for the next subscription. */
    private hass: HomeAssistant,
    private readonly connection: Connection,
    private readonly id: string,
    private readonly span?: Span,
  ) {
    connection.addEventListener?.("ready", this.onReady);
    this.start();
  }

  /**
   * Takes a newer `hass`. When an integration is loaded again, the subscription stays with an entity
   * that is gone, and nobody tells. Only its state shows that there is a new one to subscribe to.
   */
  follow(hass: HomeAssistant): void {
    const wasGone = isUnavailable(this.hass.states[this.id]);
    this.hass = hass;
    if (!wasGone || isUnavailable(hass.states[this.id])) return;
    this.isReturning = true;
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
    clearTimeout(this.renewal);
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
    this.subscription = this.connection.subscribeMessage<unknown>(
      (answer) => turn === this.turn && this.receive(answer),
      this.source.message(this.hass, this.id, now, this.span),
      // The connection would not tell that an entity is not ready yet after a restart.
      { resubscribe: this.connection.addEventListener === undefined },
    );
    this.subscription.catch(() => turn === this.turn && !this.isAway() && this.fail());
    const renewAt = this.span ? undefined : this.source.renewAt?.(this.hass, now);
    if (renewAt) this.renewal = setTimeout(() => this.start(), renewAt.getTime() - now.getTime());
  }

  private receive(answer: unknown): void {
    const entries = this.source.read(this.id, answer);
    if (!entries) return this.fail();
    clearTimeout(this.retry);
    this.isReturning = false;
    this.tell({ state: "ready", entries });
  }

  private fail(): void {
    clearTimeout(this.retry);
    this.retry = setTimeout(() => this.start(), RETRY_MS);
    // After a restart or a reload the entity may only need a moment, so what is known stays for one more try.
    const mayRecover = this.isReturning && this.known.state === "ready";
    this.isReturning = false;
    if (!mayRecover) this.tell({ state: "failed", entries: [] });
  }

  private tell(known: Known<T>): void {
    this.known = known;
    for (const listener of this.listeners) listener();
  }
}
