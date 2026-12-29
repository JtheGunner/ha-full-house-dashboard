import { html, nothing } from "lit";
import { FAN, supports } from "../../core/features";
import { t } from "../../core/i18n";
import type { HassEntityState, HomeAssistant } from "../../core/types";
import { DeviceControls } from "./base-controls";

/** Speed and presets of a fan; the switch itself is in the header of the popup. */
export class FanControls extends DeviceControls {
  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
    const isOn = state.state === "on";
    const speed = Number(state.attributes.percentage ?? 0);
    return [
      supports(state, FAN.SPEED)
        ? this.row(
            t(hass, "fan_speed"),
            isOn ? `${Math.round(speed)} %` : "–",
            html`<fh-slider
              label=${t(hass, "fan_speed")}
              value-text="${Math.round(speed)} %"
              .value=${isOn ? speed : 0}
              @fh-change=${(event: CustomEvent<{ value: number }>) =>
                this.call("set_percentage", { percentage: event.detail.value })}
            ></fh-slider>`,
          )
        : nothing,
      supports(state, FAN.PRESET)
        ? this.choice(
            t(hass, "preset"),
            state.attributes.preset_modes,
            state.attributes.preset_mode,
            this.attributeText(state, "preset_mode"),
            (preset_mode) => this.call("set_preset_mode", { preset_mode }),
          )
        : nothing,
    ];
  }
}
