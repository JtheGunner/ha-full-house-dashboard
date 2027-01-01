/** How long after a finger was lifted a click still belongs to it. */
const CLICK_MS = 400;

/**
 * When it happened, not when the page hears of it: a slow device may have drawn new content in
 * between. One that a script made can lack a time and happens now.
 */
const timeOf = (event: Event): number => event.timeStamp || performance.now();

interface Press {
  at: number;
  /** What the finger came down on, from the inside to the outside. */
  path: EventTarget[];
  liftedAt?: number;
}

/** Remembers the last press on an element and everything in it. */
class Presses {
  private last: Press | undefined;

  constructor(host: HTMLElement) {
    const capture = { capture: true };
    host.addEventListener(
      "pointerdown",
      (event) => (this.last = { at: timeOf(event), path: event.composedPath() }),
      capture,
    );
    host.addEventListener("pointercancel", () => (this.last = undefined), capture);
    host.addEventListener(
      "pointerup",
      (event) => {
        if (this.last) this.last.liftedAt = timeOf(event);
      },
      capture,
    );
  }

  /** The press a click ends. One of the keyboard long after a tap has nothing to do with it. */
  endedBy(click: Event): Press | undefined {
    const { last } = this;
    const isTap = last?.liftedAt !== undefined && timeOf(click) - last.liftedAt < CLICK_MS;
    return isTap ? last : undefined;
  }
}

function keepBack(event: Event): void {
  event.preventDefault();
  event.stopPropagation();
}

/**
 * Keeps a tap from content that was not there yet when the finger came down: it was meant for what
 * lay in the same place before. Times are those of `performance.now()`, which no clock change moves.
 */
export class TapGuard {
  private readonly presses: Presses;

  constructor(
    host: HTMLElement,
    /** Since when the content takes taps. */
    private readonly openSince: () => number,
  ) {
    this.presses = new Presses(host);
  }

  /** Listens on the element that holds the content. */
  readonly onClick = {
    capture: true,
    handleEvent: (event: Event): void => {
      const since = this.openSince();
      const press = this.presses.endedBy(event);
      if (timeOf(event) < since || (press && press.at < since)) keepBack(event);
    },
  };
}

const buttonIn = (path: EventTarget[]): EventTarget | undefined =>
  path.find((target) => target instanceof HTMLButtonElement);

/**
 * Lets a tap count only on the button it began on. In a list that moves under a finger, the click
 * goes to what lies there when the finger is lifted.
 */
export function guardButtons(host: HTMLElement): void {
  const presses = new Presses(host);
  host.addEventListener(
    "click",
    (event) => {
      const press = presses.endedBy(event);
      if (press && buttonIn(press.path) !== buttonIn(event.composedPath())) keepBack(event);
    },
    { capture: true },
  );
}
