import { css, html, nothing, type TemplateResult } from "lit";
import { t } from "../core/i18n";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";

/** Below the title of the page of the devices without a room: what to do with them. */
export class UnassignedNoteCard extends FullHouseCard<FullHouseCardConfig> {
  static override styles = [
    cardStyles,
    css`
      p {
        margin: 0 4px;
        font-size: 14px;
        line-height: 1.35;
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
    const { hass } = this;
    if (!hass) return nothing;
    return html`<p>${t(hass, "assign_to_room")}</p>`;
  }
}
