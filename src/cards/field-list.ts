/** The lists on the pages of fields of life, whose last lines can open others in place. */
import { css, html, nothing, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import type { FieldLine } from "../core/topics/field-pages";
import type { PopupTarget } from "../popup/controller";
import { valuesText } from "./value-text";

/** A list has no more lines than these, with the one that opens the rest. */
export const MAX_LINES = 5;

/** A line that opens others. */
export interface Opener {
  id: string;
  name: string;
  icon: string;
  lines: FieldLine[];
}

interface Actions {
  /** The openers whose lines are shown. */
  opened: ReadonlySet<string>;
  toggle: (id: string) => void;
  open: (target: PopupTarget) => void;
}

/** Beside `lineListStyles`. */
export const fieldListStyles = css`
  .arrow {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    --mdc-icon-size: 22px;
    color: var(--fh-text);
    background: var(--fh-control);
    transition: transform 0.2s;
  }
  [aria-expanded="true"] .arrow {
    transform: rotate(180deg);
  }
`;

/** An opener without lines is left out. */
export function fieldList(lines: FieldLine[], openers: Opener[], actions: Actions): TemplateResult {
  const items = (some: FieldLine[]): unknown =>
    repeat(
      some,
      ({ key, entity }) => key ?? entity,
      (line) => html`<li>${lineOf(line, actions)}</li>`,
    );
  return html`<ul class="surface" role="list">
    ${items(lines)}
    ${repeat(
      openers.filter((opener) => opener.lines.length > 0),
      ({ id }) => id,
      ({ id, name, icon, lines: hidden }) => {
        const isOpen = actions.opened.has(id);
        return html`<li>
            <button class="line" aria-expanded=${isOpen} @click=${() => actions.toggle(id)}>
              <span class="icon"><ha-icon .icon=${icon}></ha-icon></span>
              <span class="name">${name}</span>
              <ha-icon class="arrow" icon="mdi:chevron-down"></ha-icon>
            </button>
          </li>
          ${isOpen ? items(hidden) : nothing}`;
      },
    )}
  </ul>`;
}

function lineOf(line: FieldLine, { open }: Actions): TemplateResult {
  const { name, text, icon, level, isWarning } = line;
  const content = html`<span class="icon"><ha-icon .icon=${icon}></ha-icon></span>
    <span>
      <span class="name">${name}</span>
      <span class="label">${valuesText(text)}</span>
    </span>
    ${
      // The text says the level as well.
      level === undefined
        ? nothing
        : html`<span class="level" aria-hidden="true">
            <span style="width: ${Math.min(100, Math.max(0, level))}%"></span>
          </span>`
    }`;
  const style = `line ${isWarning ? "warning" : ""}`;
  return line.opens === false
    ? html`<div class=${style}>${content}</div>`
    : html`<button class=${style} @click=${() => open(targetOf(line))}>${content}</button>`;
}

/** The popup only shows as well, because a slip on a server costs too much. */
const targetOf = ({ entity, opens, name, icon }: FieldLine): PopupTarget =>
  Array.isArray(opens)
    ? { title: name, icon, readings: opens }
    : { entityId: opens || entity, isReadOnly: true };
