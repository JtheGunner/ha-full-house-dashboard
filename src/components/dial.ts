import { css, html, LitElement, svg, type PropertyValues } from "lit";
import { PendingValues } from "../core/pending";

const CENTER = 130;
const RADIUS = 96;
/** The ring starts at the bottom left and leaves a gap at the bottom. */
const START = 135;
const SWEEP = 270;
const TICKS = 54;

const point = (degrees: number, radius: number): string => {
  const angle = ((degrees + START) * Math.PI) / 180;
  const at = (value: number): string => (CENTER + radius * value).toFixed(1);
  return `${at(Math.cos(angle))} ${at(Math.sin(angle))}`;
};

const RING = `M${point(0, RADIUS)}A${RADIUS} ${RADIUS} 0 1 1 ${point(SWEEP, RADIUS)}`;
const KNOB = `M${point(0, RADIUS)}h0.01`;
const TICK_PATHS = Array.from({ length: TICKS + 1 }, (_, index) => {
  const degrees = (index / TICKS) * SWEEP;
  return `M${point(degrees, 112)}L${point(degrees, index % 9 === 0 ? 124 : 118)}`;
});

const KEYS: Record<string, number> = {
  ArrowRight: 1,
  ArrowUp: 1,
  ArrowLeft: -1,
  ArrowDown: -1,
  PageUp: 4,
  PageDown: -4,
};

/** A ring to turn, for a temperature. Fires `fh-change` once the user lets go. */
export class FullHouseDial extends LitElement {
  static override properties = {
    value: { type: Number },
    min: { type: Number },
    max: { type: Number },
    step: { type: Number },
    label: { type: String },
    note: { type: String },
    format: { attribute: false },
    disabled: { type: Boolean, reflect: true },
    dragged: { state: true },
  };

  static override styles = css`
    :host {
      display: block;
      position: relative;
      max-width: 260px;
      width: 100%;
      margin: auto;
      container-type: inline-size;
    }
    svg {
      display: block;
      width: 100%;
      overflow: visible;
      fill: none;
      stroke-linecap: round;
    }
    .ring {
      stroke: var(--fh-dial-rest);
      stroke-width: var(--fh-size-dial);
    }
    .value {
      stroke: var(--fh-accent);
      stroke-width: var(--fh-size-dial);
      transition: stroke-dasharray 0.3s ease-out;
    }
    .ticks {
      opacity: var(--fh-opacity-dial-ticks);
      stroke: var(--fh-track);
      stroke-width: 2;
    }
    .ticks .on {
      stroke: var(--fh-accent-text);
    }
    .ticks path {
      transition: stroke 0.3s;
    }
    .knob {
      transform-origin: ${CENTER}px ${CENTER}px;
      transition: transform 0.3s ease-out;
    }
    .knob path {
      stroke: var(--fh-accent);
      stroke-width: var(--fh-size-dial-knob);
    }
    .knob path + path {
      stroke: #fff;
      stroke-width: 15px;
    }
    .dragging :is(.value, .knob, .ticks path) {
      transition: none;
    }
    /* Only the ring itself takes the finger; the page still scrolls everywhere else. */
    .touch {
      stroke: transparent;
      stroke-width: 48px;
      pointer-events: stroke;
      touch-action: none;
      cursor: grab;
      outline: none;
    }
    :host([disabled]) :is(svg, output) {
      opacity: 0.4;
    }
    :host([disabled]) :is(.value, .knob) {
      visibility: hidden;
    }
    :host([disabled]) .touch {
      pointer-events: none;
    }
    .dragging .touch {
      cursor: grabbing;
    }
    svg:has(.touch:focus-visible) {
      outline: 2px solid var(--fh-accent-text);
      outline-offset: 4px;
      border-radius: var(--fh-radius);
    }
    .center {
      position: absolute;
      inset: 15% 0 0;
      display: grid;
      place-content: center;
      gap: 6px;
      text-align: center;
      pointer-events: none;
    }
    output {
      font-size: clamp(30px, 23cqw, 54px);
      line-height: 1;
      font-weight: var(--fh-weight-title);
      letter-spacing: -0.04em;
      font-variant-numeric: tabular-nums;
    }
    /* Narrower than the ring; what is longer takes a second line. */
    .note {
      max-width: 60cqw;
      margin: auto;
      font-size: 14px;
      color: var(--fh-text-soft);
    }
    @media (prefers-reduced-motion: reduce) {
      * {
        transition: none !important;
      }
    }
  `;

