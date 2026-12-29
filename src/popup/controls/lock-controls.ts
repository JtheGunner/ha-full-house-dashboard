import { css, html } from "lit";
import { t } from "../../core/i18n";
import type { HassEntityState, HomeAssistant } from "../../core/types";
import { AskController, askStyles } from "./ask-controller";
import { controlStyles, DeviceControls } from "./base-controls";

const LOCKED = ["locked", "locking"];

/** Locks at once, but asks before unlocking. A lock with a code is left to Home Assistant. */
export class LockControls extends DeviceControls {
  static override styles = [
    controlStyles,
    askStyles,
    css`
      .note {
        font-size: 14px;
        line-height: 1.5;
        color: var(--fh-text-soft);
      }
    `,
  ];

  private readonly question = new AskController(this);

  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
    if (state.attributes.code_format)
      return [html`<div class="note">${t(hass, "lock_needs_code")}</div>`];
    return [
      LOCKED.includes(state.state)
        ? this.question.button(
            t(hass, "unlock"),
            () => this.call("unlock"),
            t(hass, "unlock_confirm"),
          )
        : this.question.button(t(hass, "lock"), () => this.call("lock")),
    ];
  }
}
