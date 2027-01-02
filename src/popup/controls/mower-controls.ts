import { nothing } from "lit";
import { MOWER, supports } from "../../core/features";
import { batteryOf } from "../../core/home-model";
import { t } from "../../core/i18n";
import { robotAction } from "../../core/robot-action";
import type { HassEntityState, HomeAssistant } from "../../core/types";
import { DeviceControls, type IconButton } from "./base-controls";

/** Start, pause, stop and dock of a robot lawn mower, and its battery. */
export class MowerControls extends DeviceControls {
  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
    const battery = batteryOf(hass, this.entity);
    return [
      this.buttons(this.mainButtons(hass, state)),
      battery === undefined ? nothing : this.row(t(hass, "battery"), `${battery} %`, nothing),
    ];
  }

  private mainButtons(hass: HomeAssistant, state: HassEntityState): IconButton[] {
    const isUnderway = ["mowing", "returning", "paused"].includes(state.state);
    const buttons: IconButton[] = [];
    if (robotAction(state)?.isPause)
      buttons.push({
        key: "start",
        icon: "mdi:pause",
        label: t(hass, "pause"),
        action: () => this.call("pause"),
      });
    else if (supports(state, MOWER.START | MOWER.PAUSE))
      buttons.push({
        key: "start",
        icon: "mdi:play",
        label: t(hass, "start"),
        disabled: state.state === "mowing" || !supports(state, MOWER.START),
        action: () => this.call("start_mowing"),
      });
    if (supports(state, MOWER.STOP))
      buttons.push({
        key: "stop",
        icon: "mdi:stop",
        label: t(hass, "stop"),
        disabled: !isUnderway && state.state !== "unknown",
        action: () => this.call("stop"),
      });
    if (supports(state, MOWER.DOCK))
      buttons.push({
        key: "dock",
        icon: "mdi:home-import-outline",
        label: t(hass, "return_home"),
        disabled: ["docked", "returning"].includes(state.state),
        action: () => this.call("dock"),
      });
    return buttons;
  }
}
