import { nothing } from "lit";
import { supports, VACUUM } from "../../core/features";
import { batteryOf } from "../../core/home-model";
import { t } from "../../core/i18n";
import type { HassEntityState, HomeAssistant } from "../../core/types";
import { DeviceControls, type IconButton } from "./base-controls";

/** Start, stop, dock, find, suction power and battery of a robot vacuum. */
export class VacuumControls extends DeviceControls {
  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
    const isRunning = ["cleaning", "returning"].includes(state.state);
    const canPause = isRunning && supports(state, VACUUM.PAUSE);
    const buttons: IconButton[] = [];
    if (canPause)
      buttons.push({
        icon: "mdi:pause",
        label: t(hass, "pause"),
        action: () => this.call("pause"),
      });
    else if (supports(state, VACUUM.START))
      buttons.push({
        icon: "mdi:play",
        label: t(hass, "start"),
        disabled: state.state === "cleaning",
        action: () => this.call("start"),
      });
    if (supports(state, VACUUM.STOP))
      buttons.push({
        icon: "mdi:stop",
        label: t(hass, "stop"),
        disabled: !isRunning && state.state !== "paused",
        action: () => this.call("stop"),
      });
    if (supports(state, VACUUM.RETURN))
      buttons.push({
        icon: "mdi:home-import-outline",
        label: t(hass, "return_home"),
        disabled: ["docked", "returning"].includes(state.state),
        action: () => this.call("return_to_base"),
      });
    if (supports(state, VACUUM.LOCATE))
      buttons.push({
        icon: "mdi:map-marker-outline",
        label: t(hass, "locate"),
        action: () => this.call("locate"),
      });
    const battery = batteryOf(hass, this.entity);
    return [
      this.buttons(buttons),
      supports(state, VACUUM.SPEED)
        ? this.choice(
            t(hass, "suction"),
            state.attributes.fan_speed_list,
            state.attributes.fan_speed,
            this.attributeText(state, "fan_speed"),
            (fan_speed) => this.call("set_fan_speed", { fan_speed }),
          )
        : nothing,
      battery === undefined ? nothing : this.row(t(hass, "battery"), `${battery} %`, nothing),
    ];
  }
}
