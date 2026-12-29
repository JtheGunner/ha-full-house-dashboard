import { css, html, type TemplateResult } from "lit";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";

export interface HeadingCardConfig extends FullHouseCardConfig {
  heading: string;
}

/** The title of a group, in the font of the dashboard. */
export class HeadingCard extends FullHouseCard<HeadingCardConfig> {
  static override styles = [
    cardStyles,
    css`
      h2 {
        margin: 12px 4px 4px;
        font-size: 18px;
        line-height: 1.3;
        font-weight: 600;
        letter-spacing: -0.01em;
      }
    `,
  ];

  override getGridOptions(): Record<string, unknown> {
    return { columns: "full", rows: "auto" };
  }

  protected override watched(): string[] {
    return [];
  }

  protected override render(): TemplateResult {
    return html`<h2>${this.config?.heading}</h2>`;
  }
}
