import { css, html, type PropertyValues } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { nameOfKey } from "../../core/keys";
import { asksToPress } from "../../core/press";
import { domainOf, isUnavailable } from "../../core/state";
import { t } from "../../core/i18n";
import type { HomeAssistant } from "../../core/types";
import { AskController, askStyles } from "./ask-controller";
import { controlStyles, DeviceControls } from "./base-controls";

/** The buttons of one device side by side, like the keys of a remote control. */
export class KeyControls extends DeviceControls {
  static override properties = { ...DeviceControls.properties, keys: { attribute: false } };
  static override styles = [
    controlStyles,
    askStyles,
    css`
      .keys {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
        gap: 8px;
      }
      .key {
        display: grid;
      }
      .keys button {
        padding: 6px 8px;
        line-height: 1.2;
        overflow-wrap: anywhere;
        hyphens: auto;
      }
    `,
  ];

  declare keys: string[];

  private readonly question = new AskController(this);

  constructor() {
    super();
    this.keys = [];
  }

  /** Keys that are gone must not leave the question to another one. */
  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("keys") && String(changed.get("keys")) !== String(this.keys))
      this.question.stop();
  }

  /** One key that is gone takes no other with it. */
  protected override isUsable(): boolean {
    return true;
  }

  protected override controls(hass: HomeAssistant): unknown[] {
    return [
      html`<div class="keys">
        ${repeat(
          this.keys.filter((id) => hass.states[id]),
          (id) => id,
          (id) => {
            const state = hass.states[id]!;
            return html`<div class="key">
              ${this.question.button(
                nameOfKey(hass, id),
                () => void hass.callService(domainOf(id), "press", { entity_id: id }),
                asksToPress(hass, state) ? t(hass, "part_replaced_confirm") : undefined,
                { key: id, isDisabled: isUnavailable(state) },
              )}
            </div>`;
          },
        )}
      </div>`,
    ];
  }
}
