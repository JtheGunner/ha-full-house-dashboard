import type { ReactiveController, ReactiveControllerHost } from "lit";
import { isUnavailable } from "../core/state";
import type { Span } from "../core/topics/feed";
import type { HomeAssistant } from "../core/types";

/** Tells the listener what is known of the entities until the returned function is called. */
type Watch<T> = (
  hass: HomeAssistant,
  ids: string[],
  listener: (known: T) => void,
  span?: Span,
) => () => void;

/** What a card is told about its entities while it is on the page, such as events. */
export class Subscription<T> implements ReactiveController {
  known: T | undefined;
  private key: string | undefined;
  private stop: (() => void) | undefined;

  constructor(
    private readonly host: ReactiveControllerHost & { hass: HomeAssistant | undefined },
    private readonly watch: Watch<T>,
    /** The entities that count now, or nothing while the card does not know them. */
    private readonly idsOf: (hass: HomeAssistant) => string[] | undefined,
    /** The days that count now, for a card that shows others than the next ones. */
    private readonly spanOf: (hass: HomeAssistant) => Span | undefined = () => undefined,
  ) {
    host.addController(this);
  }

  hostConnected(): void {
    this.follow();
  }

  /** The home may arrive only after the card is on the page, and its calendars and lists may change. */
  hostUpdate(): void {
    this.follow();
  }

  hostDisconnected(): void {
    this.stop?.();
    this.stop = undefined;
    this.key = undefined;
  }

  private follow(): void {
    const { hass } = this.host;
    const ids = hass && this.idsOf(hass);
    if (!ids) return;
    // Also when an entity comes back, because its subscription has to begin anew then.
    const states = ids.map((id) => `${id} ${isUnavailable(hass.states[id])}`);
    const span = this.spanOf(hass);
    const key = [hass.config?.time_zone, span?.first, span?.end, ...states].join();
    // Without a connection nobody tells of a change, so what is known is read anew.
    if (key === this.key && hass.connection) return;
    this.key = key;
    const before = this.stop;
    const listener = (known: T): void => {
      this.known = known;
      this.host.requestUpdate();
    };
    this.stop = this.watch(hass, ids, listener, span);
    // Only now, so that what both need does not end in between.
    before?.();
  }
}
