import type { ReactiveController, ReactiveControllerHost } from "lit";

/** How long a chosen value is shown while the device has not reported it. */
const CONFIRM_MS = 5000;

/**
 * Values the user has chosen and the device has not reported yet. Quick taps add up, and a value
 * the device refuses disappears again after a while.
 */
export class PendingValues implements ReactiveController {
  private readonly chosen = new Map<string, number>();
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly host: ReactiveControllerHost) {
    host.addController(this);
  }

  hostDisconnected(): void {
    this.forget();
  }

  /** The chosen value until `reported` has caught up with it. */
  value(key: string, reported: number): number {
    if (this.chosen.get(key) === reported) this.chosen.delete(key);
    return this.chosen.get(key) ?? reported;
  }

  choose(key: string, value: number): void {
    this.chosen.set(key, value);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.forget(), CONFIRM_MS);
    this.host.requestUpdate();
  }

  forget(): void {
    clearTimeout(this.timer);
    if (this.chosen.size === 0) return;
    this.chosen.clear();
    this.host.requestUpdate();
  }
}
