import type { ReactiveController, ReactiveControllerHost } from "lit";

const MINUTE = 60_000;

/** Draws an element again every minute while it is shown, for what changes without a new state. */
export class EveryMinute implements ReactiveController {
  private timer: ReturnType<typeof setInterval> | undefined;

  constructor(private readonly host: ReactiveControllerHost) {
    host.addController(this);
  }

  hostConnected(): void {
    this.timer = setInterval(() => this.host.requestUpdate(), MINUTE);
  }

  hostDisconnected(): void {
    clearInterval(this.timer);
  }
}
