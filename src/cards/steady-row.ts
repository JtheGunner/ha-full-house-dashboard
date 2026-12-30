import type { LitElement, ReactiveController } from "lit";

/** So long after a touch nothing comes or goes, so that a second tap does not hit something else. */
const REST_MS = 500;
/** What ends a touch; a finger that swipes goes on after `pointercancel`. */
const ENDS = ["pointerup", "pointercancel", "touchend", "touchcancel"];

/** The element with the focus, also inside of its own shadow root. */
function focusedIn(root: ParentNode & DocumentOrShadowRoot): Element | null {
  const element = root.activeElement;
  return (element?.shadowRoot && focusedIn(element.shadowRoot)) ?? element;
}

/**
 * Keeps what somebody sees and touches in place, in a row `.row` that scrolls sideways: while a
 * finger is on it, its pieces stay the same ones, see `isHeld`. When others come or go later, the row
 * is scrolled along with what is in view, unless it stands at its start. A piece that goes hands the
 * focus of the keyboard on to its neighbour.
 */
export class SteadyRow implements ReactiveController {
  private isTouched = false;
  /** Where the end of a touch is told. */
  private targets: EventTarget[] = [];
  private timer: ReturnType<typeof setTimeout> | undefined;
  private isScrolled = false;
  /** Where the pieces in view were before the update, the one to follow first. */
  private places: [piece: Element, left: number][] = [];
  private focused: { piece: Element; index: number } | undefined;

  constructor(private readonly host: LitElement) {
    host.addController(this);
  }

  hostDisconnected(): void {
    this.stopListening();
    clearTimeout(this.timer);
    this.timer = undefined;
    this.isTouched = false;
    // The browser forgets the place of a row that leaves the page.
    this.isScrolled = false;
  }

  /** Whether the pieces must stay the ones they are. */
  get isHeld(): boolean {
    return this.isTouched || this.timer !== undefined;
  }

  readonly onPointerDown = (event: Event): void => {
    clearTimeout(this.timer);
    this.timer = undefined;
    if (this.isTouched) return;
    this.isTouched = true;
    // It can end anywhere on the page. A touch ends where it began, also when that has been taken off
    // the page since, such as the button of a device that has gone off: then the window hears nothing.
    this.targets = [window, ...event.composedPath().slice(0, 1)];
    for (const target of this.targets)
      for (const end of ENDS) target.addEventListener(end, this.onEnd);
  };

  readonly onScroll = (event: Event): void => {
    this.isScrolled = Math.abs((event.currentTarget as Element).scrollLeft) >= 1;
    // After a swipe the row runs on for a while.
    if (this.timer !== undefined) this.rest();
  };

  /** With the keyboard, the whole piece comes into view and not only its button. */
  readonly onFocus = (): void => {
    const piece = this.focusedPiece;
    piece?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };

  private readonly onEnd = (event: Event): void => {
    const { pointerType } = event as PointerEvent;
    if (event.type === "pointercancel" && pointerType === "touch") return;
    this.stopListening();
    this.isTouched = false;
    this.rest();
  };

  private stopListening(): void {
    for (const target of this.targets)
      for (const end of ENDS) target.removeEventListener(end, this.onEnd);
    this.targets = [];
  }

  private rest(): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.timer = undefined;
      this.host.requestUpdate();
    }, REST_MS);
  }

  private get row(): Element | null {
    return this.host.renderRoot.querySelector(".row");
  }

  /** The piece that has the focus of the keyboard; a tap leaves a focus as well. */
  private get focusedPiece(): Element | undefined {
    const { shadowRoot } = this.host;
    const isByKeyboard = shadowRoot && focusedIn(shadowRoot)?.matches(":focus-visible");
    return (isByKeyboard && shadowRoot.activeElement) || undefined;
  }

  hostUpdate(): void {
    this.places = [];
    this.focused = undefined;
    const row = this.host.hasUpdated ? this.row : null;
    if (!row) return;
    const pieces = [...row.children];
    const piece = this.focusedPiece;
    if (piece) this.focused = { piece, index: pieces.indexOf(piece) };
    if (!this.isScrolled && !this.focused) return;
    const { left, right } = row.getBoundingClientRect();
    this.places = pieces
      .map((element) => ({ element, box: element.getBoundingClientRect() }))
      .filter(({ box }) => box.left >= left - 1 && box.right <= right + 1)
      .sort((a, b) => Number(b.element === piece) - Number(a.element === piece))
      .map(({ element, box }) => [element, box.left]);
  }

  hostUpdated(): void {
    const { row, places, focused } = this;
    if (!row) {
      // The next one stands at its start.
      this.isScrolled = false;
      return;
    }
    const kept = places.find(([piece]) => piece.parentNode === row);
    if (kept) {
      const moved = kept[0].getBoundingClientRect().left - kept[1];
      // To the right in both directions of writing.
      if (Math.abs(moved) >= 1) row.scrollLeft += moved;
    }
    if (!focused || focused.piece.parentNode === row) return;
    const next = row.children[Math.min(focused.index, row.children.length - 1)];
    next?.shadowRoot?.querySelector("button")?.focus();
  }
}
