import type { ReactiveController, ReactiveControllerHost } from "lit";

type Listen = (listener: () => void) => () => void;

interface Host extends ReactiveControllerHost {
  /** Draws the card also where a new `hass` that changes nothing arrives first. */
  redraw(): void;
}

/**
 * Lets a card ask Home Assistant only once it was drawn, so that what is known already is there at
 * once, and draws it anew with each answer. A card that was taken off the page asks for nothing,
 * and one that never asks is not drawn for the answers that others wait for.
 */
export class LaterAnswers implements ReactiveController {
  private stops: (() => void)[] | undefined;
  private isConnected = false;
  private isWanted = false;

  constructor(
    private readonly host: Host,
    /** What tells of new answers. */
    private readonly sources: Listen[],
  ) {
    host.addController(this);
  }

  /** Before that, "loading" says nothing about whether the answer is known. */
  get isAsking(): boolean {
    return this.stops !== undefined;
  }

  of<T>(ask: () => T): T | { is: "loading" } {
    if (this.isAsking) return ask();
    this.isWanted = true;
    return { is: "loading" };
  }

  hostConnected(): void {
    this.isConnected = true;
    // One that comes back has to be drawn to ask again.
    this.host.redraw();
  }

  hostUpdated(): void {
    if (this.isAsking || !this.isWanted || !this.isConnected) return;
    this.stops = this.sources.map((listen) => listen(() => this.host.redraw()));
    this.host.redraw();
  }

  hostDisconnected(): void {
    this.stops?.forEach((stop) => stop());
    this.stops = undefined;
    this.isConnected = false;
    this.isWanted = false;
  }
}
