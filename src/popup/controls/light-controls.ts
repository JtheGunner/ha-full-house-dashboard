import { css, html, nothing } from "lit";
import { t, type LocaleKey } from "../../core/i18n";
import { brightnessPercent, canDim } from "../../core/state";
import type { HassEntityState, HomeAssistant } from "../../core/types";
import { controlStyles, DeviceControls } from "./base-controls";

const COLOR_MODES = ["hs", "xy", "rgb", "rgbw", "rgbww"];

const COLORS: { key: LocaleKey; shown: string; hs: [number, number] }[] = [
  { key: "color_orange", shown: "#ff8a3d", hs: [25, 90] },
  { key: "color_red", shown: "#f25f5c", hs: [358, 90] },
  { key: "color_purple", shown: "#c65bd6", hs: [290, 80] },
  { key: "color_blue", shown: "#5b7cf0", hs: [225, 85] },
  { key: "color_turquoise", shown: "#35b6b0", hs: [176, 80] },
  { key: "color_green", shown: "#6cc04a", hs: [105, 80] },
];

/** Brightness, colour temperature and colour of a light, as far as it supports them. */
export class LightControls extends DeviceControls {
  static override styles = [
    controlStyles,
    css`
      .colors {
        display: flex;
        justify-content: space-between;
        gap: 8px;
        margin-top: 8px;
      }
      .color {
        flex: none;
        width: 44px;
        min-height: 44px;
        border-radius: var(--fh-radius-small);
      }
    `,
  ];

  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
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
    return [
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
        : nothing,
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
        : nothing,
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
              ></fh-slider>
              <div class="colors">
                ${COLORS.map(
                  ({ key, shown, hs }) =>
                    html`<button
                      class="color"
                      aria-label=${t(hass, key)}
                      title=${t(hass, key)}
                      style="background:${shown}"
                      @click=${() => this.call("turn_on", { hs_color: hs })}
                    ></button>`,
                )}
              </div>`,
          )
        : nothing,
    ];
  }

  private change(data: (value: number) => Record<string, unknown>) {
    return (event: CustomEvent<{ value: number }>): void =>
      this.call("turn_on", data(event.detail.value));
  }
}
