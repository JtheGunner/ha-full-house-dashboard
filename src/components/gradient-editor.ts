import {
  css,
  html,
  LitElement,
  nothing,
  type PropertyValues,
  type TemplateResult,
  unsafeCSS,
} from "lit";
import { repeat } from "lit/directives/repeat.js";
import { type ColorsBackground, MAX_COLORS, readPlainColor } from "../core/background";
import { type Rgb, toCss } from "../core/color";
import {
  barCss,
  changePoint,
  colorAt,
  freestPlace,
  type Gradient,
  type Point,
  readGradient,
  swatchCss,
  withinBar,
  withPoint,
  writeGradient,
} from "../core/gradient-points";
import { languageOf, t, type LocaleKey } from "../core/i18n";
import type { HomeAssistant } from "../core/types";
import { editorStyles, listStyles } from "../popup/editor/editor-styles";

/** Only colours: shape and angle stay as they are when one is chosen. */
export const GRADIENT_TEMPLATES: ColorsBackground[] = [
  // Bright: mist, meadow.
  { colors: ["#dfe9f3 0", "#f4ece6 55", "#f7dfd3 100"] },
  { colors: ["#d9ebe6 0", "#eaf1dc 50", "#f6edd2 100"] },
  // Dark: night, forest.
  { colors: ["#0e1a2e 0", "#1b2f4a 55", "#27405a 100"] },
  { colors: ["#10211f 0", "#1c3a35 60", "#2f4a3c 100"] },
  // For both: sea, heather. No colour carries dark and white text, but these keep their hue.
  { colors: ["#6fabb8 0", "#8fa5cc 100"] },
  { colors: ["#a297c8 0", "#cc929f 100"] },
];

const KEY_STEPS: Record<string, number> = { ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 };
/** What a key moves along the bar, which runs the other way in some languages. */
const KEY_SIDES: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };
const KEY_ENDS: Record<string, number> = { Home: 0, End: 100 };
const DRAG_START_PX = 6;
/** Half of what a finger needs, so that the points at both ends lie within the bar. */
const INSET_PX = 22;

/** The last two take the place of the first one when something is dragged or a menu opens. */
const PRESS_ENDS = ["mouseup", "dragend", "contextmenu"];

/** One finger on the bar, on a point or beside them. */
interface Gesture {
  pointerId: number;
  x: number;
  y: number;
  /** The point that is held, and the gradient before it was moved. */
  held?: { point: Point; before: Gradient };
  hasMoved: boolean;
}

interface Field {
  /** What the text belongs to, for example "3-place". */
  key: string;
  /** What it says while nobody types. */
  text: string;
  class: string;
  label?: string;
  inputMode?: "decimal";
  problem: LocaleKey;
  isValid: (text: string) => boolean;
  /** Whether more letters can make the text valid, so that it is not wrong yet. */
  isBeginning: (text: string) => boolean;
  take: (text: string) => void;
}

const numberOf = (text: string): number => Number(text.replace(",", "."));

const placeOf = (text: string): number | undefined => {
  const place = /^\d+([.,]\d+)?$/.test(text.trim()) ? numberOf(text) : NaN;
  return place <= 100 ? Number(place.toFixed(2)) : undefined;
};

const isPlaceBeginning = (text: string): boolean =>
  /^(\d+[.,]?)?$/.test(text.trim()) && numberOf(text) <= 100;

const angleOf = (text: string): number | undefined =>
  /^-?\d+([.,]\d+)?$/.test(text.trim()) ? numberOf(text) : undefined;

const isAngleBeginning = (text: string): boolean => /^-?(\d+[.,]?)?$/.test(text.trim());

const isColorBeginning = (text: string): boolean =>
  /^#[\da-f]{0,6}$/i.test(text.trim()) ||
  (/^\s*(\d+\s*(,\s*(\d+\s*(,\s*)?)?)?)?$/.test(text) &&
    text.split(",").every((channel) => Number(channel) <= 255));

