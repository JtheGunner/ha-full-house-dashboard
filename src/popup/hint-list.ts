import { css, html, LitElement, nothing, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { cardStyles } from "../cards/base-card";
import { hintLine, hintLineStyles, lineListStyles } from "../cards/line-list";
import { languageOf, t } from "../core/i18n";
import type { Hint } from "../core/topics/hints";
import type { HomeAssistant } from "../core/types";

/** All hints in a popup, with the same lines as on their card. */
export class HintList extends LitElement {
  static override properties = {
    hass: { attribute: false },
    hints: { attribute: false },
    current: { attribute: false },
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
  declare hints: Hint[];
  /** The keys of those that are not done yet. */
  declare current: ReadonlySet<string>;
  declare open: (entity: string) => void;

  protected override render(): TemplateResult | typeof nothing {
    const { hass, hints, current, open } = this;
    if (!hass) return nothing;
    if (hints.length === 0) return html`<div class="surface empty">${t(hass, "no_hints")}</div>`;
    return html`<ul class="surface" role="list" lang=${languageOf(hass)}>
      ${repeat(
        hints,
        ({ key }) => key,
        (hint) => html`<li>${hintLine(hint, open, !current.has(hint.key))}</li>`,
      )}
    </ul>`;
  }
}
