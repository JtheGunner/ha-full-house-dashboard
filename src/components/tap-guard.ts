/** How long after a finger was lifted a click still belongs to it. */
const CLICK_MS = 400;

/**
 * When it happened, not when the page hears of it: a slow device may have drawn new content in
 * between. One that a script made can lack a time and happens now.
 */
const timeOf = (event: Event): number => event.timeStamp || performance.now();

/**
 * Keeps a tap from content that was not there yet when the finger came down: it was meant for what
 * lay in the same place before. Times are those of `performance.now()`, which no clock change moves.
 */
export class TapGuard {
  private press: { at: number; liftedAt?: number } | undefined;

  constructor(
    host: HTMLElement,
    /** Since when the content takes taps. */
    private readonly openSince: () => number,
  ) {
    const capture = { capture: true };
    host.addEventListener("pointerdown", (event) => (this.press = { at: timeOf(event) }), capture);
    host.addEventListener("pointercancel", () => (this.press = undefined), capture);
    host.addEventListener(
      "pointerup",
      (event) => {
        if (this.press) this.press.liftedAt = timeOf(event);
      },
      capture,
    );
  }

  /** Listens on the element that holds the content. */
  readonly onClick = {
    capture: true,
    handleEvent: (event: Event): void => {
      const [now, since] = [timeOf(event), this.openSince()];
      const { press } = this;
      // A click of the keyboard long after a tap has nothing to do with it.
      const isTap = press?.liftedAt !== undefined && now - press.liftedAt < CLICK_MS;
      if (now >= since && !(isTap && press.at < since)) return;
      event.preventDefault();
      event.stopPropagation();
    },
  };
}
