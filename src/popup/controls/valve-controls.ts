import { css, html, nothing, type TemplateResult } from "lit";
import { supports, VALVE } from "../../core/features";
import { t } from "../../core/i18n";
import type { HassEntityState, HomeAssistant } from "../../core/types";
import { AskController, askStyles } from "./ask-controller";
import { controlStyles, DeviceControls } from "./base-controls";

const ASKS_BEFORE_OPENING = ["water", "gas"];

const isOpen = (state: HassEntityState): boolean => ["open", "opening"].includes(state.state);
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
export class ValveControls extends DeviceControls {
  static override styles = [
    controlStyles,
    askStyles,
    css`
      .actions {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
        gap: 8px;
      }
    `,
  ];

  private readonly question = new AskController(this);
  private asked: string | undefined;

  protected override willUpdate(): void {
    // Opened elsewhere, the first press must not count for the next time it is closed.
    const state = this.hass?.states[this.entity];
    const subject = state && `${state.entity_id} ${state.state}`;
    if (subject !== this.asked) this.question.stop();
    this.asked = subject;
  }

  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
    return [
      supports(state, VALVE.POSITION) ? this.position(hass, state) : nothing,
      this.actions(hass, state),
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
        .disabled=${asksFirst(state) && !isOpen(state)}
        .value=${position ?? (isOpen(state) ? 100 : 0)}
        @fh-change=${(event: CustomEvent<{ value: number }>) =>
          this.call("set_valve_position", { position: event.detail.value })}
      ></fh-slider>`,
    );
  }

  private actions(hass: HomeAssistant, state: HassEntityState): TemplateResult | typeof nothing {
    // Where the slider does not open it, there is always a button that does.
    const hasOpen =
      supports(state, VALVE.OPEN) || (asksFirst(state) && supports(state, VALVE.POSITION));
    if (!hasOpen && !supports(state, VALVE.STOP | VALVE.CLOSE)) return nothing;
    const isAssumed = state.attributes.assumed_state === true;
    return html`<div class="actions">
      ${
        hasOpen
          ? this.question.button(
              t(hass, "open"),
              () =>
                supports(state, VALVE.OPEN)
                  ? this.call("open_valve")
                  : this.call("set_valve_position", { position: 100 }),
              asksFirst(state) ? t(hass, "open_confirm") : undefined,
              { key: "open", isDisabled: !isAssumed && isFullyOpen(state) },
            )
          : nothing
      }
      ${
        supports(state, VALVE.STOP)
          ? this.question.button(t(hass, "stop"), () => this.call("stop_valve"), undefined, {
              key: "stop",
            })
          : nothing
      }
      ${
        supports(state, VALVE.CLOSE)
          ? this.question.button(
              t(hass, "close_cover"),
              () => this.call("close_valve"),
              undefined,
              {
                key: "close",
                isDisabled: !isAssumed && state.state === "closed",
              },
            )
          : nothing
      }
    </div>`;
  }
}
