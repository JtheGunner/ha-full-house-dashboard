import { css, html, LitElement, nothing, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { cardStyles } from "../cards/base-card";
import { hintLine, hintLineStyles, lineListStyles } from "../cards/line-list";
import { languageOf, t } from "../core/i18n";
import type { HomeAssistant } from "../core/types";
import type { ListedHint } from "./listed-hints";

/** All hints in a popup, with the same lines as on their card. */
export class HintList extends LitElement {
  static override properties = {
    hass: { attribute: false },
    hints: { attribute: false },
    isPending: { attribute: false },
    open: { attribute: false },
  };

  static override styles = [
    cardStyles,
    lineListStyles,
    hintLineStyles,
    css`
      /* It comes with the popup, which moves already. */
      :host {
        animation: none;
      }
    `,
  ];

  declare hass: HomeAssistant | undefined;
  declare hints: ListedHint[];
  /** Whether the settings are not known yet, so that there may be more. */
  declare isPending: boolean;
  declare open: (entity: string) => void;

  protected override render(): TemplateResult | typeof nothing {
    const { hass, hints, isPending, open } = this;
    if (!hass) return nothing;
    if (hints.length === 0)
      return html`<div class="surface empty">${t(hass, isPending ? "loading" : "no_hints")}</div>`;
    return html`<ul class="surface" role="list" lang=${languageOf(hass)}>
      ${repeat(
        hints,
        ({ key }) => key,
        (hint) => html`<li>${hintLine(hint, open, hint.isSettled)}</li>`,
      )}
    </ul>`;
  }
}
