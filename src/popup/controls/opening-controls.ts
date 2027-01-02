import { css, html, nothing, type TemplateResult } from "lit";
import { t } from "../../core/i18n";
import type { HassEntityState, HomeAssistant } from "../../core/types";
import { AskController, askStyles } from "./ask-controller";
import { controlStyles, DeviceControls } from "./base-controls";

/** What each button does; one without an action is not there. */
interface Movement {
  open?: () => void;
  stop?: () => void;
  close?: () => void;
  isFullyOpen: boolean;
  /** Whether a second press has to confirm that it opens. */
  asks: boolean;
}

/** What opens and closes, and may ask before it opens: a valve, a garage door. */
export abstract class OpeningControls extends DeviceControls {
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

  protected actions(
    hass: HomeAssistant,
    { state, attributes }: HassEntityState,
    { open, stop, close, isFullyOpen, asks }: Movement,
  ): TemplateResult | typeof nothing {
    if (!open && !stop && !close) return nothing;
    const isAssumed = attributes.assumed_state === true;
    const button = (
      key: string,
      label: string,
      action: (() => void) | undefined,
      isDisabled = false,
      question?: string,
    ): TemplateResult | typeof nothing =>
      action ? this.question.button(label, action, question, { key, isDisabled }) : nothing;
    return html`<div class="actions">
      ${button(
        "open",
        t(hass, "open"),
        open,
        !isAssumed && isFullyOpen,
        asks ? t(hass, "open_confirm") : undefined,
      )}
      ${button("stop", t(hass, "stop"), stop)}
      ${button("close", t(hass, "close_cover"), close, !isAssumed && state === "closed")}
    </div>`;
  }
}
