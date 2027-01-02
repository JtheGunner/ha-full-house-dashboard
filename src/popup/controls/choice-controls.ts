import { html, nothing } from "lit";
import { REMOTE, supports } from "../../core/features";
import { t } from "../../core/i18n";
import { friendlyName } from "../../core/names";
import type { HassEntityState, HomeAssistant } from "../../core/types";
import { asksToChoose } from "../../core/press";
import { AskController, askStyles } from "./ask-controller";
import { controlStyles, DeviceControls } from "./base-controls";

/** The options of a setting. Its name is the title of the popup, so there is no caption. */
export class SelectControls extends DeviceControls {
  static override styles = [controlStyles, askStyles];

  private readonly question = new AskController(this);

  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
    const { options } = state.attributes;
    if (!Array.isArray(options) || options.length === 0) return [];
    const list = options.map(String);
    // What asks first stands in the list meanwhile, and goes back when nobody confirms it.
    const asked = list.find((option) => option === this.question.asked);
    const shown = asked ?? state.state;
    const isKnown = list.includes(shown);
    const textOf = (option: string): string => hass.formatEntityState?.(state, option) ?? option;
    return [
      this.list(
        friendlyName(state, this.entity),
        html`${isKnown ? nothing : html`<option value="" disabled selected>–</option>`}
        ${list.map(
          (option) =>
            html`<option value=${option} .selected=${option === shown}>${textOf(option)}</option>`,
        )}`,
        isKnown && list.length === 1,
        (option) => {
          if (!list.includes(option)) return;
          if (asksToChoose(hass, this.entity, option)) return this.question.ask(option);
          this.question.stop();
          this.call("select_option", { option });
        },
      ),
      asked === undefined
        ? nothing
        : html`<button
            class="ask"
            @click=${() => {
              this.question.stop();
              this.call("select_option", { option: asked });
            }}
          >
            ${t(hass, "option_confirm", { option: textOf(asked) })}
          </button>`,
    ];
  }
}

/** The activities of a universal remote control; its switch is in the header of the popup. */
export class RemoteControls extends DeviceControls {
  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
    return [
      supports(state, REMOTE.ACTIVITY)
        ? this.choice(
            t(hass, "remote_activity"),
            state.attributes.activity_list,
            state.attributes.current_activity,
            this.attributeText(state, "current_activity"),
            (activity) => this.call("turn_on", { activity }),
          )
        : nothing,
    ];
  }
}
