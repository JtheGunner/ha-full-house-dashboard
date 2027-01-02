import { css, html, nothing, type TemplateResult } from "lit";
import { CAMERA, supports } from "../../core/features";
import { t } from "../../core/i18n";
import { domainOf } from "../../core/state";
import type { HassEntityState, HomeAssistant } from "../../core/types";
import { controlStyles, DeviceControls } from "./base-controls";

/**
 * The picture of a camera or an image, in Home Assistant's own card, which knows how to sign and
 * renew its address. It always has the same height, so that nothing moves once it is loaded.
 */
export class PictureControls extends DeviceControls {
  static override styles = [
    controlStyles,
    css`
      .panel {
        padding: 0;
        background: none;
        box-shadow: none;
      }
    `,
  ];

  /** An image nobody has made yet has no picture; a camera has one in every state. */
  protected override isUsable(state: HassEntityState): boolean {
    return super.isUsable(state) && !(domainOf(this.entity) === "image" && isUnknown(state));
  }

  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
    const isCamera = domainOf(this.entity) === "camera";
    const config = {
      type: "picture-entity",
      entity: this.entity,
      show_name: false,
      show_state: false,
      aspect_ratio: isCamera ? "16:9" : "4:3",
      fit_mode: "contain",
      tap_action: { action: "none" },
      hold_action: { action: "none" },
      ...(isCamera && { camera_view: supports(state, CAMERA.STREAM) ? "live" : "auto" }),
    };
    return [
      html`<fh-embedded-card .hass=${hass} .config=${config}></fh-embedded-card>`,
      isCamera && supports(state, CAMERA.ON_OFF) ? this.onAndOff(hass) : nothing,
    ];
  }

  /** Two buttons and no switch, because a camera does not say whether it is on. */
  private onAndOff(hass: HomeAssistant): TemplateResult {
    return html`<div class="buttons">
      <button @click=${() => this.call("turn_on")}>${t(hass, "turn_on")}</button>
      <button @click=${() => this.call("turn_off")}>${t(hass, "turn_off")}</button>
    </div>`;
  }
}

const isUnknown = ({ state }: HassEntityState): boolean => state === "unknown";
