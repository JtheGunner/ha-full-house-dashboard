import { html, nothing, type TemplateResult } from "lit";
import { HUMIDIFIER, humidityLimits, snapHumidity, supports } from "../../core/features";
import { t } from "../../core/i18n";
import { PendingValues } from "../../core/pending";
import type { HassEntityState, HomeAssistant } from "../../core/types";
import { DeviceControls } from "./base-controls";

/** Target humidity and mode of a humidifier or dehumidifier; its switch is in the header. */
export class HumidifierControls extends DeviceControls {
  private readonly pending = new PendingValues(this);

  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
    const { available_modes, mode, current_humidity: measured } = state.attributes;
    return [
      this.target(hass, state),
      supports(state, HUMIDIFIER.MODES)
        ? this.choice(
            t(hass, "mode"),
            available_modes,
            mode,
            this.attributeText(state, "mode"),
            (chosen) => this.call("set_mode", { mode: chosen }),
            state.state === "off",
          )
        : nothing,
      typeof measured === "number"
        ? this.row(t(hass, "chip_humidity"), `${Math.round(measured)} %`, nothing)
        : nothing,
    ];
  }

  /** Always there: a device that is off may leave its target out, and nothing below may move. */
  private target(hass: HomeAssistant, state: HassEntityState): TemplateResult {
    const reported = state.attributes.humidity;
    const { min, max } = humidityLimits(state);
    const target =
      typeof reported === "number" ? this.pending.value("humidity", reported) : undefined;
    const isIdle = target === undefined || state.state === "off" || min >= max;
    const caption = t(hass, "target_humidity");
    return this.row(
      caption,
      isIdle ? "–" : `${Math.round(target)} %`,
      html`<fh-slider
        label=${caption}
        unit=" %"
        .min=${min}
        .max=${max}
        .disabled=${isIdle}
        .value=${target ?? min}
        @fh-change=${(event: CustomEvent<{ value: number }>) => {
          const humidity = snapHumidity(state, event.detail.value);
          this.pending.choose("humidity", humidity);
          this.call("set_humidity", { humidity });
        }}
      ></fh-slider>`,
    );
  }
}
