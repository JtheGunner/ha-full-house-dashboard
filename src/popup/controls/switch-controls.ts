import { html, nothing } from "lit";
import { canSwitch, FAN, supports } from "../../core/features";
import { t } from "../../core/i18n";
import { domainOf } from "../../core/state";
import type { HassEntityState, HomeAssistant } from "../../core/types";
import { DeviceControls } from "./base-controls";

/** On and off, and for a fan its speed and presets. */
export class SwitchControls extends DeviceControls {
  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
    const isOn = state.state === "on";
    const isFan = domainOf(this.entity) === "fan";
    const speed = Number(state.attributes.percentage ?? 0);
    return [
      canSwitch(state)
        ? html`<button
            class=${isOn ? "on" : ""}
            @click=${() => this.call(isOn ? "turn_off" : "turn_on")}
          >
            ${t(hass, isOn ? "turn_off" : "turn_on")}
          </button>`
        : nothing,
      isFan && supports(state, FAN.SPEED)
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
      isFan && supports(state, FAN.PRESET)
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
