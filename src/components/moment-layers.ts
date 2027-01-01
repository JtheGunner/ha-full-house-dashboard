import { css } from "lit";
import type { MomentConfig } from "../core/config";
import type { Choice, Moment } from "../core/moment/engine";

/** By somebody's hand, or on its own. */
export type Pace = "quick" | "slow";

/** One, two or three rows of tiles. */
export const STAGE_PX: Record<NonNullable<MomentConfig["height"]>, number> = {
  small: 60,
  medium: 128,
  large: 196,
};

const LEAVE_MS = 450;
const ENTER_MS = 700;
/** Nearly as long as the old content takes to go, so that two texts are never legible in one place. */
const ENTER_DELAY_MS = 400;
const QUICK_MS = 180;
const FADE_MS: Record<Pace, number> = { slow: ENTER_DELAY_MS + ENTER_MS, quick: QUICK_MS };
/** For how long new content takes no taps, because it can hardly be seen yet. */
const VEILED_MS: Record<Pace, number> = {
  slow: ENTER_DELAY_MS + ENTER_MS / 2,
  quick: QUICK_MS,
};
/** How long a fade waits for a new card; somebody who taps wants to see something soon. */
const READY_MS: Record<Pace, number> = { slow: 2000, quick: 300 };

/** The key of what is shown while its rule is one of former settings; no choice has it. */
const FORMER = "former";

/** One content on the stage, with its title in the head. */
export interface Layer {
  id: number;
  choice: Choice;
  /** Whether it applies, or did until its time was over; else somebody has browsed to it. */
  isCurrent: boolean;
  /** Not known before it was drawn. */
  height?: number;
}

interface LayersHost {
  requestUpdate(): void;
  /** Whether nothing may move. */
  isCalm(): boolean;
  /** Asked right before a change that comes on its own. */
  isStillDue(next: Layer): boolean;
}

export const momentLayerStyles = css`
  /* It cuts what is too high, but not the outlines and shadows of what fits. */
  .stage {
    display: grid;
    grid-template: minmax(0, 1fr) / minmax(0, 1fr);
    align-items: start;
    box-sizing: content-box;
    height: ${STAGE_PX.medium}px;
    margin: -1px -8px;
    padding: 1px 8px;
    overflow: hidden;
  }
  :host([size="small"]) .stage {
    height: ${STAGE_PX.small}px;
  }
  :host([size="large"]) .stage {
    height: ${STAGE_PX.large}px;
  }
  .stage.whole {
    padding-bottom: 28px;
  }
  .layer {
    grid-area: 1 / 1;
    min-width: 0;
  }
  .layer.own {
    touch-action: pan-y;
  }
  .waiting {
    opacity: 0;
  }
  .leaving {
    animation: leave ${LEAVE_MS}ms ease-in both;
  }
  .entering {
    animation: enter ${ENTER_MS}ms ease-out ${ENTER_DELAY_MS}ms both;
  }
  .quick :is(.leaving, .entering) {
    animation-duration: ${QUICK_MS}ms;
    animation-delay: 0s;
  }
  @keyframes leave {
    to {
      opacity: 0;
    }
  }
  @keyframes enter {
    from {
      opacity: 0;
    }
  }
`;

/**
 * What lies on the stage of the moment area. There are never more than two layers: the one that is
 * shown, and either the one that gives way to it or the one that is made ready to follow.
 */
export class MomentLayers {
  shown: Layer | undefined;
  leaving: Layer | undefined;
  next: Layer | undefined;
  pace: Pace = "slow";
  /** Since when what is shown takes taps, by `performance.now()`; it can lie ahead. */
  openSince = -Infinity;
  /** Whether what is shown can hardly be seen yet. */
  isVeiled = false;
  private awaited: Layer | undefined;
  private lastId = 0;
  private veilTimer: ReturnType<typeof setTimeout> | undefined;
  /** For the end of a fade, or of the wait before it. */
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly host: LayersHost) {}

  /** From back to front. */
  get all(): Layer[] {
    return [this.leaving, this.shown, this.next].filter((layer) => layer !== undefined);
  }

  get isBusy(): boolean {
    return this.leaving !== undefined || this.next !== undefined;
  }

  /** The class of a layer and of its title. */
  lookOf(layer: Layer): string {
    if (layer === this.next) return "waiting";
    if (layer === this.leaving) return "leaving";
    return this.leaving ? "entering" : "";
  }

  /** At once and without a fade. */
  show(choice: Choice): void {
    const { shown } = this;
    if (shown?.choice.key === choice.key) return;
    if (shown) this.openAfter();
    // Other settings only change what is there: often just a name or a time is another one.
    if (shown?.choice.key === FORMER) {
      this.shown = { ...shown, choice, isCurrent: true };
      return;
    }
    this.shown = this.layerOf(choice, true);
  }

  /** Makes the content that follows, unseen; the fade begins once it is there. */
  prepare(choice: Choice, isCurrent: boolean, pace: Pace): void {
    this.pace = pace;
    this.next = this.layerOf(choice, isCurrent);
  }

  /** Once the layer that follows is on the page; `ready` tells when its cards are made. */
  awaitNext(ready: () => Promise<void> | undefined): void {
    const { next } = this;
    if (!next || next === this.awaited) return;
    this.awaited = next;
    const begin = (): void => {
      if (this.next === next) this.begin(next);
    };
    this.timer = setTimeout(begin, READY_MS[this.pace]);
    void ready()?.then(begin);
  }

  /** At least later than the press of a tap that is not over yet when the content changes. */
  private openAfter(ms = 1): void {
    this.openSince = Math.max(this.openSince, performance.now() + ms);
  }

  /** Ends a fade at once, and gives up one that has not begun. */
  settle(): void {
    clearTimeout(this.timer);
    clearTimeout(this.veilTimer);
    this.isVeiled = false;
    this.leaving = undefined;
    this.next = undefined;
  }

  clear(): void {
    this.settle();
    this.shown = undefined;
  }

  /** The keys of the rules are their places, so other settings make those of before worthless. */
  outdate(): void {
    this.settle();
    if (this.shown) this.shown.choice = { ...this.shown.choice, key: FORMER };
  }

  /** Follows new events and times of the rules. One whose time is over stays as it was until it goes. */
  refresh({ current, day }: Moment): void {
    for (const layer of [this.shown, this.next]) {
      if (!layer) continue;
      const { key } = layer.choice;
      if (key === current.key) {
        layer.choice = current;
        layer.isCurrent = true;
      } else if (!layer.isCurrent)
        layer.choice = day.find((choice) => choice.key === key) ?? layer.choice;
    }
  }

  private layerOf(choice: Choice, isCurrent: boolean): Layer {
    return { id: ++this.lastId, choice, isCurrent };
  }

  private begin(next: Layer): void {
    const { pace, host } = this;
    clearTimeout(this.timer);
    this.next = undefined;
    host.requestUpdate();
    if (pace === "slow" && !host.isStillDue(next)) return;
    if (host.isCalm()) this.openAfter();
    else this.fade();
    this.shown = next;
  }

  private fade(): void {
    const { pace, host } = this;
    this.leaving = this.shown;
    this.isVeiled = true;
    this.openAfter(VEILED_MS[pace]);
    this.veilTimer = setTimeout(() => {
      this.isVeiled = false;
      host.requestUpdate();
    }, VEILED_MS[pace]);
    this.timer = setTimeout(() => {
      this.leaving = undefined;
      host.requestUpdate();
    }, FADE_MS[pace]);
  }
}
