import { html, nothing, type TemplateResult } from "lit";
import { COVER, supports } from "../../core/features";
import { t } from "../../core/i18n";
import { isEntrance, isOpening } from "../../core/press";
import type { HassEntityState, HomeAssistant } from "../../core/types";
import { OpeningControls } from "./opening-controls";

/** The slider alone would open it without a question. */
const isShut = (state: HassEntityState): boolean => isEntrance(state) && !isOpening(state);

const SIDEWAYS = ["curtain", "door", "gate"];

/**
 * Position, tilt and movement of a curtain, blind or door. A full bar means open. What lets somebody
 * into the home asks before it opens.
 */
export class CoverControls extends OpeningControls {
  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
    const { current_position: position, current_tilt_position: tilt } = state.attributes;
    return [
      supports(state, COVER.POSITION) && typeof position === "number"
        ? this.slider(
            t(hass, "position"),
            position,
            "set_cover_position",
            "position",
            isShut(state),
          )
        : nothing,
      isEntrance(state) ? this.entrance(hass, state) : this.movement(hass, state),
      supports(state, COVER.TILT_POSITION) && typeof tilt === "number"
        ? this.slider(t(hass, "tilt"), tilt, "set_cover_tilt_position", "tilt_position")
        : nothing,
    ];
  }

  private movement(hass: HomeAssistant, state: HassEntityState): TemplateResult | typeof nothing {
    const { current_position: position } = state.attributes;
    const isSideways = SIDEWAYS.includes(String(state.attributes.device_class));
    const isAssumed = state.attributes.assumed_state === true;
    return this.buttons([
      ...(supports(state, COVER.OPEN)
        ? [
            {
              key: "open",
              icon: isSideways ? "mdi:arrow-expand-horizontal" : "mdi:arrow-up",
              label: t(hass, "open"),
              disabled:
                !isAssumed &&
                (position === 100 || (position === undefined && state.state === "open")),
              action: () => this.call("open_cover"),
            },
          ]
        : []),
      ...(supports(state, COVER.STOP)
        ? [
            {
              key: "stop",
              icon: "mdi:stop",
              label: t(hass, "stop"),
              action: () => this.call("stop_cover"),
            },
          ]
        : []),
      ...(supports(state, COVER.CLOSE)
        ? [
            {
              key: "close",
              icon: isSideways ? "mdi:arrow-collapse-horizontal" : "mdi:arrow-down",
              label: t(hass, "close_cover"),
              disabled: !isAssumed && state.state === "closed",
              action: () => this.call("close_cover"),
            },
          ]
        : []),
    ]);
  }

  private entrance(hass: HomeAssistant, state: HassEntityState): TemplateResult | typeof nothing {
    const { current_position: position } = state.attributes;
    const call = (service: string, data?: Record<string, unknown>) => () =>
      this.call(service, data);
    return this.actions(hass, state, {
      // Where the slider does not open it, there is always a button that does.
      open: supports(state, COVER.OPEN)
        ? call("open_cover")
        : supports(state, COVER.POSITION)
          ? call("set_cover_position", { position: 100 })
          : undefined,
      stop: supports(state, COVER.STOP) ? call("stop_cover") : undefined,
      close: supports(state, COVER.CLOSE) ? call("close_cover") : undefined,
      isFullyOpen: typeof position === "number" ? position === 100 : state.state === "open",
      asks: true,
    });
  }

  private slider(
    caption: string,
    value: number,
    service: string,
    key: string,
    isDisabled = false,
  ): TemplateResult {
    return this.row(
      caption,
      `${value} %`,
      html`<fh-slider
        label=${caption}
        unit=" %"
        .disabled=${isDisabled}
        .value=${value}
        @fh-change=${(event: CustomEvent<{ value: number }>) =>
          this.call(service, { [key]: event.detail.value })}
      ></fh-slider>`,
    );
  }
}