/**
 * Edits the colours of a background on a bar with points. Shows `value` and fires
 * `gradient-changed` with every change, also while a point is dragged, so that a preview follows.
 */
export class GradientEditor extends LitElement {
  static override properties = {
    hass: { attribute: false },
    value: { attribute: false },
    gradient: { state: true },
    selected: { state: true },
    drafts: { state: true },
    typing: { state: true },
    announcement: { state: true },
  };

  static override styles = [
    editorStyles,
    listStyles,
    css`
      :host {
        display: block;
        container-type: inline-size;
        color: var(--fh-text);
        font-family: var(--fh-font);
      }
      .editor,
      .rows,
      .side {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        align-content: start;
        gap: 12px;
      }
      /* Holds what is only for screen readers, which would make a dialog around it higher. */
      .editor {
        position: relative;
      }
      .track {
        position: relative;
        height: 44px;
        margin: 0 ${unsafeCSS(INSET_PX)}px;
        cursor: copy;
        touch-action: pan-y;
        user-select: none;
        -webkit-user-select: none;
        -webkit-tap-highlight-color: transparent;
      }
      .full {
        cursor: default;
      }
      .bar {
        position: absolute;
        inset: 0 -${unsafeCSS(INSET_PX)}px;
        border-radius: var(--fh-radius-control);
        box-shadow: inset 0 0 0 1px var(--fh-line);
      }
      .point {
        position: absolute;
        top: 0;
        z-index: 1;
        display: grid;
        place-items: center;
        width: 44px;
        height: 44px;
        margin-inline-start: -22px;
        cursor: grab;
        outline: none;
      }
      /* Above the others, so that the one that is used stays within reach where several lie. */
      .point.selected {
        z-index: 2;
      }
      .dragging,
      .dragging .point {
        cursor: grabbing;
      }
      /* A white and a dark ring: one of them stands out from whatever colour lies below. */
      .knob {
        box-sizing: border-box;
        width: 24px;
        height: 24px;
        border: 3px solid #fff;
        border-radius: 50%;
        box-shadow: 0 0 0 1px #15181c;
      }
      .selected .knob {
        box-shadow: 0 0 0 3px #15181c;
      }
      .point:focus-visible .knob {
        box-shadow:
          0 0 0 3px #15181c,
          0 0 0 6px #fff;
      }
      li .row {
        gap: 6px;
      }
      li.selected {
        box-shadow: 0 0 0 1px var(--fh-text-soft);
      }
      input[type="color"] {
        flex: none;
        width: 44px;
        height: 44px;
        padding: 6px;
        cursor: pointer;
      }
      input[type="color"]::-webkit-color-swatch-wrapper {
        padding: 0;
      }
      input[type="color"]::-webkit-color-swatch {
        border: 1px solid var(--fh-line);
        border-radius: 6px;
      }
      input[type="color"]::-moz-color-swatch {
        border: 1px solid var(--fh-line);
        border-radius: 6px;
      }
      input:not([type="color"]) {
        min-height: 44px;
        font-variant-numeric: tabular-nums;
      }
      input.hex {
        flex: 1;
        min-width: 0;
      }
      input.place,
      input.angle {
        flex: none;
        width: 62px;
        text-align: end;
      }
      /* On the ground of a popup, the colour of controls is hard to tell from it. */
      .add,
      .shape button,
      input.angle {
        background: var(--fh-surface);
        box-shadow: var(--fh-shadow);
      }
      input[aria-invalid="true"] {
        box-shadow: inset 0 0 0 2px var(--fh-warning);
      }
      .reason {
        padding: 6px 6px 2px;
      }
      .side .reason {
        padding: 0;
      }
      [aria-disabled="true"] {
        opacity: 0.4;
        cursor: default;
      }
      .shape {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }
      .shape button[aria-pressed="true"] {
        color: var(--fh-on-accent);
        background: var(--fh-accent);
      }
      .shape label {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .caption {
        font-size: 14px;
        font-weight: 600;
      }
      .templates {
        display: grid;
        grid-template-columns: repeat(6, minmax(0, 1fr));
        gap: 8px;
      }
      .templates button {
        min-width: 0;
        padding: 0;
        box-shadow: inset 0 0 0 1px var(--fh-line);
      }
      .templates button[aria-pressed="true"] {
        /* Inside, because the ring around a button is that of the keyboard focus. */
        box-shadow:
          inset 0 0 0 3px var(--fh-text),
          inset 0 0 0 5px var(--fh-surface);
      }
      /* Six in a row would be narrower than a finger needs. */
      @container (max-width: 303px) {
        .templates {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
      }
      /* The text of a colour would be cut in one line with everything else. */
      @container (max-width: 280px) {
        li .row {
          flex-wrap: wrap;
          justify-content: end;
        }
        input.hex {
          flex-basis: calc(100% - 50px);
        }
      }
      @container (min-width: 520px) {
        .editor {
          grid-template-columns: minmax(0, 1fr) minmax(0, 204px);
          column-gap: 20px;
        }
        .top {
          grid-column: 1 / -1;
        }
        .templates {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
      }
    `,
  ];

