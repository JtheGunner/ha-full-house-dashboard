import { t } from "../../core/i18n";
import { asksToPress } from "../../core/press";
import { domainOf } from "../../core/state";
import type { HassEntityState, HomeAssistant } from "../../core/types";
import { AskController, askStyles } from "./ask-controller";
import { controlStyles, DeviceControls } from "./base-controls";

/** Presses a button. What cannot be undone asks first. */
export class ButtonControls extends DeviceControls {
  static override styles = [controlStyles, askStyles];

  private readonly question = new AskController(this);

  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
    return [
      this.question.button(
        t(hass, "press"),
        () => this.call("press"),
        asksToPress(hass, state) ? t(hass, "part_replaced_confirm") : undefined,
      ),
    ];
  }
}

/** Activates a scene, or starts a script and stops it while it runs. */
export class RunControls extends DeviceControls {
  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
    if (domainOf(this.entity) === "scene")
      return [
        this.buttons(
          [
            {
              key: "activate",
              icon: "mdi:palette-outline",
              label: t(hass, "activate"),
              action: () => this.call("turn_on"),
            },
          ],
          true,
        ),
      ];
    const isRunning = state.state === "on";
    return [
      this.buttons(
        [
          {
            key: "start",
            icon: "mdi:play",
            label: t(hass, "start"),
            disabled: isRunning && isFull(state),
            action: () => this.call("turn_on"),
          },
          {
            key: "stop",
            icon: "mdi:stop",
            label: t(hass, "stop"),
            disabled: !isRunning,
            action: () => this.call("turn_off"),
          },
        ],
        true,
      ),
    ];
  }
}

/** Whether Home Assistant would refuse a further run of a script that is running. */
function isFull({ attributes: { mode, current, max } }: HassEntityState): boolean {
  if (mode === "single") return true;
  return typeof current === "number" && typeof max === "number" && current >= max;
}
