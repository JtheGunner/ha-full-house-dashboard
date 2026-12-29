import { isSwitchedOn } from "../../core/features";
import { t } from "../../core/i18n";
import type { HassEntityState, HomeAssistant } from "../../core/types";
import { AskController, askStyles } from "./ask-controller";
import { controlStyles, DeviceControls } from "./base-controls";

/** The socket of a machine: switches on at once, but asks before it cuts a running program off. */
export class SocketControls extends DeviceControls {
  static override styles = [controlStyles, askStyles];

  private readonly question = new AskController(this);

  protected override willUpdate(): void {
    // Switched off elsewhere, the first press must not count for the next time it is on.
    const state = this.hass?.states[this.entity];
    if (!state || !isSwitchedOn(state)) this.question.stop();
  }

  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
    return [
      isSwitchedOn(state)
        ? this.question.button(
            t(hass, "turn_off"),
            () => this.call("turn_off"),
            t(hass, "turn_off_confirm"),
          )
        : this.question.button(t(hass, "turn_on"), () => this.call("turn_on")),
    ];
  }
}
