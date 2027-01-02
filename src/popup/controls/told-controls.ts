import { css, nothing } from "lit";
import { t } from "../../core/i18n";
import type { HassEntityState, HomeAssistant } from "../../core/types";
import { controlStyles, DeviceControls } from "./base-controls";

const styles = [
  controlStyles,
  css`
    .caption {
      overflow-wrap: anywhere;
    }
    .value {
      text-align: end;
    }
  `,
];

/** What a remote control, a doorbell or a sensor reported last, and when. */
export class EventControls extends DeviceControls {
  static override styles = styles;

  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
    const { event_type: type, press_count: count } = state.attributes;
    if (Number.isNaN(Date.parse(state.state)))
      return [this.row(t(hass, "no_event_yet"), "", nothing)];
    const when = hass.formatEntityState?.(state) ?? state.state;
    if (typeof type !== "string" || type === "")
      return [this.row(t(hass, "event_when"), when, nothing)];
    const what = this.attributeText(state, "event_type")(type);
    const times = typeof count === "number" && count > 1 ? ` × ${count}` : "";
    return [this.row(`${what}${times}`, when, nothing)];
  }
}

/** The versions of the software of a device. Installing one is left to Home Assistant. */
export class UpdateControls extends DeviceControls {
  static override styles = styles;

  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
    const version = (attribute: string): string => {
      const value = state.attributes[attribute];
      return typeof value === "string" && value !== "" ? value : "–";
    };
    return [
      this.row(t(hass, "installed_version"), version("installed_version"), nothing),
      this.row(t(hass, "latest_version"), version("latest_version"), nothing),
    ];
  }
}
