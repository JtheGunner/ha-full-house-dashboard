import { html, nothing, type TemplateResult } from "lit";
import { supports, VALVE } from "../../core/features";
import { t } from "../../core/i18n";
import { isOpening } from "../../core/press";
import type { HassEntityState, HomeAssistant } from "../../core/types";
import { OpeningControls } from "./opening-controls";

const positionOf = ({ attributes }: HassEntityState): number | undefined =>
  typeof attributes.current_position === "number" ? attributes.current_position : undefined;

function isFullyOpen(state: HassEntityState): boolean {
  const position = positionOf(state);
  return position === undefined ? state.state === "open" : position === 100;
}

/**
 * Position and movement of a valve. It always asks before it opens: many do not tell by their class
 * that water or gas would begin to flow.
 */
export class ValveControls extends OpeningControls {
  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
    return [
      supports(state, VALVE.POSITION) ? this.position(hass, state) : nothing,
      this.movement(hass, state),
    ];
  }

  /** A closed valve is opened by its button; the slider alone would open it without a question. */
  private position(hass: HomeAssistant, state: HassEntityState): TemplateResult {
    const position = positionOf(state);
    const caption = t(hass, "position");
    return this.row(
      caption,
      position === undefined ? "–" : `${Math.round(position)} %`,
      html`<fh-slider
        label=${caption}
        unit=" %"
        .disabled=${!isOpening(state)}
        .value=${position ?? (isOpening(state) ? 100 : 0)}
        @fh-change=${(event: CustomEvent<{ value: number }>) =>
          this.call("set_valve_position", { position: event.detail.value })}
      ></fh-slider>`,
    );
  }

  private movement(hass: HomeAssistant, state: HassEntityState): TemplateResult | typeof nothing {
    const call = (service: string, data?: Record<string, unknown>) => () =>
      this.call(service, data);
    return this.actions(hass, state, {
      // Where the slider does not open it, there is always a button that does.
      open: supports(state, VALVE.OPEN)
        ? call("open_valve")
        : supports(state, VALVE.POSITION)
          ? call("set_valve_position", { position: 100 })
          : undefined,
      stop: supports(state, VALVE.STOP) ? call("stop_valve") : undefined,
      // The slider is off while nobody knows whether it is open, and it must still be closed then.
      close: supports(state, VALVE.CLOSE)
        ? call("close_valve")
        : supports(state, VALVE.POSITION)
          ? call("set_valve_position", { position: 0 })
          : undefined,
      isFullyOpen: isFullyOpen(state),
      asks: true,
    });
  }
}
