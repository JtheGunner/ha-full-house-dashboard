import { nothing } from "lit";
import { isSwitchedOn } from "../../core/features";
import { t } from "../../core/i18n";
import { asksToSwitchOn, isValveInDoubt } from "../../core/press";
import type { HassEntityState, HomeAssistant } from "../../core/types";
import { AskController, askStyles } from "./ask-controller";
import { controlStyles, DeviceControls } from "./base-controls";

/**
 * The socket of a machine: switches on at once, but asks before it cuts a running program off. A
 * group that also opens a valve asks both ways.
 */
export class SocketControls extends DeviceControls {
  static override styles = [controlStyles, askStyles];

  private readonly question = new AskController(this);
  private wasOn: boolean | undefined;

  protected override willUpdate(): void {
    // Switched elsewhere, the first press must not count for the next time.
    const state = this.hass?.states[this.entity];
    const isOn = state && isSwitchedOn(state);
    if (isOn !== this.wasOn) this.question.stop();
    this.wasOn = isOn;
  }

  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
    const turnOff = (key?: string) =>
      this.question.button(
        t(hass, "turn_off"),
        () => this.call("turn_off"),
        t(hass, "turn_off_confirm"),
        { key },
      );
    return [
      isSwitchedOn(state)
        ? turnOff()
        : this.question.button(
            t(hass, "turn_on"),
            () => this.call("turn_on"),
            asksToSwitchOn(hass, state) ? t(hass, "turn_on_confirm") : undefined,
          ),
      !isSwitchedOn(state) && isValveInDoubt(hass, state) ? turnOff("off") : nothing,
    ];
  }
}