  declare hass: HomeAssistant | undefined;
  declare value: ColorsBackground | undefined;
  /** What is on the screen. Points keep their identity here, which `value` cannot tell. */
  declare gradient: Gradient | undefined;
  declare selected: number | undefined;
  /** Texts of fields that are being typed or are not valid. */
  declare drafts: Record<string, string>;
  /** The field that is being typed in. */
  declare typing: string | undefined;
  declare announcement: string;

  /**
   * The points in the order of their rows. It stays when one passes another: a row must not move
   * away from under a finger, and an element that is moved in the page loses the focus.
   */
  private order: number[] = [];
  private lastId = 0;
  private gesture: Gesture | undefined;
  /** The field that was left with a press that is not over yet. */
  private left: Field | undefined;
  private isPressed = false;

  constructor() {
    super();
    this.drafts = {};
    this.announcement = "";
  }

  override connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener("mousedown", this.onPress, true);
    for (const type of PRESS_ENDS) window.addEventListener(type, this.onRelease, true);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener("mousedown", this.onPress, true);
    for (const type of PRESS_ENDS) window.removeEventListener(type, this.onRelease, true);
    this.gesture = undefined;
    this.left = undefined;
    this.isPressed = false;
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("value")) this.takeValue();
  }

  /** The parent hands every change back; only a value that says something else is taken. */
  private takeValue(): void {
    if (!this.value) {
      this.gradient = undefined;
      return;
    }
    const next = readGradient(this.value, this.newId);
    if (this.gradient && isSame(next, this.gradient)) return;
    this.gesture = undefined;
    this.selected = undefined;
    this.drafts = {};
    this.gradient = next;
    this.order = next.points.map(({ id }) => id);
  }

  private readonly newId = (): number => {
    this.lastId += 1;
    return this.lastId;
  };

  private get isRightToLeft(): boolean {
    return getComputedStyle(this).direction === "rtl";
  }

  /** In the order of the rows, which is also that of their numbers. */
  private pointsInOrder({ points }: Gradient): Point[] {
    return this.order.flatMap((id) => points.find((point) => point.id === id) ?? []);
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass, gradient } = this;
    if (!hass || !gradient) return nothing;
    const points = this.pointsInOrder(gradient);
    return html`<div class="editor">
      <div class="top">${this.bar(hass, gradient, points)}</div>
      <div class="rows">
        <p class="note">${t(hass, "gradient_note")}</p>
        <ul>
          ${repeat(
            points,
            ({ id }) => id,
            (point, index) => this.row(hass, point, index + 1, points.length === 1),
          )}
        </ul>
        ${this.addButton(hass, points)}
      </div>
      <div class="side">${this.shape(hass, gradient)} ${this.templates(hass, gradient)}</div>
      <div class="announcement" aria-live="polite">${this.announcement}</div>
    </div>`;
  }

  private bar(hass: HomeAssistant, gradient: Gradient, points: Point[]): TemplateResult {
    const isFull = points.length >= MAX_COLORS;
    const isDragging = this.gesture?.held && this.gesture.hasMoved;
    return html`<div
      class="track ${isFull ? "full" : ""} ${isDragging ? "dragging" : ""}"
      role="group"
      aria-label=${t(hass, "gradient_colors")}
      @pointerdown=${this.onDown}
      @pointermove=${this.onMove}
      @pointerup=${this.onUp}
      @pointercancel=${this.onCancel}
      @lostpointercapture=${this.onLost}
    >
      <div
        class="bar"
        style="background:${barCss(gradient.points, INSET_PX, this.isRightToLeft)}"
      ></div>
      ${repeat(
        points,
        ({ id }) => id,
        (point, index) => this.point(hass, point, index + 1),
      )}
    </div>`;
  }

  private point(hass: HomeAssistant, { id, color, place }: Point, number: number): TemplateResult {
    const percent = new Intl.NumberFormat(languageOf(hass), {
      style: "percent",
      maximumFractionDigits: 2,
    });
    return html`<div
      class="point ${id === this.selected ? "selected" : ""}"
      data-id=${id}
      style="inset-inline-start:${place}%"
      role="slider"
      tabindex="0"
      aria-label=${t(hass, "gradient_point", { number, color: toCss(color) })}
      aria-valuemin="0"
      aria-valuemax="100"
      aria-valuenow=${place}
      aria-valuetext=${percent.format(place / 100)}
      @focus=${() => (this.selected = id)}
      @keydown=${(event: KeyboardEvent) => this.onKey(event, id)}
    >
      <div class="knob" style="background:${toCss(color)}"></div>
    </div>`;
  }

  private row(
    hass: HomeAssistant,
    { id, color, place }: Point,
    number: number,
    isLast: boolean,
  ): TemplateResult {
    const hex = toCss(color);
    const remove = t(hass, "gradient_remove", { number });
    const colorField: Field = {
      key: `${id}-color`,
      text: hex,
      class: "hex",
      label: t(hass, "gradient_color_text", { number }),
      problem: "gradient_color_invalid",
      isValid: (text) => readPlainColor(text) !== undefined,
      isBeginning: isColorBeginning,
      take: (text) => this.changePoint(id, { color: readPlainColor(text)! }),
    };
    const placeField: Field = {
      key: `${id}-place`,
      text: String(place),
      class: "place",
      label: t(hass, "gradient_place", { number }),
      inputMode: "decimal",
      problem: "gradient_place_invalid",
      isValid: (text) => placeOf(text) !== undefined,
      isBeginning: isPlaceBeginning,
      take: (text) => this.changePoint(id, { place: placeOf(text)! }),
    };
    return html`<li
      class=${id === this.selected ? "selected" : ""}
      @focusin=${() => (this.selected = id)}
    >
      <div class="row">
        <input
          type="color"
          aria-label=${t(hass, "gradient_pick", { number })}
          .value=${hex}
          @input=${(event: Event) => {
            this.dropDraft(colorField.key);
            this.changePoint(id, { color: colorOf(event) ?? color });
          }}
        />
        ${this.field(colorField)} ${this.field(placeField)}
        <span aria-hidden="true">%</span>
        <button
          class="icon remove"
          aria-label=${remove}
          title=${remove}
          aria-disabled=${isLast}
          @click=${() => this.removePoint(id, "button.remove")}
        >
          <ha-icon icon="mdi:close"></ha-icon>
        </button>
      </div>
      ${this.reason(hass, colorField)} ${this.reason(hass, placeField)}
    </li>`;
  }

  /** Whether to say that the text does not count: at once only where no more letters can help. */
  private isWrong({ key, isValid, isBeginning }: Field): boolean {
    const draft = this.drafts[key];
    if (draft === undefined || isValid(draft)) return false;
    return this.typing !== key || !isBeginning(draft);
  }

  /**
   * A text that counts as soon as it is valid. What is typed stays as it is until the field is
   * left, and longer where it is not valid.
   */
  private field(field: Field): TemplateResult {
    const { key, text, label, inputMode } = field;
    const isWrong = this.isWrong(field);
    return html`<input
      type="text"
      class=${field.class}
      dir="ltr"
      autocomplete="off"
      autocapitalize="off"
      spellcheck="false"
      inputmode=${inputMode ?? nothing}
      aria-label=${label ?? nothing}
      aria-invalid=${isWrong}
      aria-describedby=${isWrong ? `reason-${key}` : nothing}
      .value=${this.drafts[key] ?? text}
      @input=${(event: Event) => {
        const typed = (event.target as HTMLInputElement).value;
        if (field.isValid(typed)) field.take(typed);
        // After the change, which forgets what was typed before.
        this.drafts = { ...this.drafts, [key]: typed };
        this.typing = key;
      }}
      @blur=${() => {
        if (this.isPressed) this.left = field;
        else this.leave(field);
      }}
    />`;
  }

  private leave({ key, text, isValid }: Field): void {
    if (this.typing === key) this.typing = undefined;
    if (isValid(this.drafts[key] ?? text)) this.dropDraft(key);
  }

  private readonly onPress = (): void => {
    this.isPressed = true;
  };

  /**
   * A field is left as soon as something else is pressed. The reason that may appear then would push
   * a button below it away from under the pointer, and the click would be lost, so it waits for that.
   * A finger comes here as well: after a tap, the browser tells the events of a mouse.
   */
  private readonly onRelease = (): void => {
    this.isPressed = false;
    const { left } = this;
    this.left = undefined;
    // The click follows right after this event.
    if (left) setTimeout(() => this.leave(left));
  };

  private reason(hass: HomeAssistant, field: Field): TemplateResult | typeof nothing {
    if (!this.isWrong(field)) return nothing;
    return html`<p class="note reason" id="reason-${field.key}">${t(hass, field.problem)}</p>`;
  }

  /** Truly disabled, the button that was just pressed would lose the focus. */
  private addButton(hass: HomeAssistant, points: Point[]): TemplateResult {
    const isFull = points.length >= MAX_COLORS;
    return html`<button
        class="add"
        aria-disabled=${isFull}
        aria-describedby=${isFull ? "full" : nothing}
        @click=${this.onAdd}
      >
        <ha-icon icon="mdi:plus"></ha-icon>${t(hass, "gradient_add")}
      </button>
      ${isFull ? html`<p class="note" id="full">${t(hass, "gradient_full")}</p>` : nothing}`;
  }

  private shape(hass: HomeAssistant, gradient: Gradient): TemplateResult {
    const choice = (shape: Gradient["shape"], label: LocaleKey): TemplateResult =>
      html`<button
        aria-pressed=${gradient.shape === shape}
        @click=${() => this.change({ ...gradient, shape })}
      >
        ${t(hass, label)}
      </button>`;
    const angle: Field = {
      key: "angle",
      text: String(gradient.angle),
      class: "angle",
      problem: "gradient_angle_invalid",
      isValid: (text) => angleOf(text) !== undefined,
      isBeginning: isAngleBeginning,
      take: (text) => this.change({ ...gradient, angle: angleOf(text)! }),
    };
    const isLinear = gradient.shape === "linear";
    return html`<div class="shape">
        <div class="shape" role="group" aria-label=${t(hass, "gradient_shape")}>
          ${choice("linear", "gradient_linear")} ${choice("radial", "gradient_radial")}
        </div>
        ${
          isLinear
            ? html`<label
                >${t(hass, "gradient_angle")} ${this.field(angle)}
                <span aria-hidden="true">°</span></label
              >`
            : nothing
        }
      </div>
      ${isLinear ? this.reason(hass, angle) : nothing}`;
  }

  private templates(hass: HomeAssistant, gradient: Gradient): TemplateResult {
    const current = writeGradient(gradient).colors.join();
    return html`<div class="caption" id="templates">${t(hass, "gradient_templates")}</div>
      <div class="templates" role="group" aria-labelledby="templates">
        ${GRADIENT_TEMPLATES.map(({ colors }, index) => {
          const label = t(hass, "gradient_template", { number: index + 1 });
          return html`<button
            aria-label=${label}
            title=${label}
            aria-pressed=${colors.join() === current}
            style="background:${swatchCss(colors)}"
            @click=${() => this.chooseTemplate(gradient, colors)}
          ></button>`;
        })}
      </div>`;
  }

  /** How far a pointer went from the start of the bar towards its end, in percent. */
  private percentOf(distance: number): number {
    const { width } = this.track.getBoundingClientRect();
    return (100 * distance * (this.isRightToLeft ? -1 : 1)) / (width || 1);
  }

  private get track(): HTMLElement {
    return this.renderRoot.querySelector<HTMLElement>(".track")!;
  }

  private placeAt(x: number): number {
    const { left, right } = this.track.getBoundingClientRect();
    return withinBar(Math.round(this.percentOf(x - (this.isRightToLeft ? right : left))));
  }

  private readonly onDown = (event: PointerEvent): void => {
    if (event.button !== 0 || this.gesture || !this.gradient) return;
    const { pointerId, clientX: x, clientY: y } = event;
    const id = Number((event.target as HTMLElement).closest<HTMLElement>(".point")?.dataset.id);
    const point = this.gradient.points.find((other) => other.id === id);
    if (point) this.selected = point.id;
    this.gesture = {
      pointerId,
      x,
      y,
      hasMoved: false,
      ...(point && { held: { point, before: this.gradient } }),
    };
    // The track and not the point, because the track stays whatever happens to the points.
    this.track.setPointerCapture(pointerId);
  };

  private readonly onMove = (event: PointerEvent): void => {
    const { gesture } = this;
    if (gesture?.pointerId !== event.pointerId) return;
    const distance = event.clientX - gesture.x;
    // A point moves along the bar only, but a tap on the bar may not leave its place in any way.
    const moved = gesture.held
      ? Math.abs(distance)
      : Math.hypot(distance, event.clientY - gesture.y);
    if (!gesture.hasMoved && moved < DRAG_START_PX) return;
    this.gesture = { ...gesture, hasMoved: true };
    if (!gesture.held) return;
    const { id, place } = gesture.held.point;
    this.movePoint(id, place + this.percentOf(distance), true);
  };

  private readonly onUp = (event: PointerEvent): void => {
    if (this.gesture?.pointerId !== event.pointerId) return;
    this.onMove(event);
    const { held, hasMoved } = this.gesture;
    this.endGesture();
    if (held || hasMoved) return;
    const id = this.addPoint(this.placeAt(event.clientX));
    if (id !== undefined) void this.focusLater(`.point[data-id="${id}"]`);
  };

  /** The browser took the gesture over, for example to scroll: the point returns. */
  private readonly onCancel = (event: PointerEvent): void => {
    const { gesture } = this;
    if (gesture?.pointerId !== event.pointerId) return;
    this.endGesture();
    if (gesture.held) this.change(gesture.held.before);
  };

  private readonly onLost = (event: PointerEvent): void => {
    if (this.gesture?.pointerId === event.pointerId) this.endGesture();
  };

  private endGesture(): void {
    this.gesture = undefined;
    this.requestUpdate();
  }

  private onKey(event: KeyboardEvent, id: number): void {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const { key } = event;
    if (key === "Delete" || key === "Backspace") {
      event.preventDefault();
      this.removePoint(id, ".point");
      return;
    }
    const side = KEY_SIDES[key];
    const step = side === undefined ? KEY_STEPS[key] : side * (this.isRightToLeft ? -1 : 1);
    const end = KEY_ENDS[key];
    if (step === undefined && end === undefined) return;
    event.preventDefault();
    const point = this.gradient?.points.find((other) => other.id === id);
    if (!point) return;
    const isLarge = event.shiftKey && Math.abs(step ?? 0) === 1;
    this.movePoint(id, end ?? point.place + step! * (isLarge ? 10 : 1));
  }

  /** To a whole percent; nobody can aim at less with a finger or a key. */
  private movePoint(id: number, place: number, isDrag = false): void {
    this.dropDraft(`${id}-place`);
    this.changePoint(id, { place: withinBar(Math.round(place)) }, isDrag);
  }

  private changePoint(id: number, change: { color?: Rgb; place?: number }, isDrag = false): void {
    const { gradient } = this;
    if (!gradient) return;
    this.change({ ...gradient, points: changePoint(gradient.points, id, change) }, isDrag);
  }

  /** The new point, unless the gradient is full. */
  private addPoint(place: number): number | undefined {
    const { gradient } = this;
    if (!gradient || gradient.points.length >= MAX_COLORS) return undefined;
    const point = { id: this.newId(), place, color: colorAt(gradient.points, place) };
    const points = withPoint(gradient.points, point);
    // Its row follows that of the colour before it; all others stay where they are.
    const before = points[points.indexOf(point) - 1];
    const index = before ? this.order.indexOf(before.id) + 1 : 0;
    this.order = [...this.order.slice(0, index), point.id, ...this.order.slice(index)];
    this.selected = point.id;
    this.change({ ...gradient, points });
    return point.id;
  }

  private readonly onAdd = (): void => {
    const { hass, gradient } = this;
    if (!hass || !gradient) return;
    const id = this.addPoint(freestPlace(gradient.points));
    const point = this.gradient?.points.find((other) => other.id === id);
    if (!point) return;
    this.announcement = t(hass, "gradient_point", {
      number: this.order.indexOf(point.id) + 1,
      color: toCss(point.color),
    });
  };

  /** Removes a point and moves the focus to the same part, `selector`, of the one beside it. */
  private removePoint(id: number, selector: string): void {
    const { gradient } = this;
    if (!gradient || gradient.points.length <= 1) return;
    const index = this.order.indexOf(id);
    this.order = this.order.filter((other) => other !== id);
    this.dropDraft(`${id}-color`, `${id}-place`);
    this.change({ ...gradient, points: gradient.points.filter((point) => point.id !== id) });
    void this.focusLater(selector, Math.min(index, this.order.length - 1));
  }

  private async focusLater(selector: string, index = 0): Promise<void> {
    await this.updateComplete;
    this.renderRoot.querySelectorAll<HTMLElement>(selector)[index]?.focus();
  }

  private chooseTemplate(gradient: Gradient, colors: string[]): void {
    const { points } = readGradient({ colors }, this.newId);
    this.order = points.map(({ id }) => id);
    this.selected = undefined;
    this.drafts = {};
    this.change({ ...gradient, points });
  }

  private dropDraft(...keys: string[]): void {
    this.drafts = Object.fromEntries(
      Object.entries(this.drafts).filter(([key]) => !keys.includes(key)),
    );
  }

  /**
   * Shows the change and tells it, unless it is none. One from elsewhere ends a drag: cancelled
   * later, the drag would bring back the gradient from before that change.
   */
  private change(gradient: Gradient, isDrag = false): void {
    if (!isDrag) this.gesture = undefined;
    const isNew = !this.gradient || !isSame(gradient, this.gradient);
    this.gradient = gradient;
    if (!isNew) return;
    this.dispatchEvent(
      new CustomEvent("gradient-changed", { detail: { value: writeGradient(gradient) } }),
    );
  }
}

const isSame = (a: Gradient, b: Gradient): boolean =>
  JSON.stringify(writeGradient(a)) === JSON.stringify(writeGradient(b));

const colorOf = (event: Event): Rgb | undefined =>
  readPlainColor((event.target as HTMLInputElement).value);
