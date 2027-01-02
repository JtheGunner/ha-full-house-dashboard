import type { ReactiveController, ReactiveControllerHost } from "lit";

/** From when on a press is a long one, as in Home Assistant. */
const HOLD_MS = 500;
/** How far a finger may move and still hold. */
const MOVE_PX = 10;
/** How long after a finger was lifted a click still belongs to it. */
const CLICK_MS = 400;
/** What lifting the finger sets off, depending on the browser. */
const AFTERMATH = ["click", "contextmenu"];

interface Press {
  element: Element;
  pointerId: number;
  /** Where the finger came down; it stays within `MOVE_PX` of it. */
  x: number;
  y: number;
  open: () => void;
  isOpened: boolean;
}

/** Whether the element still lies where the finger came down. */
function isBelow({ element, x, y }: Press): boolean {
  if (!element.isConnected) return false;
  const { left, right, top, bottom } = element.getBoundingClientRect();
  return x >= left && x <= right && y >= top && y <= bottom;
}

function keepBack(event: Event): void {
  event.preventDefault();
  event.stopPropagation();
}

/**
 * Opens something when a finger or the left button of the mouse holds an element, and with a right
 * click. Safari on a phone or tablet reports no `contextmenu` for a long press, so the time is taken
 * here. What opens lies below the finger by then: lifting it has no effect there.
 */
export class LongPress implements ReactiveController {
  private press: Press | undefined;
  private timer: ReturnType<typeof setTimeout> | undefined;
  /** Ends all listeners of the press. */
  private listening: AbortController | undefined;

  constructor(host: Pick<ReactiveControllerHost, "addController">) {
    host.addController(this);
  }

  hostDisconnected(): void {
    this.forget();
  }

  /** For `pointerdown` on the element. */
  start(event: PointerEvent, open: () => void): void {
    this.forget();
    if (!event.isPrimary || event.button !== 0) return;
    const { pointerId, clientX: x, clientY: y } = event;
    const element = event.currentTarget as Element;
    this.press = { element, pointerId, x, y, open, isOpened: false };
    this.timer = setTimeout(() => this.onHeld(), HOLD_MS);
    this.listening = new AbortController();
    const options = { capture: true, signal: this.listening.signal };
    // A touch ends where it began. Once that is off the page, the window hears nothing of it.
    for (const target of [window, ...event.composedPath().slice(0, 1)]) {
      target.addEventListener("pointermove", this.onMove, options);
      target.addEventListener("pointerup", this.onEnd, options);
      target.addEventListener("pointercancel", this.onEnd, options);
    }
    // Another finger makes it a different gesture, or begins the next one.
    window.addEventListener("pointerdown", () => this.forget(), options);
  }

  /** For `contextmenu` on the element: a right click, or the browser's own long press. */
  onContextMenu(event: Event, open: () => void): void {
    event.preventDefault();
    if (this.press) this.open();
    else open();
  }

  /** Like `guardTaps`, which hears nothing of this: it counts only on what the press began on. */
  private onHeld(): void {
    const { press } = this;
    if (press && isBelow(press)) this.open();
    else this.forget();
  }

  private open(): void {
    const { press, listening } = this;
    if (!press || !listening || press.isOpened) return;
    clearTimeout(this.timer);
    press.isOpened = true;
    for (const type of AFTERMATH)
      window.addEventListener(type, keepBack, { capture: true, signal: listening.signal });
    press.open();
  }

  private readonly onMove = (event: Event): void => {
    const { press } = this;
    const { pointerId, clientX, clientY } = event as PointerEvent;
    if (!press || press.isOpened || press.pointerId !== pointerId) return;
    if (Math.hypot(clientX - press.x, clientY - press.y) > MOVE_PX) this.forget();
  };

  private readonly onEnd = (event: Event): void => {
    const { press } = this;
    if (press?.pointerId !== (event as PointerEvent).pointerId) return;
    if (!press.isOpened) return this.forget();
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.forget(), CLICK_MS);
  };

  private forget(): void {
    clearTimeout(this.timer);
    this.listening?.abort();
    this.press = undefined;
  }
}
