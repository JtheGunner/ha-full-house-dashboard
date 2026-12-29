import { css, html, LitElement, type PropertyValues } from "lit";
import { PendingValues } from "../core/pending";

const KEY_STEPS: Record<string, number> = {
  ArrowRight: 1,
  ArrowUp: 1,
  ArrowLeft: -1,
  ArrowDown: -1,
  PageUp: 10,
  PageDown: -10,
};
const DRAG_START_PX = 6;

/** A slim or thick bar with a knob. Fires `fh-change` with the value once the user lets go. */
export class FullHouseSlider extends LitElement {
  static override properties = {
    value: { type: Number },
    min: { type: Number },
    max: { type: Number },
    label: { type: String },
    unit: { type: String },
    kind: { type: String, reflect: true },
    disabled: { type: Boolean, reflect: true },
    dragged: { state: true },
  };

  static override styles = css`
    :host {
      display: block;
      height: max(36px, var(--slider-size, 6px));
      touch-action: pan-y;
    }
    .track {
      position: relative;
      height: 100%;
      cursor: pointer;
      outline: none;
    }
    /* A finger needs more room than the slider takes. */
    .track::before {
      content: "";
      position: absolute;
      inset: -4px 0;
    }
    .bar {
      position: absolute;
      inset: 50% 0 auto;
      height: var(--slider-size, 6px);
      translate: 0 -50%;
      border-radius: var(--slider-radius, 3px);
      overflow: hidden;
      background: var(--fh-track);
    }
    .track:focus-visible .bar {
      outline: 2px solid var(--fh-accent-text);
      outline-offset: 3px;
    }
    .fill {
      position: absolute;
      inset: 0 auto 0 0;
      background: var(--fh-fill);
      transition: width 0.2s;
    }
    .dragging .fill {
      transition: none;
    }
    .thumb {
      position: absolute;
      top: 50%;
      width: 22px;
      height: 22px;
      margin: -11px 0 0 -11px;
      border-radius: 50%;
      background: #fff;
      box-shadow: 0 1px 6px rgba(20, 30, 40, 0.35);
      transition:
        left 0.2s,
        scale 0.15s;
    }
    .dragging .thumb {
      transition: scale 0.15s;
      scale: 1.15;
    }
    :host([kind="temperature"]) .bar {
      background: linear-gradient(90deg, #ffb35c, #fff3e0 55%, #cfe2ff);
    }
    :host([kind="hue"]) .bar {
      background: linear-gradient(90deg, red, #ff0, lime, cyan, blue, magenta, red);
    }
    :host([kind="temperature"]) .fill,
    :host([kind="hue"]) .fill {
      display: none;
    }
    :host([disabled]) {
      opacity: 0.4;
      pointer-events: none;
    }
    @media (prefers-reduced-motion: reduce) {
      .fill,
      .thumb,
      .dragging .thumb {
        transition: none;
      }
    }
  `;

  declare value: number;
  declare min: number;
  declare max: number;
  declare label: string;
  /** Follows the number for screen readers, for example " %". */
  declare unit: string;
  declare kind: "fill" | "temperature" | "hue";
  declare disabled: boolean;
  declare dragged: number | undefined;

  private readonly pending = new PendingValues(this);
  private start: { x: number; pointerId: number } | undefined;

  constructor() {
    super();
    this.value = 0;
    this.min = 0;
    this.max = 100;
    this.label = "";
    this.unit = "";
    this.kind = "fill";
    this.disabled = false;
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("value")) this.pending.forget();
    if (this.disabled) this.onCancel();
  }

  protected override render() {
    const value = this.dragged ?? this.pending.value("value", this.value);
    const span = this.max - this.min || 1;
    const share = Math.min(1, Math.max(0, (value - this.min) / span)) * 100;
    return html`<div
      class="track ${this.dragged === undefined ? "" : "dragging"}"
      role="slider"
      tabindex=${this.disabled ? -1 : 0}
      aria-label=${this.label}
      aria-disabled=${this.disabled}
      aria-valuemin=${this.min}
      aria-valuemax=${this.max}
      aria-valuenow=${Math.round(value)}
      aria-valuetext=${`${Math.round(value)}${this.unit}`}
      @pointerdown=${this.onDown}
      @pointermove=${this.onMove}
      @pointerup=${this.onUp}
      @pointercancel=${this.onCancel}
      @click=${(event: Event) => event.stopPropagation()}
      @keydown=${this.onKey}
    >
      <div class="bar"><div class="fill" style="width:${share}%"></div></div>
      <div class="thumb" style="left:clamp(11px, ${share}%, calc(100% - 11px))"></div>
    </div>`;
  }

  private valueAt(event: PointerEvent): number {
    const box = this.getBoundingClientRect();
    const share = Math.min(1, Math.max(0, (event.clientX - box.left) / (box.width || 1)));
    return Math.round(this.min + share * (this.max - this.min));
  }

  private onDown(event: PointerEvent): void {
    if (event.button !== 0) return;
    this.start = { x: event.clientX, pointerId: event.pointerId };
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  }

  private onMove(event: PointerEvent): void {
    if (this.start?.pointerId !== event.pointerId) return;
    if (this.dragged === undefined && Math.abs(event.clientX - this.start.x) < DRAG_START_PX)
      return;
    this.dragged = this.valueAt(event);
  }

  private onUp(event: PointerEvent): void {
    if (this.start?.pointerId !== event.pointerId) return;
    this.commit(this.valueAt(event));
  }

  /** The browser took the gesture over, for example to scroll: nothing changes. */
  private onCancel(): void {
    this.start = undefined;
    this.dragged = undefined;
  }

  private onKey(event: KeyboardEvent): void {
    // The focus stays on a slider that is disabled while someone uses it.
    if (this.disabled) return;
    const step = KEY_STEPS[event.key];
    let next: number | undefined;
    if (step !== undefined)
      next = this.pending.value("value", this.value) + (step * (this.max - this.min)) / 100;
    if (event.key === "Home") next = this.min;
    if (event.key === "End") next = this.max;
    if (next === undefined) return;
    event.preventDefault();
    this.commit(Math.round(Math.min(this.max, Math.max(this.min, next))));
  }

  private commit(value: number): void {
    this.start = undefined;
    this.dragged = undefined;
    this.pending.choose("value", value);
    this.dispatchEvent(new CustomEvent("fh-change", { detail: { value } }));
  }
}
