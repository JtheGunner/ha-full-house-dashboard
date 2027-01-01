const MINUTE = 60_000;
/** Later than any busy browser is. */
const LATE_MS = 5000;

/** Tells when to look at the clock again, and notices when the device has slept in between. */
export class LookTimer {
  private timer: ReturnType<typeof setTimeout> | undefined;
  private dueAt: number | undefined;

  constructor(private readonly look: () => void) {}

  /** After `ms`, but at the next full minute at the latest, when another rule can begin. */
  start(ms = MINUTE): void {
    this.stop();
    const now = Date.now();
    const wait = Math.min(ms, MINUTE - (now % MINUTE));
    this.dueAt = now + wait;
    this.timer = setTimeout(this.look, wait);
  }

  stop(): void {
    clearTimeout(this.timer);
    this.dueAt = undefined;
  }

  /** A device that sleeps stops its timers, and not every one tells when it wakes up. */
  get isLate(): boolean {
    return this.dueAt !== undefined && Date.now() > this.dueAt + LATE_MS;
  }
}
