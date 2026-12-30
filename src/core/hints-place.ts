import type { ReactiveController, ReactiveControllerHost } from "lit";

/** The card with the hints, as the header knows it. */
export interface HintsPlace extends HTMLElement {
  /** Brings the list into view and moves the focus to it. */
  showHints(): void;
}

const places = new Set<HintsPlace>();
const listeners = new Set<() => void>();

/** Announces the card while it is on the page; returns how to take it back. */
export function offerHints(place: HintsPlace): () => void {
  places.add(place);
  listeners.forEach((listener) => listener());
  return () => {
    places.delete(place);
    listeners.forEach((listener) => listener());
  };
}

/** The card with the hints that is on the page right now, also while it hides. */
export const hintsPlace = (): HintsPlace | undefined => [...places][0];

/** The elements around a node, also beyond shadow roots and slots. */
function* around(element: Element): Generator<Element> {
  let node: Node | null = element;
  while (node) {
    if (node instanceof Element) {
      yield node;
      node = node.assignedSlot ?? node.parentNode;
    } else node = node instanceof ShadowRoot ? node.host : null;
  }
}

/** Home Assistant leaves this much beside a column at most. */
const MARGIN_PX = 40;

/**
 * Whether the list is further down in the same column as the header, not beside it. A list without
 * hints has no size, so the first element around it that has one stands for it.
 */
export function isFurtherDown(header: Element, place: Element): boolean {
  const own = header.getBoundingClientRect();
  if (own.width === 0) return false;
  const shown = [...around(place)].find((element) => element.getBoundingClientRect().width > 0);
  if (!shown) return false;
  const other = shown.getBoundingClientRect();
  // Around both, only the width of the header tells whether there is a place beside it.
  if ([...around(header)].includes(shown)) return own.width >= other.width - 2 * MARGIN_PX;
  const shared = Math.min(own.right, other.right) - Math.max(own.left, other.left);
  return shared > 0 && other.top > own.top;
}

/** Tells the header whether it has to lead to the hints; asks again when a size changes. */
export class HintsBelow implements ReactiveController {
  isBelow = false;
  private stopListening: (() => void) | undefined;
  private observer: ResizeObserver | undefined;
  private observed: HintsPlace | undefined;

  constructor(private readonly host: ReactiveControllerHost & Element) {
    host.addController(this);
  }

  hostConnected(): void {
    this.observer = new ResizeObserver(this.check);
    this.observer.observe(this.host);
    listeners.add(this.check);
    this.stopListening = () => listeners.delete(this.check);
    this.check();
  }

  hostDisconnected(): void {
    this.stopListening?.();
    this.observer?.disconnect();
    this.observed = undefined;
  }

  private readonly check = (): void => {
    const place = hintsPlace();
    if (place !== this.observed) {
      if (this.observed) this.observer?.unobserve(this.observed);
      if (place) this.observer?.observe(place);
      this.observed = place;
    }
    const isBelow = place !== undefined && isFurtherDown(this.host, place);
    if (isBelow === this.isBelow) return;
    this.isBelow = isBelow;
    this.host.requestUpdate();
  };
}
