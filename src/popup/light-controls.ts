import { css, html, LitElement, nothing, type TemplateResult } from "lit";
import { t } from "../core/i18n";
import { brightnessPercent, canDim, colorOf } from "../core/state";
import type { HomeAssistant } from "../core/types";

const COLOR_MODES = ["hs", "xy", "rgb", "rgbw", "rgbww"];

/** Brightness, colour temperature and colour of a light, as far as it supports them. */
export class LightControls extends LitElement {
  static override properties = { hass: { attribute: false }, entity: { type: String } };

  static override styles = css`
    .panel {
      display: grid;
      gap: 16px;
      padding: 16px;
      border-radius: var(--fh-radius);
      background: var(--fh-surface);
      box-shadow: var(--fh-shadow);
    }
    .row {
      display: grid;
      gap: 6px;
    }
    .caption {
      display: flex;
      justify-content: space-between;
      font-size: 13px;
      font-weight: 600;
    }
    .value {
      font-weight: 400;
      color: var(--fh-text-soft);
    }
    fh-slider {
      --slider-height: 52px;
    }
    .power {
      font: inherit;
      font-size: 14px;
      font-weight: 600;
      min-height: 48px;
      border: 0;
      border-radius: var(--fh-radius-control);
      cursor: pointer;
      color: var(--fh-text);
      background: rgba(var(--fh-ink), 0.06);
    }
    .power.on {
      background: rgba(var(--color), 0.2);
    }
    .power:focus-visible {
      outline: 2px solid rgb(var(--fh-blue));
      outline-offset: 2px;
    }
  `;

  declare hass: HomeAssistant | undefined;
  declare entity: string;

  protected override render(): TemplateResult | typeof nothing {
    const { hass } = this;
    const state = hass?.states[this.entity];
    if (!hass || !state) return nothing;
    const on = state.state === "on";
    const { attributes } = state;
    const modes = Array.isArray(attributes.supported_color_modes)
      ? attributes.supported_color_modes
      : [];
    const brightness = brightnessPercent(state) ?? 0;
    const minKelvin = Number(attributes.min_color_temp_kelvin ?? 2000);
    const maxKelvin = Number(attributes.max_color_temp_kelvin ?? 6500);
    const kelvin = attributes.color_temp_kelvin;
    const hs = attributes.hs_color;
    const hue = Array.isArray(hs) ? Number(hs[0]) : 0;
    const usesColor = COLOR_MODES.includes(String(attributes.color_mode));
    return html`<div class="panel" style="--color:${colorOf(state)}">
      <button
        class="power ${on ? "on" : ""}"
        @click=${() => this.call(on ? "turn_off" : "turn_on")}
      >
        ${t(hass, on ? "turn_off" : "turn_on")}
      </button>
      ${
        canDim(state)
          ? this.row(
              t(hass, "brightness"),
              on ? `${brightness} %` : "–",
              html`<fh-slider
                label=${t(hass, "brightness")}
                value-text="${brightness} %"
                .value=${on ? brightness : 0}
                .min=${1}
                @fh-change=${this.change((value) => ({ brightness_pct: value }))}
              ></fh-slider>`,
            )
          : nothing
      }
      ${
        modes.includes("color_temp")
          ? this.row(
              t(hass, "color_temperature"),
              on && typeof kelvin === "number" ? `${kelvin} K` : "–",
              html`<fh-slider
                kind="temperature"
                label=${t(hass, "color_temperature")}
                value-text=${typeof kelvin === "number" ? `${kelvin} K` : ""}
                .min=${minKelvin}
                .max=${maxKelvin}
                .value=${typeof kelvin === "number" ? kelvin : (minKelvin + maxKelvin) / 2}
                @fh-change=${this.change((value) => ({ color_temp_kelvin: value }))}
              ></fh-slider>`,
            )
          : nothing
      }
      ${
        modes.some((mode) => COLOR_MODES.includes(String(mode)))
          ? this.row(
              t(hass, "color"),
              on && usesColor ? `${Math.round(hue)}°` : "–",
              html`<fh-slider
                kind="hue"
                label=${t(hass, "color")}
                value-text="${Math.round(hue)}°"
                .max=${360}
                .value=${hue}
                @fh-change=${this.change((value) => ({ hs_color: [value, 100] }))}
              ></fh-slider>`,
            )
          : nothing
      }
    </div>`;
  }

  private row(caption: string, value: string, control: TemplateResult): TemplateResult {
    return html`<div class="row">
      <div class="caption"><span>${caption}</span><span class="value">${value}</span></div>
      ${control}
    </div>`;
  }

  private change(data: (value: number) => Record<string, unknown>) {
    return (event: CustomEvent<{ value: number }>): void =>
      this.call("turn_on", data(event.detail.value));
  }

  private call(service: string, data: Record<string, unknown> = {}): void {
    void this.hass?.callService("light", service, { entity_id: this.entity, ...data });
  }
}
