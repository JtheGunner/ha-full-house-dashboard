import { css, html, LitElement, nothing, type TemplateResult } from "lit";
import { languageOf, t } from "../core/i18n";
import { isSameMonth, wordsOfDay } from "../core/topics/calendar-days";
import { formatDay } from "../core/topics/events";
import type { HomeAssistant } from "../core/types";

const WEEK = 7;
/** A longer short form, such as "segunda", does not fit above a day on a phone. */
const MAX_WEEKDAY_LETTERS = 4;

/** The days of a month with the number of their events. Fires `fh-choose` with the day pressed. */
export class MonthGrid extends LitElement {
  static override properties = {
    hass: { attribute: false },
    days: { attribute: false },
    month: { type: String },
    today: { type: String },
    chosen: { type: String },
    counts: { attribute: false },
  };

  static override styles = css`
    :host {
      display: block;
      font-variant-numeric: tabular-nums;
    }
    * {
      box-sizing: border-box;
    }
    table {
      width: 100%;
      table-layout: fixed;
      border-collapse: collapse;
    }
    th {
      height: 32px;
      padding: 0;
      font-size: 13px;
      font-weight: 600;
      color: var(--fh-text-soft);
    }
    td {
      padding: 1px;
    }
    button {
      display: grid;
      grid-template-rows: 22px 18px;
      justify-items: center;
      align-content: center;
      align-items: center;
      gap: 2px;
      width: 100%;
      height: 52px;
      padding: 0;
      border: 0;
      border-radius: var(--fh-radius-control);
      font: inherit;
      font-size: 16px;
      font-weight: 600;
      color: var(--fh-text);
      background: none;
      cursor: pointer;
    }
    .other {
      font-weight: 400;
      color: var(--fh-text-soft);
    }
    .today {
      box-shadow: inset 0 0 0 2px var(--fh-accent-text);
    }
    button[aria-pressed="true"] {
      color: var(--fh-on-accent);
      background: var(--fh-accent);
    }
    /* Within the chosen day, so that both can be told. */
    .today[aria-pressed="true"] {
      box-shadow:
        inset 0 0 0 2px var(--fh-accent),
        inset 0 0 0 4px var(--fh-on-accent);
    }
    .count {
      min-width: 18px;
      height: 18px;
      padding: 0 5px;
      border-radius: 9px;
      font-size: 13px;
      line-height: 18px;
      font-weight: 600;
      color: var(--fh-text);
      background: var(--fh-control);
    }
    button[aria-pressed="true"] .count {
      color: var(--fh-accent);
      background: var(--fh-on-accent);
    }
    button:focus-visible {
      outline: 2px solid var(--fh-accent-text);
      outline-offset: 2px;
    }
    @media (hover: hover) {
      button:not([aria-pressed="true"]):hover {
        background: color-mix(in srgb, var(--fh-text) 6%, transparent);
      }
    }
  `;

  declare hass: HomeAssistant | undefined;
  /** Whole weeks. */
  declare days: string[];
  /** Any day of the month that is meant; the others are those around it. */
  declare month: string;
  declare today: string;
  declare chosen: string;
  declare counts: ReadonlyMap<string, number>;

  protected override render(): TemplateResult | typeof nothing {
    const { hass, days } = this;
    if (!hass || !days) return nothing;
    const weeks = Array.from({ length: days.length / WEEK }, (_, index) =>
      days.slice(index * WEEK, (index + 1) * WEEK),
    );
    return html`<table lang=${languageOf(hass)}>
      <thead>
        <tr>
          ${this.weekdays(hass, weeks[0] ?? [])}
        </tr>
      </thead>
      <tbody>
        ${weeks.map(
          (week) =>
            html`<tr>
              ${week.map((day) => html`<td>${this.day(hass, day)}</td>`)}
            </tr>`,
        )}
      </tbody>
    </table>`;
  }

  private weekdays(hass: HomeAssistant, week: string[]): TemplateResult[] {
    const named = (weekday: "short" | "narrow"): string[] =>
      week.map((day) => formatDay(hass, day, { weekday }));
    const short = named("short");
    const isLong = short.some((name) => name.length > MAX_WEEKDAY_LETTERS);
    return (isLong ? named("narrow") : short).map(
      (name, index) =>
        html`<th scope="col" abbr=${formatDay(hass, week[index]!, { weekday: "long" })}>
          ${name}
        </th>`,
    );
  }

  private day(hass: HomeAssistant, day: string): TemplateResult {
    const count = this.counts.get(day) ?? 0;
    const name = wordsOfDay(hass, day);
    const isToday = day === this.today;
    const look = [isToday && "today", !isSameMonth(day, this.month) && "other"];
    return html`<button
      class=${look.filter(Boolean).join(" ")}
      data-day=${day}
      aria-label=${count > 0 ? t(hass, "day_events", { day: name, count }) : name}
      aria-pressed=${day === this.chosen}
      aria-current=${isToday ? "date" : nothing}
      @click=${() => this.dispatchEvent(new CustomEvent("fh-choose", { detail: day }))}
    >
      <span>${Number(day.slice(8))}</span>
      ${count > 0 ? html`<span class="count">${count}</span>` : nothing}
    </button>`;
  }
}
