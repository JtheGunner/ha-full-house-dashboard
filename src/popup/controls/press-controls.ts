import { t } from "../../core/i18n";
import { domainOf } from "../../core/state";
import type { HassEntityState, HomeAssistant } from "../../core/types";
import { AskController, askStyles } from "./ask-controller";
import { controlStyles, DeviceControls } from "./base-controls";

/** A restart or an update takes the device away for a while. */
const ASKING_CLASSES = ["restart", "update"];
/** What a button does that cannot be undone, or that opens the home, as its keys name it. */
const ASKING_WORDS =
  /(^|_)(reset|factory|erase|delete|clear|remove|wipe|format|restart|reboot|shut_?down|power_?off|unlock|open|unpair|calibrate|calibration)(_|$)/;

/** Presses a button. What cannot be undone asks first. */
export class ButtonControls extends DeviceControls {
  static override styles = [controlStyles, askStyles];

  private readonly question = new AskController(this);

  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
    return [
      this.question.button(
        t(hass, "press"),
        () => this.call("press"),
        this.asks(hass, state) ? t(hass, "part_replaced_confirm") : undefined,
      ),
    ];
  }

  private asks(hass: HomeAssistant, state: HassEntityState): boolean {
    const keys = [
      hass.entities[this.entity]?.translation_key,
      this.entity.slice(domainOf(this.entity).length + 1),
    ];
    return (
      ASKING_CLASSES.includes(String(state.attributes.device_class)) ||
      keys.some((key) => key !== undefined && ASKING_WORDS.test(key))
    );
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
