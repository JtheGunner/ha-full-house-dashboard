import { nothing } from "lit";
import { isSwitchedOn } from "../../core/features";
import { t } from "../../core/i18n";
import { isValveInDoubt } from "../../core/press";
import type { HassEntityState, HomeAssistant } from "../../core/types";
import { AskController, askStyles } from "./ask-controller";
import { controlStyles, DeviceControls } from "./base-controls";

/**
 * Starts an engine or a siren, opens a valve or waters the garden, which asks first. The switch in the header only ends
 * it, and is there only while it is on.
 */
export class SwitchOnControls extends DeviceControls {
  static override styles = [controlStyles, askStyles];

  private readonly question = new AskController(this);

  protected override willUpdate(): void {
    // Switched on elsewhere, the first press must not count for the next time it is off.
    const state = this.hass?.states[this.entity];
    if (!state || state.state === "unavailable" || isSwitchedOn(state)) this.question.stop();
  }

  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
    return [
      this.question.button(
        t(hass, "turn_on"),
        () => this.call("turn_on"),
        t(hass, "turn_on_confirm"),
        { key: "on", isDisabled: isSwitchedOn(state) },
      ),
      isValveInDoubt(hass, state)
        ? this.question.button(t(hass, "turn_off"), () => this.call("turn_off"), undefined, {
            key: "off",
          })
        : nothing,
    ];
  }
}
