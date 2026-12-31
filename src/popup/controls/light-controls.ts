import { css, html, nothing } from "lit";
import { EMPTY_CONFIG, homeOf } from "../../cards/base-card";
import type { FullHouseConfig } from "../../core/config";
import { t, type LocaleKey } from "../../core/i18n";
import { LampValueUpdates, type LampValues } from "../../core/lamp-values";
import { adjustLight, shownState, type ShownState } from "../../core/light-pairs";
import { brightnessPercent, canDim } from "../../core/state";
import type { HomeAssistant } from "../../core/types";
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
  static override properties = {
    ...DeviceControls.properties,
    dashboard: { attribute: false },
  };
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

  declare dashboard: FullHouseConfig | undefined;
  private readonly lampValues = new LampValueUpdates(
    this,
    () => !!this.hass && this.stateOf(this.hass)?.lamp !== undefined,
  );

  /** The lamp and its switch have one state together. */
  protected override stateOf(hass: HomeAssistant): ShownState | undefined {
    return shownState(hass, homeOf(hass, this.dashboard ?? EMPTY_CONFIG), this.entity);
  }

  protected override controls(hass: HomeAssistant, state: ShownState): unknown[] {
    const { chosen = {}, lamp } = state;
    const isAway = state.state === "on" && lamp?.is === "away";
    const isOn = state.state === "on" && !isAway;
    // What was chosen for a lamp that is still off is shown, too.
    const hasBrightness = chosen.brightness_pct !== undefined || (isOn && lamp?.is !== "awaited");
    const hasColor =
      isOn || chosen.color_temp_kelvin !== undefined || chosen.hs_color !== undefined;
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
            hasBrightness ? `${brightness} %` : "–",
            html`<fh-slider
              label=${t(hass, "brightness")}
              unit=" %"
              .value=${hasBrightness ? brightness : 0}
              .min=${1}
              .disabled=${isAway}
              @fh-change=${this.change((value) => ({ brightness_pct: value }))}
            ></fh-slider>`,
          )
        : nothing,
      modes.includes("color_temp")
        ? this.row(
            t(hass, "color_temperature"),
            hasColor && typeof kelvin === "number" ? `${kelvin} K` : "–",
            html`<fh-slider
              kind="temperature"
              label=${t(hass, "color_temperature")}
              unit=" K"
              .min=${minKelvin}
              .max=${maxKelvin}
              .disabled=${isAway}
              .value=${typeof kelvin === "number" ? kelvin : (minKelvin + maxKelvin) / 2}
              @fh-change=${this.change((value) => ({ color_temp_kelvin: value }))}
            ></fh-slider>`,
          )
        : nothing,
      modes.some((mode) => COLOR_MODES.includes(String(mode)))
        ? this.row(
            t(hass, "color"),
            hasColor && usesColor ? `${Math.round(hue)}°` : "–",
            html`<fh-slider
                kind="hue"
                label=${t(hass, "color")}
                unit="°"
                .max=${360}
                .disabled=${isAway}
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
                      ?disabled=${isAway}
                      @click=${() => this.adjust({ hs_color: hs })}
                    ></button>`,
                )}
              </div>`,
          )
        : nothing,
    ];
  }

  private change(data: (value: number) => LampValues) {
    return (event: CustomEvent<{ value: number }>): void => this.adjust(data(event.detail.value));
  }

  private adjust(data: LampValues): void {
    const { hass } = this;
    const state = hass && this.stateOf(hass);
    if (state) adjustLight(hass, state, data);
  }
}
