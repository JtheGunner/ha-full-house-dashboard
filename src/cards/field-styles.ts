import { css, html, type TemplateResult } from "lit";
import { classMap } from "lit/directives/class-map.js";
import type { Figure } from "../core/topics/field-pages";
import { valueText } from "./value-text";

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
  .part {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
    padding: 16px;
  }
  /* What a number stands for is never cut. */
  .part .label {
    white-space: normal;
    overflow-wrap: break-word;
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
  .figures.below {
    container-type: inline-size;
    border-top: 1px solid var(--fh-line);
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
  /* Three that would be cut are smaller, in a row of the same height, so that nothing moves. */
  @container (max-width: 480px) {
    .three.long dd {
      font-size: 17px;
      line-height: 28.8px;
    }
  }
  @container (max-width: 334px) {
    .figures.three > div {
      padding-inline-end: 6px;
    }
    .three dd {
      font-size: 17px;
      line-height: 28.8px;
    }
  }
  dt {
    font-size: 13px;
    line-height: 1.35;
    color: var(--fh-text-soft);
    overflow-wrap: break-word;
  }
`;

/** With more letters, three figures do not fit side by side on a phone. */
const MAX_LETTERS = 7;

/** Large numbers side by side, each above what it counts; on a surface of their own, or below a part. */
export function figuresOf(figures: Figure[], isBelow = false): TemplateResult {
  const isTight = isBelow && figures.length === 3;
  const classes = {
    figures: true,
    surface: !isBelow,
    below: isBelow,
    three: isTight,
    long: isTight && figures.some(({ value }) => value.length > MAX_LETTERS),
    four: figures.length > 3,
  };
  return html`<dl class=${classMap(classes)}>
    ${figures.map(
      ({ value, label }) =>
        html`<div>
          <dt>${label}</dt>
          <dd>${valueText(value)}</dd>
        </div>`,
    )}
  </dl>`;
}

/** The one number that a part of a page is about. */
export function mainFigure(value: string, label: string): TemplateResult {
  return html`<span>
    <span class="large">${valueText(value)}</span>
    <span class="label">${label}</span>
  </span>`;
}
