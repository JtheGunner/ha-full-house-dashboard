import { css, html } from "lit";
import { t } from "../../core/i18n";
import type { HassEntityState, HomeAssistant } from "../../core/types";
import { controlStyles, DeviceControls } from "./base-controls";

const ASK_MS = 5000;

/** Locks at once, but asks before unlocking. A lock with a code is left to Home Assistant. */
export class LockControls extends DeviceControls {
  static override properties = {
    hass: { attribute: false },
    entity: { type: String },
    asking: { state: true },
  };

  static override styles = [
    controlStyles,
    css`
      .ask {
        color: var(--fh-on-accent);
        background: rgb(var(--fh-red));
      }
      .note {
        font-size: 14px;
        line-height: 1.5;
        color: var(--fh-text-soft);
      }
    `,
  ];

  declare asking: boolean;
  private timer: ReturnType<typeof setTimeout> | undefined;

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopAsking();
  }

  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
    if (state.attributes.code_format)
      return [html`<div class="note">${t(hass, "lock_needs_code")}</div>`];
    const isLocked = ["locked", "locking"].includes(state.state);
    if (!isLocked)
      return [html`<button @click=${() => this.call("lock")}>${t(hass, "lock")}</button>`];
    if (this.asking)
      return [
        html`<button class="ask" @click=${this.unlock}>${t(hass, "unlock_confirm")}</button>`,
      ];
    return [html`<button @click=${this.ask}>${t(hass, "unlock")}</button>`];
  }

  private ask(): void {
    this.asking = true;
    this.timer = setTimeout(() => this.stopAsking(), ASK_MS);
  }

  private unlock(): void {
    this.stopAsking();
    this.call("unlock");
  }

  private stopAsking(): void {
    clearTimeout(this.timer);
    this.asking = false;
  }
}