  declare value: number;
  declare min: number;
  declare max: number;
  declare step: number;
  declare label: string;
  declare note: string;
  declare format: (value: number) => string;
  /** Shows no value and takes none, for a device that is off. */
  declare disabled: boolean;
  declare dragged: number | undefined;

  private readonly pending = new PendingValues(this);
  private pointerId: number | undefined;

  constructor() {
    super();
    this.value = 0;
    this.min = 0;
    this.max = 100;
    this.step = 1;
    this.label = "";
    this.note = "";
    this.format = String;
    this.disabled = false;
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("value")) this.pending.forget();
    if (this.disabled) this.onCancel();
  }

  private get current(): number {
    return this.dragged ?? this.pending.value("value", this.value);
  }

  private shareOf(value: number): number {
    return Math.min(1, Math.max(0, (value - this.min) / (this.max - this.min || 1)));
  }

  protected override render() {
    const value = this.current;
    const share = this.disabled ? 0 : this.shareOf(value);
    const text = this.disabled ? "–" : this.format(value);
    return html`<svg viewBox="0 0 260 226" class=${this.dragged === undefined ? "" : "dragging"}>
        <g class="ticks">
          ${TICK_PATHS.map(
            (path, index) =>
              svg`<path class=${!this.disabled && index / TICKS <= share ? "on" : ""} d=${path} />`,
          )}
        </g>
        <path class="ring" d=${RING} />
        <path class="value" pathLength="100" stroke-dasharray="${share * 100} 200" d=${RING} />
        <g class="knob" style="transform:rotate(${share * SWEEP}deg)">
          <path d=${KNOB} />
          <path d=${KNOB} />
        </g>
        <path
          class="touch"
          d=${RING}
          role="slider"
          tabindex=${this.disabled ? -1 : 0}
          aria-disabled=${this.disabled}
          aria-label=${this.label}
          aria-valuemin=${this.min}
          aria-valuemax=${this.max}
          aria-valuenow=${value}
          aria-valuetext=${text}
          @pointerdown=${this.onDown}
          @pointermove=${this.onMove}
          @pointerup=${this.onUp}
          @pointercancel=${this.onCancel}
          @keydown=${this.onKey}
        />
      </svg>
      <div class="center">
        <output>${text}</output>
        <span class="note">${this.note}</span>
      </div>`;
  }

  private toStep(value: number): number {
    const rounded = Number((Math.round(value / this.step) * this.step).toFixed(2));
    return Math.min(this.max, Math.max(this.min, rounded));
  }

  private valueAt(event: PointerEvent): number {
    const box = this.getBoundingClientRect();
    const scale = box.width / 260 || 1;
    const x = event.clientX - box.left - CENTER * scale;
    const y = event.clientY - box.top - CENTER * scale;
    const turned = ((Math.atan2(y, x) * 180) / Math.PI - START + 720) % 360;
    // In the gap the nearer end counts.
    const degrees = turned > SWEEP + (360 - SWEEP) / 2 ? 0 : Math.min(SWEEP, turned);
    return this.toStep(this.min + (degrees / SWEEP) * (this.max - this.min));
  }

  private onDown(event: PointerEvent): void {
    if (event.button !== 0 || this.disabled) return;
    this.pointerId = event.pointerId;
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    this.dragged = this.valueAt(event);
  }

  private onMove(event: PointerEvent): void {
    if (this.pointerId !== event.pointerId || this.dragged === undefined) return;
    const next = this.valueAt(event);
    // Across the gap the value would jump from one end to the other.
    if (Math.abs(this.shareOf(next) - this.shareOf(this.dragged)) < 0.5) this.dragged = next;
  }

  private onUp(event: PointerEvent): void {
    if (this.pointerId !== event.pointerId || this.dragged === undefined) return;
    this.commit(this.dragged);
  }

  private onCancel(): void {
    this.pointerId = undefined;
    this.dragged = undefined;
  }

  private onKey(event: KeyboardEvent): void {
    if (this.disabled) return;
    const steps = KEYS[event.key];
    let next = steps === undefined ? undefined : this.current + steps * this.step;
    if (event.key === "Home") next = this.min;
    if (event.key === "End") next = this.max;
    if (next === undefined) return;
    event.preventDefault();
    this.commit(this.toStep(next));
  }

  private commit(value: number): void {
    this.onCancel();
    this.pending.choose("value", value);
    this.dispatchEvent(new CustomEvent("fh-change", { detail: { value } }));
  }
}
