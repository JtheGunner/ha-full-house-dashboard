import { css, html, type TemplateResult } from "lit";
import type { Figure } from "../core/topics/field-pages";

/** The columns of a page and what stands loose in them. */
export const columnStyles = css`
  .columns {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
    align-items: start;
    gap: var(--fh-gap) calc(var(--fh-gap) * 2);
  }
  .column {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--fh-gap);
  }
  .note {
    margin: 0 4px;
    font-size: 14px;
    line-height: 1.35;
  }
  .large {
    display: block;
    font-size: 32px;
    line-height: 1.2;
    font-weight: var(--fh-weight-title);
    letter-spacing: -0.02em;
  }
`;

export const figureStyles = css`
  .figures {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(0, 1fr);
    margin: 0;
    padding: 14px 6px;
  }
  .figures > div {
    display: flex;
    flex-direction: column-reverse;
    justify-content: flex-end;
    padding: 0 10px;
  }
  .figures > div + div {
    border-inline-start: 1px solid var(--fh-line);
  }
  /* Four in one row would leave no space for their names on a phone. */
  .figures.four {
    grid-auto-flow: row;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    row-gap: 14px;
  }
  .figures.four > :nth-child(odd) {
    border-inline-start: 0;
  }
  dd {
    margin: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 24px;
    line-height: 1.2;
    font-weight: var(--fh-weight-title);
    letter-spacing: -0.02em;
  }
  dt {
    font-size: 13px;
    line-height: 1.35;
    color: var(--fh-text-soft);
    overflow-wrap: break-word;
  }
`;

/** Large numbers side by side, each above what it counts. */
export function figuresOf(figures: Figure[]): TemplateResult {
  return html`<dl class="surface figures ${figures.length > 3 ? "four" : ""}">
    ${figures.map(
      ({ value, label }) =>
        html`<div>
          <dt>${label}</dt>
          <dd>${value}</dd>
        </div>`,
    )}
  </dl>`;
}

/** The one number that a part of a page is about. */
export function mainFigure(value: string, label: string): TemplateResult {
  return html`<span>
    <span class="large">${value}</span>
    <span class="label">${label}</span>
  </span>`;
}
