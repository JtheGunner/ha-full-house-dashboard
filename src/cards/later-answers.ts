import type { ReactiveController, ReactiveControllerHost } from "lit";

type Listen = (listener: () => void) => () => void;

/**
 * Lets a card ask Home Assistant only once it was drawn, so that what is known already is there at
 * once, and draws it anew with each answer. A card that was taken off the page asks for nothing.
 */
export class LaterAnswers implements ReactiveController {
  private stops: (() => void)[] | undefined;
  private isWanted = false;
  private isDrawn = false;

  constructor(
    private readonly host: ReactiveControllerHost,
    /** What tells of new answers. */
    private readonly sources: Listen[],
  ) {
    host.addController(this);
  }

  of<T>(ask: () => T): T | { is: "loading" } {
    if (this.isDrawn) return ask();
    this.isWanted = true;
    return { is: "loading" };
  }

  hostConnected(): void {
    this.stops = this.sources.map((listen) => listen(() => this.host.requestUpdate()));
    // One that comes back has to be drawn to ask again.
    this.host.requestUpdate();
  }

  hostUpdated(): void {
    if (this.isDrawn || !this.isWanted || !this.stops) return;
    this.isDrawn = true;
    this.host.requestUpdate();
  }

  hostDisconnected(): void {
    this.stops?.forEach((stop) => stop());
    this.stops = undefined;
    this.isWanted = false;
    this.isDrawn = false;
  }
}
