import { html, nothing, type TemplateResult } from "lit";
import { supports, VALVE } from "../../core/features";
import { t } from "../../core/i18n";
import { isOpening } from "../../core/press";
import type { HassEntityState, HomeAssistant } from "../../core/types";
import { OpeningControls } from "./opening-controls";

const ASKS_BEFORE_OPENING = ["water", "gas"];

const positionOf = ({ attributes }: HassEntityState): number | undefined =>
  typeof attributes.current_position === "number" ? attributes.current_position : undefined;

/** Whether water or gas would begin to flow. */
const asksFirst = (state: HassEntityState): boolean =>
  ASKS_BEFORE_OPENING.includes(String(state.attributes.device_class));

function isFullyOpen(state: HassEntityState): boolean {
  const position = positionOf(state);
  return position === undefined ? state.state === "open" : position === 100;
}

/** Position and movement of a valve. One for water or gas asks before it opens. */
export class ValveControls extends OpeningControls {
  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
    return [
      supports(state, VALVE.POSITION) ? this.position(hass, state) : nothing,
      this.movement(hass, state),
    ];
  }

  /** One that asks is opened by its button; the slider alone would open it without a question. */
  private position(hass: HomeAssistant, state: HassEntityState): TemplateResult {
    const position = positionOf(state);
    const caption = t(hass, "position");
    return this.row(
      caption,
      position === undefined ? "–" : `${Math.round(position)} %`,
      html`<fh-slider
        label=${caption}
        unit=" %"
        .disabled=${asksFirst(state) && !isOpening(state)}
        .value=${position ?? (isOpening(state) ? 100 : 0)}
        @fh-change=${(event: CustomEvent<{ value: number }>) =>
          this.call("set_valve_position", { position: event.detail.value })}
      ></fh-slider>`,
    );
  }

  private movement(hass: HomeAssistant, state: HassEntityState): TemplateResult | typeof nothing {
    const call = (service: string, data?: Record<string, unknown>) => () =>
      this.call(service, data);
    const asks = asksFirst(state);
    return this.actions(hass, state, {
      // Where the slider does not open it, there is always a button that does.
      open: supports(state, VALVE.OPEN)
        ? call("open_valve")
        : asks && supports(state, VALVE.POSITION)
          ? call("set_valve_position", { position: 100 })
          : undefined,
      stop: supports(state, VALVE.STOP) ? call("stop_valve") : undefined,
      close: supports(state, VALVE.CLOSE) ? call("close_valve") : undefined,
      isFullyOpen: isFullyOpen(state),
      asks,
    });
  }
}
