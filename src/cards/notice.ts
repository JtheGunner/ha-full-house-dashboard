import { css, html, type TemplateResult } from "lit";
import { languageOf, t, type LocaleKey } from "../core/i18n";
import type { HomeAssistant } from "../core/types";

export const noticeStyles = css`
  .surface.notice {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    padding: 16px;
    text-align: center;
    color: var(--fh-text-soft);
    overflow-wrap: anywhere;
  }
`;

/** A tile that says why a card cannot show what it was asked for. */
export const notice = (hass: HomeAssistant, key: LocaleKey): TemplateResult =>
  html`<div class="surface notice" lang=${languageOf(hass)}>${t(hass, key)}</div>`;
