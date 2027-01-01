/** How long after a finger was lifted a click still belongs to it. */
const CLICK_MS = 400;
const OUR_ELEMENTS = "fh-";

/**
 * When it happened, not when the page hears of it: a slow device may have drawn new content in
 * between. One that a script made can lack a time and happens now.
 */
const timeOf = (event: Event): number => event.timeStamp || performance.now();

interface Press {
  pointerId: number;
  at: number;
  /** What the finger came down on, from the inside to the outside. */
  path: EventTarget[];
  liftedAt?: number;
}

/** Remembers the last press on an element, or on the whole page, and everything in it. */
class Presses {
  private last: Press | undefined;

  constructor(host: HTMLElement | Window) {
    const on = (type: string, listener: (event: PointerEvent) => void): void =>
      host.addEventListener(type, (event) => listener(event as PointerEvent), { capture: true });
    const isLast = ({ pointerId }: PointerEvent): boolean => pointerId === this.last?.pointerId;
    on("pointerdown", (event) => {
      // Only the first of several fingers makes a click.
      const isHeld = this.last !== undefined && this.last.liftedAt === undefined;
      if (isHeld && !isLast(event) && !event.isPrimary) return;
      const { pointerId } = event;
      this.last = { pointerId, at: timeOf(event), path: event.composedPath() };
    });
    on("pointercancel", (event) => {
      if (isLast(event)) this.last = undefined;
    });
    on("pointerup", (event) => {
      if (this.last && isLast(event)) this.last.liftedAt = timeOf(event);
    });
  }

  /**
   * The press a click ends, which is over with it. A click of the keyboard long after a tap has
   * nothing to do with it.
   */
  endedBy(click: Event): Press | undefined {
    const { last } = this;
    if (last?.liftedAt === undefined) return undefined;
    this.last = undefined;
    const elapsed = timeOf(click) - last.liftedAt;
    return elapsed >= 0 && elapsed < CLICK_MS ? last : undefined;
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

const buttonIn = (path: EventTarget[]): HTMLButtonElement | undefined =>
  path.find((target) => target instanceof HTMLButtonElement);

/** Whether a button belongs to this project, not to Home Assistant or to a card of somebody else. */
function isOurs(button: HTMLButtonElement): boolean {
  const root = button.getRootNode();
  return root instanceof ShadowRoot && root.host.localName.startsWith(OUR_ELEMENTS);
}

/**
 * Lets a tap count only on the button it began on, in everything of this project. When something
 * moves under a finger, the click goes to what lies there when the finger is lifted. It listens on
 * the whole page, because one card can push another one away.
 *
 * It compares elements. Draw buttons that can come and go with `repeat` and a key, or Lit makes the
 * one below the finger another one.
 */
export function guardButtons(): void {
  const presses = new Presses(window);
  window.addEventListener(
    "click",
    (event) => {
      const press = presses.endedBy(event);
      const clicked = buttonIn(event.composedPath());
      if (press && clicked && isOurs(clicked) && buttonIn(press.path) !== clicked) keepBack(event);
    },
    { capture: true },
  );
}
