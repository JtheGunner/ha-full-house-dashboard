import { css, html, type TemplateResult } from "lit";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";

export interface HeadingCardConfig extends FullHouseCardConfig {
  heading: string;
}

export const headingStyles = css`
  h2,
  h3 {
    margin: 12px 4px 4px;
    font-size: 18px;
    line-height: 1.3;
    font-weight: 600;
    letter-spacing: -0.01em;
  }
`;

/** The title of a list, one level lower where a section with a heading holds it. Both look the same. */
export const listHeading = (text: string, isBelow = false): TemplateResult =>
  isBelow ? html`<h3>${text}</h3>` : html`<h2>${text}</h2>`;

/** The title of a group, in the font of the dashboard. */
export class HeadingCard extends FullHouseCard<HeadingCardConfig> {
  static override styles = [cardStyles, headingStyles];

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
