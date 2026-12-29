import { css, html, nothing, type TemplateResult } from "lit";
import { t } from "../core/i18n";
import { navigate, TOPIC_PATHS } from "../core/navigate";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";

/** At the end of the page of a topic: the way to the page that says why something is there or not. */
export class FoundLinkCard extends FullHouseCard<FullHouseCardConfig> {
  static override styles = [
    cardStyles,
    css`
      button {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        min-height: 44px;
        padding: 0 12px;
        margin-inline-start: -8px;
        font-size: 14px;
        font-weight: 600;
        color: var(--fh-text-soft);
        border-radius: var(--fh-radius-control);
        --mdc-icon-size: 18px;
      }
    `,
  ];

  override getGridOptions(): Record<string, unknown> {
    return { columns: "full", rows: "auto" };
  }

  protected override watched(): string[] {
    return [];
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass, answer } = this;
    if (!hass) return nothing;
    // Deleted after "Take control", it leads nowhere.
    if (typeof answer === "object" && !answer.hasPage(TOPIC_PATHS.found)) return nothing;
    return html`<button @click=${() => navigate(this, TOPIC_PATHS.found)}>
      ${t(hass, "found")}<ha-icon icon="mdi:chevron-right"></ha-icon>
    </button>`;
  }
}
