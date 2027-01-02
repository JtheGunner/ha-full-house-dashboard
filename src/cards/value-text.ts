/** Texts with numbers, which keep their order also where the writing runs from right to left. */
import { html, type TemplateResult } from "lit";

/** A number with the word after it. Longer numbers have spaces of their own, which never break. */
const WITH_UNIT = /(\d[^ ]* [^ ]+)/;

/** One value, in its own direction. `number` is what a page can keep on one line. */
export const valueText = (text: string): TemplateResult =>
  html`<bdi
    >${text
      .split(WITH_UNIT)
      .map((piece, index) =>
        index % 2 === 0 ? piece : html`<span class="number">${piece}</span>`,
      )}</bdi
  >`;

/** Several values in one line, in the order of the page. */
export const valuesText = (text: string): (TemplateResult | string)[] =>
  text.split(" · ").flatMap((part, index) => [...(index === 0 ? [] : [" · "]), valueText(part)]);
