import { css, html, type TemplateResult } from "lit";
import { t } from "../../core/i18n";
import { friendlyName } from "../../core/names";
import { PendingValues } from "../../core/pending";
import type { HassEntityState, HomeAssistant } from "../../core/types";
import { controlStyles, DeviceControls } from "./base-controls";
import { fieldStyles } from "./field-styles";

/** With more steps than this, a finger cannot find the one it wants on a slider. */
const MAX_SLIDER_STEPS = 100;

interface Scale {
  min: number;
  step: number;
  /** How many steps there are above the lowest value. */
  steps: number;
  decimals: number;
}

/** The digits behind the decimal point, also of a number such as 1e-7. */
function decimalsOf(value: number): number {
  const [digits = "", exponent = "0"] = String(value).split("e");
  return Math.max(0, (digits.split(".")[1] ?? "").length - Number(exponent));
}

const numberOr = (value: unknown, fallback: number): number =>
  typeof value === "number" && Number.isFinite(value) ? value : fallback;

/** The values Home Assistant takes, or nothing where there is no choice. */
function scaleOf({ attributes }: HassEntityState): Scale | undefined {
  const min = numberOr(attributes.min, 0);
  const max = numberOr(attributes.max, 100);
  const given = numberOr(attributes.step, 1);
  const step = given > 0 ? given : 1;
  // 0.3 / 0.1 is a little less than 3.
  const steps = Math.floor((max - min) / step + 1e-6);
  if (steps < 1) return undefined;
  return { min, step, steps, decimals: Math.min(20, Math.max(decimalsOf(min), decimalsOf(step))) };
}

const valueAt = ({ min, step, decimals }: Scale, index: number): number =>
  Number((min + index * step).toFixed(decimals));

/** The nearest value on the scale. */
const snap = (scale: Scale, value: number): number =>
  valueAt(scale, Math.min(scale.steps, Math.max(0, Math.round((value - scale.min) / scale.step))));

/** The value one step further, or the next one on the scale where the device reported one between. */
function stepFrom(scale: Scale, value: number, direction: 1 | -1): number {
  const place = (value - scale.min) / scale.step;
  const index = direction > 0 ? Math.floor(place + 1e-6) + 1 : Math.ceil(place - 1e-6) - 1;
  return valueAt(scale, Math.min(scale.steps, Math.max(0, index)));
}

/** The slider moves by whole numbers only. */
const fitsSlider = ({ min, step, steps }: Scale, mode: unknown): boolean =>
  mode !== "box" &&
  Number.isInteger(min) &&
  Number.isInteger(step) &&
  (steps <= MAX_SLIDER_STEPS || mode === "slider");

/** A number: a slider for a small range, else a field between minus and plus. */
export class NumberControls extends DeviceControls {
  static override styles = [
    controlStyles,
    fieldStyles,
    css`
      .figure {
        text-align: center;
        font-size: 24px;
        font-weight: 600;
      }
      .stepper {
        display: grid;
        grid-template-columns: 52px minmax(0, 1fr) 52px;
        gap: 8px;
      }
      .number {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        align-items: center;
        border-radius: var(--fh-radius-control);
        background: var(--fh-control);
      }
      .number input {
        text-align: center;
        font-size: 20px;
        background: none;
        appearance: textfield;
      }
      .number input::-webkit-inner-spin-button {
        display: none;
      }
      .unit {
        padding-inline-end: 12px;
        font-size: 14px;
        color: var(--fh-text-soft);
      }
    `,
  ];

  private readonly pending = new PendingValues(this);

  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
    const scale = scaleOf(state);
    if (!scale) return [];
    const reported = state.state.trim() === "" ? NaN : Number(state.state);
    // NaN never equals itself, so a value chosen while none is known waits for the next one.
    const value = this.pending.value("value", reported);
    return fitsSlider(scale, state.attributes.mode)
      ? [this.slider(hass, state, scale, value)]
      : [this.stepper(hass, state, scale, value)];
  }

  private set(value: number): void {
    this.pending.choose("value", value);
    this.call("set_value", { value });
  }

  private slider(
    hass: HomeAssistant,
    state: HassEntityState,
    scale: Scale,
    value: number,
  ): TemplateResult {
    const isKnown = Number.isFinite(value);
    const unit = unitOf(state);
    const text = (): string =>
      hass.formatEntityState?.(state, String(value)) ?? `${value} ${unit}`.trim();
    return html`<div class="row">
      <output class="figure">${isKnown ? text() : "–"}</output>
      <fh-slider
        label=${friendlyName(state, this.entity)}
        unit=${unit && ` ${unit}`}
        .min=${scale.min}
        .max=${valueAt(scale, scale.steps)}
        .value=${isKnown ? value : scale.min}
        @fh-change=${(event: CustomEvent<{ value: number }>) =>
          this.set(snap(scale, event.detail.value))}
      ></fh-slider>
    </div>`;
  }

  private stepper(
    hass: HomeAssistant,
    state: HassEntityState,
    scale: Scale,
    value: number,
  ): TemplateResult {
    const isKnown = Number.isFinite(value);
    const name = friendlyName(state, this.entity);
    const unit = unitOf(state);
    const max = valueAt(scale, scale.steps);
    const step = (icon: string, label: string, direction: 1 | -1): TemplateResult =>
      html`<button
        aria-label="${name}: ${label}"
        ?disabled=${!isKnown || (direction > 0 ? value >= max : value <= scale.min)}
        @click=${() => this.set(stepFrom(scale, value, direction))}
      >
        <ha-icon .icon=${icon}></ha-icon>
      </button>`;
    return html`<div class="stepper">
      ${step("mdi:minus", t(hass, "lower"), -1)}
      <div class="number">
        <input
          type="number"
          aria-label=${unit ? `${name} (${unit})` : name}
          inputmode=${scale.min < 0 ? "text" : scale.decimals > 0 ? "decimal" : "numeric"}
          min=${scale.min}
          max=${max}
          step="any"
          .value=${isKnown ? String(value) : ""}
          @change=${(event: Event) => this.onTyped(event, scale, value)}
        />
        ${unit ? html`<span class="unit" aria-hidden="true">${unit}</span>` : ""}
      </div>
      ${step("mdi:plus", t(hass, "higher"), 1)}
    </div>`;
  }

  /** What was typed becomes the nearest value that is allowed; without a number, all stays. */
  private onTyped(event: Event, scale: Scale, value: number): void {
    const field = event.target as HTMLInputElement;
    const typed = field.value.trim() === "" ? NaN : Number(field.value);
    const next = Number.isFinite(typed) ? snap(scale, typed) : value;
    field.value = Number.isFinite(next) ? String(next) : "";
    if (Number.isFinite(typed) && next !== value) this.set(next);
  }
}

const unitOf = ({ attributes: { unit_of_measurement: unit } }: HassEntityState): string =>
  typeof unit === "string" ? unit : "";
