import { css, html, nothing, type PropertyValues } from "lit";
import { live } from "lit/directives/live.js";
import { t } from "../../core/i18n";
import { friendlyName } from "../../core/names";
import { domainOf } from "../../core/state";
import type { HassEntityState, HomeAssistant } from "../../core/types";
import { controlStyles, DeviceControls } from "./base-controls";
import { fieldStyles } from "./field-styles";

/** How long a saved value is shown while the device has not reported it. */
const CONFIRM_MS = 5000;

interface Field {
  type: "text" | "password" | "time" | "date" | "datetime-local";
  /** What the device has now, as the field writes it; empty while that is not known or secret. */
  value: string;
  accepts: (value: string) => boolean;
  service: string;
  data: (value: string) => Record<string, unknown>;
}

const TIME = /^\d{2}:\d{2}(:\d{2})?/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const DATE_TIME = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2}(?::\d{2})?)/;

/** Full minutes are written without seconds, as the browser does. */
const withoutZeroSeconds = (time: string): string => time.replace(/^(\d{2}:\d{2}):00$/, "$1");
const timeValue = (state: string): string => withoutZeroSeconds(TIME.exec(state)?.[0] ?? "");
const dateValue = (state: string): string => (DATE.test(state) ? state : "");
function dateTimeValue(state: string): string {
  const [, date, time] = DATE_TIME.exec(state) ?? [];
  return date && time ? `${date}T${withoutZeroSeconds(time)}` : "";
}

/** A point in time as the clock at home shows it, wherever the browser is. */
function atHome(hass: HomeAssistant, state: string): string {
  const date = new Date(state);
  if (Number.isNaN(date.getTime())) return "";
  // Sweden writes dates and times like the field does.
  const text = new Intl.DateTimeFormat("sv-SE", {
    dateStyle: "short",
    timeStyle: "medium",
    timeZone: hass.config?.time_zone,
  }).format(date);
  return dateTimeValue(text);
}

const isFilled = (value: string): boolean => value !== "";
/** Home Assistant takes a time without a zone for that of the home. */
const sentDateTime = (value: string): string => value.replace("T", " ");

function inputDateTime({ state, attributes }: HassEntityState): Field | undefined {
  const { has_date: hasDate, has_time: hasTime } = attributes;
  const common = { accepts: isFilled, service: "set_datetime" };
  if (hasDate && hasTime)
    return {
      ...common,
      type: "datetime-local",
      value: dateTimeValue(state),
      data: (value) => ({ datetime: sentDateTime(value) }),
    };
  if (hasDate)
    return { ...common, type: "date", value: dateValue(state), data: (date) => ({ date }) };
  if (hasTime)
    return { ...common, type: "time", value: timeValue(state), data: (time) => ({ time }) };
  return undefined;
}

const limitOr = (value: unknown, fallback: number): number =>
  typeof value === "number" && value >= 0 ? value : fallback;

/** Home Assistant checks the beginning only; a pattern that only Python reads is left to it. */
function fitsPattern(pattern: unknown, value: string): boolean {
  if (typeof pattern !== "string" || pattern === "") return true;
  try {
    return new RegExp(`^(?:${pattern})`, "u").test(value);
  } catch {
    return true;
  }
}

function textField({ state, attributes }: HassEntityState): Field {
  const { mode, pattern } = attributes;
  const [min, max] = [limitOr(attributes.min, 0), limitOr(attributes.max, 255)];
  const isSecret = mode === "password";
  return {
    type: isSecret ? "password" : "text",
    value: isSecret || state === "unknown" ? "" : state,
    accepts: (value) => {
      const { length } = [...value];
      return length >= min && length <= max && fitsPattern(pattern, value);
    },
    service: "set_value",
    data: (value) => ({ value }),
  };
}

function fieldOf(hass: HomeAssistant, state: HassEntityState): Field | undefined {
  const common = { accepts: isFilled, service: "set_value" };
  switch (domainOf(state.entity_id)) {
    case "time":
      return { ...common, type: "time", value: timeValue(state.state), data: (time) => ({ time }) };
    case "date":
      return { ...common, type: "date", value: dateValue(state.state), data: (date) => ({ date }) };
    case "datetime":
      return {
        ...common,
        type: "datetime-local",
        value: atHome(hass, state.state),
        data: (value) => ({ datetime: sentDateTime(value) }),
      };
    case "input_datetime":
      return inputDateTime(state);
    default:
      return textField(state);
  }
}

/**
 * A text, a date or a time in the field of the browser. Only the button saves it, because such a
 * field also reports what is typed halfway. A secret text is never shown.
 */
export class FieldControls extends DeviceControls {
  static override properties = {
    hass: { attribute: false },
    entity: { type: String },
    draft: { state: true },
  };

  static override styles = [
    controlStyles,
    fieldStyles,
    css`
      .field {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        gap: 8px;
      }
      .field button {
        padding: 0 16px;
      }
      /* Safari centres dates and makes them as wide as it wants. */
      input {
        appearance: none;
        text-align: start;
      }
    `,
  ];

  /** What was typed, until the device has it. */
  declare draft: string | undefined;
  /** The state at the moment of saving; any other state is the answer. */
  private savedFrom: string | undefined;
  private timer: ReturnType<typeof setTimeout> | undefined;

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.forget();
  }

  protected override willUpdate(changed: PropertyValues): void {
    const state = this.hass?.states[this.entity]?.state;
    const isAnswered = this.savedFrom !== undefined && state !== this.savedFrom;
    if (isAnswered || (changed.has("entity") && changed.get("entity") !== undefined)) this.forget();
  }

  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
    const field = fieldOf(hass, state);
    if (!field) return [];
    const value = this.draft ?? field.value;
    const canSave =
      this.savedFrom === undefined &&
      this.draft !== undefined &&
      this.draft !== field.value &&
      field.accepts(this.draft);
    const save = (): void => {
      if (canSave) this.save(field, state.state, value);
    };
    // Without it, the browser would leave the seconds out.
    const hasSeconds = /\d{2}:\d{2}:\d{2}$/.test(field.value);
    return [
      html`<div class="field">
        <input
          type=${field.type}
          aria-label=${friendlyName(state, this.entity)}
          autocomplete=${field.type === "password" ? "new-password" : "off"}
          step=${field.type !== "text" && field.type !== "password" && hasSeconds ? "1" : nothing}
          style="color-scheme: ${hass.themes?.darkMode ? "dark" : "light"}"
          .value=${live(value)}
          @input=${(event: Event) => this.onInput((event.target as HTMLInputElement).value)}
          @keydown=${(event: KeyboardEvent) => {
            if (event.key === "Enter" && !event.isComposing) save();
          }}
        />
        <button ?disabled=${!canSave} @click=${save}>${t(hass, "save")}</button>
      </div>`,
    ];
  }

  private onInput(value: string): void {
    clearTimeout(this.timer);
    this.savedFrom = undefined;
    this.draft = value;
  }

  private save(field: Field, from: string, value: string): void {
    this.call(field.service, field.data(value));
    if (field.type === "password") return this.forget();
    this.savedFrom = from;
    this.timer = setTimeout(() => this.forget(), CONFIRM_MS);
    this.requestUpdate();
  }

  /** Back to what the device says; a value it refuses disappears this way. */
  private forget(): void {
    clearTimeout(this.timer);
    this.savedFrom = undefined;
    this.draft = undefined;
  }
}
