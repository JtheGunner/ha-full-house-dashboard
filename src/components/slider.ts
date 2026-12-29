import { css, html, LitElement, type PropertyValues } from "lit";

const KEY_STEPS: Record<string, number> = {
  ArrowRight: 1,
  ArrowUp: 1,
  ArrowLeft: -1,
  ArrowDown: -1,
  PageUp: 10,
  PageDown: -10,
};
const DRAG_START_PX = 6;
/** How long a chosen value is shown while the device has not reported one. */
const CONFIRM_MS = 5000;

/** A filled bar. Fires `fh-change` with the value once the user lets go. */
export class FullHouseSlider extends LitElement {
  static override properties = {
    value: { type: Number },
    min: { type: Number },
    max: { type: Number },
    label: { type: String },
    valueText: { type: String, attribute: "value-text" },
    kind: { type: String, reflect: true },
    disabled: { type: Boolean, reflect: true },
    dragged: { state: true },
    chosen: { state: true },
  };

  static override styles = css`
    :host {
      display: block;
      height: var(--slider-height, 42px);
      border-radius: var(--fh-radius-control);
      touch-action: pan-y;
    }
    .track {
      position: relative;
      height: 100%;
      border-radius: inherit;
      overflow: hidden;
      cursor: pointer;
      background: rgba(var(--color), 0.2);
    }
    .track:focus-visible {
      outline: 2px solid rgb(var(--fh-blue));
      outline-offset: 2px;
    }
    .fill {
      position: absolute;
      inset: 0 auto 0 0;
      background: rgb(var(--color));
      transition: width 0.2s;
    }
    .dragging .fill,
    .dragging .thumb {
      transition: none;
    }
    .thumb {
      display: none;
      position: absolute;
      top: 6px;
      bottom: 6px;
      width: 8px;
      margin-left: -4px;
      border-radius: var(--fh-radius-thumb);
      background: var(--fh-thumb);
      box-shadow: var(--fh-shadow-thumb);
      transition: left 0.2s;
    }
    :host([kind="temperature"]) .track {
      background: linear-gradient(90deg, #ffb35c, #fff3e0 55%, #cfe2ff);
    }
    :host([kind="hue"]) .track {
      background: linear-gradient(90deg, red, #ff0, lime, cyan, blue, magenta, red);
    }
    :host([kind="temperature"]) .fill,
    :host([kind="hue"]) .fill {
      display: none;
    }
    :host([kind="temperature"]) .thumb,
    :host([kind="hue"]) .thumb {
      display: block;
    }
    :host([disabled]) {
      opacity: 0.4;
      pointer-events: none;
    }
    @media (prefers-reduced-motion: reduce) {
      .fill,
      .thumb {
        transition: none;
      }
    }
  `;

  declare value: number;
  declare min: number;
  declare max: number;
  declare label: string;
  declare valueText: string;
  declare kind: "fill" | "temperature" | "hue";
  declare disabled: boolean;
  declare dragged: number | undefined;
  declare chosen: number | undefined;

  private confirmTimer: ReturnType<typeof setTimeout> | undefined;
  private start: { x: number; pointerId: number } | undefined;

  constructor() {
    super();
    this.value = 0;
    this.min = 0;
    this.max = 100;
    this.label = "";
    this.valueText = "";
    this.kind = "fill";
    this.disabled = false;
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.forgetChosen();
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("value")) this.forgetChosen();
  }

  protected override render() {
    const value = this.dragged ?? this.chosen ?? this.value;
    const span = this.max - this.min || 1;
    const share = Math.min(1, Math.max(0, (value - this.min) / span)) * 100;
    return html`<div
      class="track ${this.dragged === undefined ? "" : "dragging"}"
      role="slider"
      tabindex=${this.disabled ? -1 : 0}
      aria-label=${this.label}
      aria-valuemin=${this.min}
      aria-valuemax=${this.max}
      aria-valuenow=${Math.round(value)}
      aria-valuetext=${this.valueText || String(Math.round(value))}
      @pointerdown=${this.onDown}
      @pointermove=${this.onMove}
      @pointerup=${this.onUp}
      @pointercancel=${this.onCancel}
      @click=${(event: Event) => event.stopPropagation()}
      @keydown=${this.onKey}
    >
      <div class="fill" style="width:${share}%"></div>
      <div class="thumb" style="left:clamp(10px, ${share}%, calc(100% - 10px))"></div>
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
    const step = KEY_STEPS[event.key];
    let next: number | undefined;
    if (step !== undefined)
      next = (this.chosen ?? this.value) + (step * (this.max - this.min)) / 100;
    if (event.key === "Home") next = this.min;
    if (event.key === "End") next = this.max;
    if (next === undefined) return;
    event.preventDefault();
    this.commit(Math.round(Math.min(this.max, Math.max(this.min, next))));
  }

  private forgetChosen(): void {
    clearTimeout(this.confirmTimer);
    this.chosen = undefined;
  }

  private commit(value: number): void {
    this.start = undefined;
    this.dragged = undefined;
    this.chosen = value;
    clearTimeout(this.confirmTimer);
    this.confirmTimer = setTimeout(() => this.forgetChosen(), CONFIRM_MS);
    this.dispatchEvent(new CustomEvent("fh-change", { detail: { value } }));
  }
}
