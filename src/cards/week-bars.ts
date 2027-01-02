import { css, html, type TemplateResult } from "lit";
import type { DayValue } from "../core/topics/activity";
import { dayOf, formatDay, weekdaysOf } from "../core/topics/events";
import type { HomeAssistant } from "../core/types";
import { valueText } from "./value-text";

export const weekBarStyles = css`
  .bars {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 8px;
    text-align: center;
    font-size: 13px;
    line-height: 1.35;
    color: var(--fh-text-soft);
  }
  .bars li {
    display: grid;
    grid-template-rows: auto 96px auto;
    gap: 4px;
    border: 0;
  }
  .bars abbr {
    text-decoration: none;
  }
  .bar {
    align-self: end;
    min-height: 3px;
    border-radius: 6px;
    background: var(--fh-track);
  }
  .bars .now {
    font-weight: 600;
    color: var(--fh-text);
  }
  .now .bar {
    background: var(--fh-text-soft);
  }
`;

/** A day without a value has a dash and a flat line, which is not the same as little. */
export function weekBars(
  hass: HomeAssistant,
  days: DayValue[],
  now: Date,
  write: (value: number) => string,
): TemplateResult {
  const today = dayOf(hass, now);
  const highest = Math.max(...days.map(({ value = 0 }) => value));
  const names = weekdaysOf(
    hass,
    days.map(({ day }) => day),
  );
  return html`<ul class="bars" role="list">
    ${days.map(({ day, value }, index) => {
      const share = value === undefined || highest === 0 ? 0 : (value / highest) * 100;
      return html`<li class=${day === today ? "now" : ""}>
        <span>${valueText(value === undefined ? "–" : write(value))}</span>
        <span class="bar" style="height: ${share.toFixed(1)}%"></span>
        <abbr title=${formatDay(hass, day, { weekday: "long" })}>${names[index]}</abbr>
      </li>`;
    })}
  </ul>`;
}
