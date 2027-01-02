import { css, html, type TemplateResult } from "lit";
import { t } from "../../core/i18n";
import { friendlyName } from "../../core/names";
import { scaleOf, snap, stepFrom, valueAt, type Scale } from "../../core/number-scale";
import { PendingValues } from "../../core/pending";
import type { HassEntityState, HomeAssistant } from "../../core/types";
import { controlStyles, DeviceControls } from "./base-controls";
import { fieldStyles } from "./field-styles";

/** With more steps than this, a finger cannot find the one it wants on a slider. */
const MAX_SLIDER_STEPS = 100;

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
