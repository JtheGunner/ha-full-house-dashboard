const SWIPE_PX = 40;
/** By how much more a finger has to move across than up or down. */
const STEEPNESS = 2;
/** How long after a swipe a click still belongs to it. */
const CLICK_MS = 400;

export type SwipeStep = "next" | "previous";

interface Point {
  x: number;
  y: number;
}

/**
 * What a finger asked for that moved so far; nothing when it was short or rather a scroll. The next
 * comes from where a line ends, which from right to left is on the left.
 */
export function swipeOf(from: Point, to: Point, isRightToLeft = false): SwipeStep | undefined {
  const [across, down] = [to.x - from.x, to.y - from.y];
  if (Math.abs(across) < SWIPE_PX || Math.abs(across) < STEEPNESS * Math.abs(down))
    return undefined;
  return across < 0 !== isRightToLeft ? "next" : "previous";
}

const pointOf = ({ clientX, clientY }: PointerEvent): Point => ({ x: clientX, y: clientY });

/**
 * Tells of swipes on an element. They only count where `start` listens for `pointerdown`, so that
 * the rest keeps its own gestures. It prevents no scrolling, only the click at the end of a swipe.
 */
export class Swipe {
  private from: (Point & { pointerId: number }) | undefined;
  private endedAt = -Infinity;

  constructor(host: HTMLElement, onSwipe: (step: SwipeStep) => void) {
    // First of all, so that a new gesture forgets the one before, wherever it begins.
    host.addEventListener("pointerdown", () => this.forget(), { capture: true });
    host.addEventListener("pointercancel", () => this.forget());
    host.addEventListener("pointerup", (event) => {
      const { from } = this;
      if (from?.pointerId !== event.pointerId) return;
      this.from = undefined;
      const isRightToLeft = getComputedStyle(host).direction === "rtl";
      const step = swipeOf(from, pointOf(event), isRightToLeft);
      if (!step) return;
      this.endedAt = performance.now();
      onSwipe(step);
    });
    host.addEventListener("click", this.onClick, { capture: true });
  }

  readonly start = (event: PointerEvent): void => {
    if (event.isPrimary && event.button === 0)
      this.from = { ...pointOf(event), pointerId: event.pointerId };
  };

  private forget(): void {
    this.from = undefined;
    this.endedAt = -Infinity;
  }

  private readonly onClick = (event: Event): void => {
    if (performance.now() - this.endedAt >= CLICK_MS) return;
    this.endedAt = -Infinity;
    event.preventDefault();
    event.stopPropagation();
  };
}
