import { css, html, nothing, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { languageOf } from "../core/i18n";
import type { Hint } from "../core/topics/hints";
import type { Line, Piece } from "../core/topics/household";
import type { HomeAssistant } from "../core/types";
import type { FullHouseCardConfig } from "./base-card";

/** The cards with the lines of a topic, on its page. */
export interface TopicPageConfig extends FullHouseCardConfig {
  /** Whether a section with a heading holds the card, as on a page that topics share. */
  below_heading?: boolean;
}

/** The card around the lines sets `--fh-warning-text`. */
export const lineListStyles = css`
  .page {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--fh-gap);
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li + li {
    border-top: 1px solid var(--fh-line);
  }
  .line {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: 14px;
    width: 100%;
    min-height: 64px;
    padding: 10px 16px;
    border-radius: var(--fh-radius);
  }
  .line:focus-visible {
    outline-offset: -5px;
  }
  .line .icon {
    --mdc-icon-size: 24px;
  }
  /* One line each, so that nothing below moves when a text changes. */
  .line .name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .line .label {
    min-height: 1.35em;
  }
  /* Names are cut, figures and what stands with them never. */
  .pieces {
    display: flex;
    gap: 0.3em;
  }
  .what {
    min-width: 1.2em;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .amount {
    flex: none;
  }
  .line.open :is(.icon, .label) {
    font-weight: 600;
    color: var(--fh-text);
  }
  .line.warning :is(.icon, .label) {
    color: var(--fh-warning-text);
  }
  /* In place of the lines, as high as one of them. */
  .empty {
    display: grid;
    align-items: center;
    min-height: 64px;
    padding: 10px 16px;
    font-size: 14px;
    color: var(--fh-text-soft);
  }
  .level {
    width: 56px;
    height: 6px;
    border-radius: 3px;
    background: var(--fh-track);
    overflow: hidden;
  }
  .level span {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: var(--fh-text-soft);
  }
  .warning .level span {
    background: var(--fh-warning-text);
  }
`;

/** A line of text in which names are cut and amounts are not. */
export const piecesOf = (pieces: Piece[]): TemplateResult =>
  html`<span class="label pieces">
    ${pieces.map(
      ({ name, amount }, index) =>
        html`${index === 0 ? nothing : html`<span class="dot">·</span>`}
          <span class="what">${name}</span>
          ${amount === undefined ? nothing : html`<span class="amount">${amount}</span>`}`,
    )}
  </span>`;

/** Devices one below the other, each with one line of text; a tap opens the device. */
export const lineList = (
  hass: HomeAssistant,
  lines: Line[],
  open: (entity: string) => void,
): TemplateResult =>
  html`<ul class="surface" role="list" lang=${languageOf(hass)}>
    ${repeat(
      lines,
      ({ entity }) => entity,
      ({ entity, name, text, pieces, icon, level, isWarning, isOpen }) =>
        html`<li>
          <button
            class="line ${isOpen ? "open" : ""} ${isWarning ? "warning" : ""}"
            @click=${() => open(entity)}
          >
            <span class="icon"><ha-icon .icon=${icon}></ha-icon></span>
            <span>
              <span class="name">${name}</span>
              ${pieces ? piecesOf(pieces) : html`<span class="label">${text}</span>`}
            </span>
            ${
              // The text says the level as well.
              level === undefined
                ? nothing
                : html`<span class="level" aria-hidden="true">
                    <span style="width: ${Math.min(100, Math.max(0, level))}%"></span>
                  </span>`
            }
          </button>
        </li>`,
    )}
  </ul>`;

/** For lines of hints, beside `lineListStyles`. */
export const hintLineStyles = css`
  .hint .icon {
    color: var(--fh-warning-text);
  }
  .hint.danger .label {
    font-weight: 600;
    color: var(--fh-warning-text);
  }
  .hint.settled .icon {
    color: var(--fh-text-soft);
  }
  .value {
    max-width: 8em;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 14px;
    color: var(--fh-text-soft);
  }
`;

/** One hint; a tap opens its device. */
export const hintLine = (
  { entity, name, text, pieces, value, icon, isDanger }: Hint,
  open: (entity: string) => void,
  isSettled = false,
): TemplateResult =>
  html`<button
    class="line hint ${isDanger ? "danger" : ""} ${isSettled ? "settled" : ""}"
    @click=${() => open(entity)}
  >
    <span class="icon"><ha-icon .icon=${icon}></ha-icon></span>
    <span>
      <span class="name">${name}</span>
      ${pieces ? piecesOf(pieces) : html`<span class="label">${text}</span>`}
    </span>
    ${value === undefined ? nothing : html`<span class="value">${value}</span>`}
  </button>`;

interface Entry {
  entity: string;
  /** Where one device can have several entries. */
  key?: string;
}
const keyOf = ({ key, entity }: Entry): string => key ?? entity;

/**
 * Keeps entries and their order while a page is open: new ones come last, and `done` says what is
 * left of one that is no longer in the list, or nothing where it goes.
 */
export class SteadyLines<T extends Entry = Line> {
  private shown: T[] = [];

  update(lines: T[], done: (line: T) => T | undefined): T[] {
    const current = new Map(lines.map((line) => [keyOf(line), line]));
    const kept = this.shown.flatMap((line) => current.get(keyOf(line)) ?? done(line) ?? []);
    const known = new Set(kept.map(keyOf));
    this.shown = [...kept, ...lines.filter((line) => !known.has(keyOf(line)))];
    return this.shown;
  }
}
