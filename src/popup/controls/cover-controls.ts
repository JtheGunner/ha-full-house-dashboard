import { html, nothing } from "lit";
import { COVER, supports } from "../../core/features";
import { t } from "../../core/i18n";
import type { HassEntityState, HomeAssistant } from "../../core/types";
import { DeviceControls } from "./base-controls";

const SIDEWAYS = ["curtain", "door", "gate"];

/** Position, tilt and movement of a curtain, blind or door. A full bar means open. */
export class CoverControls extends DeviceControls {
  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
    const { current_position: position, current_tilt_position: tilt } = state.attributes;
    const isSideways = SIDEWAYS.includes(String(state.attributes.device_class));
    const isAssumed = state.attributes.assumed_state === true;
    return [
      supports(state, COVER.POSITION) && typeof position === "number"
        ? this.slider(t(hass, "position"), position, "set_cover_position", "position")
        : nothing,
      this.buttons([
        ...(supports(state, COVER.OPEN)
          ? [
              {
                key: "open",
                icon: isSideways ? "mdi:arrow-expand-horizontal" : "mdi:arrow-up",
                label: t(hass, "open"),
                disabled:
                  !isAssumed &&
                  (position === 100 || (position === undefined && state.state === "open")),
                action: () => this.call("open_cover"),
              },
            ]
          : []),
        ...(supports(state, COVER.STOP)
          ? [
              {
                key: "stop",
                icon: "mdi:stop",
                label: t(hass, "stop"),
                action: () => this.call("stop_cover"),
              },
            ]
          : []),
        ...(supports(state, COVER.CLOSE)
          ? [
              {
                key: "close",
                icon: isSideways ? "mdi:arrow-collapse-horizontal" : "mdi:arrow-down",
                label: t(hass, "close_cover"),
                disabled: !isAssumed && state.state === "closed",
                action: () => this.call("close_cover"),
              },
            ]
          : []),
      ]),
      supports(state, COVER.TILT_POSITION) && typeof tilt === "number"
        ? this.slider(t(hass, "tilt"), tilt, "set_cover_tilt_position", "tilt_position")
        : nothing,
    ];
  }

  private slider(caption: string, value: number, service: string, key: string) {
    return this.row(
      caption,
      `${value} %`,
      html`<fh-slider
        label=${caption}
        unit=" %"
        .value=${value}
        @fh-change=${(event: CustomEvent<{ value: number }>) =>
          this.call(service, { [key]: event.detail.value })}
      ></fh-slider>`,
    );
  }
}
