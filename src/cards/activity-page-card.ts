import { css, html, nothing, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { hasPageValues, type PersonalDevice } from "../core/discovery/personal";
import { EveryMinute } from "../core/every-minute";
import { asTitle, languageOf, t } from "../core/i18n";
import { formatTime } from "../core/state";
import {
  activityOf,
  myDevices,
  watchedOfActivity,
  withPast,
  type Activity,
  type DayFigures,
  type DayValue,
  type Measure,
  type Night,
  type Silent,
  type Today,
} from "../core/topics/activity";
import {
  amountText,
  formatMinutes,
  formatNumber,
  inHours,
  inThousands,
  kindLabel,
  measureText,
  pastDay,
  silentText,
  stampText,
  todayText,
} from "../core/topics/activity-text";
import { dayOf, formatDay, weekdaysOf } from "../core/topics/events";
import type { HomeAssistant } from "../core/types";
import { ActivityPast } from "./activity-past";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { headingStyles, listHeading } from "./heading-card";
import { lineListStyles } from "./line-list";

const SILENT_LOOKS = {
  steps: { name: "steps", icon: "mdi:walk" },
  sleep: { name: "title_sleep", icon: "mdi:sleep" },
  pulse: { name: "title_pulse", icon: "mdi:heart-pulse" },
} as const;

/** The page Activity: today, the last seven days, the last night, and pulse and weight at the end. */
export class ActivityPageCard extends FullHouseCard<FullHouseCardConfig> {
  static override styles = [
    cardStyles,
    headingStyles,
    lineListStyles,
    css`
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
      .large {
        display: block;
        font-size: 32px;
        line-height: 1.2;
        font-weight: var(--fh-weight-title);
        letter-spacing: -0.02em;
      }
      .label {
        white-space: normal;
        overflow-wrap: break-word;
      }
      .figures {
        display: grid;
        grid-auto-flow: column;
        /* Alike where that is possible, but a long word never breaks while another has space left. */
        grid-auto-columns: minmax(auto, 1fr);
        margin: 0;
      }
      .figures > div {
        display: flex;
        flex-direction: column-reverse;
        justify-content: flex-end;
        padding: 0 10px;
      }
      .figures > :first-child {
        padding-inline-start: 0;
      }
      .figures > div + div {
        border-inline-start: 1px solid var(--fh-line);
      }
      dd {
        margin: 0;
        /* A value shortens instead of widening its column. */
        contain: inline-size;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 17px;
        line-height: 1.3;
        font-weight: 600;
      }
      dt {
        font-size: 13px;
        line-height: 1.35;
        color: var(--fh-text-soft);
        overflow-wrap: break-word;
      }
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
      .parts {
        display: flex;
        gap: 2px;
        height: 12px;
        border-radius: 6px;
        overflow: hidden;
      }
      .parts span {
        flex: 1 1 0;
        background: var(--fh-text-soft);
      }
      /* The deeper the sleep, the darker. The captions below are in the same order. */
      .parts .rem {
        opacity: 0.7;
      }
      .parts .light {
        opacity: 0.45;
      }
      .parts .awake {
        opacity: 0.2;
      }
      .value {
        font-size: 17px;
        font-weight: 600;
        white-space: nowrap;
      }
    `,
  ];

  private readonly past = new ActivityPast(this, (hass) => withPast(this.devices(hass)));

  constructor() {
    super();
    // At midnight, today is another day without a new state.
    new EveryMinute(this);
  }

  override getGridOptions(): Record<string, unknown> {
    return { columns: "full", rows: "auto" };
  }

  private devices(hass: HomeAssistant): PersonalDevice[] {
    return this.isLookKnown ? myDevices(hass, this.discovery(hass)).filter(hasPageValues) : [];
  }

  protected override watched(hass: HomeAssistant): string[] {
    return watchedOfActivity(this.devices(hass));
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass } = this;
    if (!hass || !this.isLookKnown) return nothing;
    if (this.discovery(hass).layout.isActivityHidden)
      return html`<div class="surface empty">${t(hass, "found_none")}</div>`;
    const devices = this.devices(hass);
    if (devices.length === 0) return html`<p class="note">${t(hass, "only_for_person")}</p>`;
    const now = new Date();
    const hasWeight = !this.dashboard.topics?.hide_weight;
    const activity = activityOf(hass, devices, this.past.of(hass, now), now, { hasWeight });
    const columns = this.columns(hass, activity, now);
    // That there is nothing is only said once everything was read.
    if (columns.length === 0 && activity.isLoading) return nothing;
    return html`<div class="page" lang=${languageOf(hass)}>
      ${
        columns.length === 0
          ? html`<div class="surface empty">${t(hass, "no_values_now")}</div>`
          : html`<div class="columns">
              ${columns.map((column) => html`<div class="column">${column}</div>`)}
            </div>`
      }
    </div>`;
  }

  /** Only what there is, so that nothing leaves a gap. */
  private columns(hass: HomeAssistant, activity: Activity, now: Date): TemplateResult[] {
    const { today, yesterday, week, night, nights, silent } = activity;
    // Without its past, nobody can say from when a value is.
    const [pulse, weight] = [activity.pulse, activity.weight].map((measure) =>
      measure?.isLoading ? undefined : measure,
    );
    const measures = [pulse, weight].filter((measure) => measure !== undefined);
    return [
      ...(today && today.is !== "loading"
        ? [
            html`${listHeading(t(hass, "today"))} ${this.today(hass, today, now)}
            ${yesterday ? this.yesterday(hass, yesterday, now) : nothing}`,
          ]
        : []),
      ...(week
        ? [
            html`${listHeading(t(hass, "title_week"))}
              <div class="surface part">
                <span class="label">${t(hass, "steps_in_thousands")}</span>
                ${this.bars(hass, week, now, (steps) => inThousands(hass, steps))}
              </div>`,
          ]
        : []),
      ...(night || nights
        ? [
            html`${listHeading(t(hass, "title_sleep"))}
              <div class="surface part">
                ${night ? this.night(hass, night, now) : nothing}
                ${
                  nights
                    ? html`<span class="label">${t(hass, "title_nights")}</span>
                        ${this.bars(hass, nights, now, inHours)}`
                    : nothing
                }
              </div>`,
          ]
        : []),
      ...(measures.length > 0
        ? [
            html`${listHeading(
                t(
                  hass,
                  pulse && weight ? "title_pulse_weight" : pulse ? "title_pulse" : "title_weight",
                ),
              )}
              <ul class="surface" role="list">
                ${repeat(
                  measures,
                  ({ id }) => id,
                  (measure) => this.measure(hass, measure, now),
                )}
              </ul>`,
          ]
        : []),
      ...(silent.length > 0
        ? [
            html`${listHeading(t(hass, "title_silent"))}
              <ul class="surface" role="list">
                ${silent.map((item) => this.silent(hass, item, now))}
              </ul>`,
          ]
        : []),
    ];
  }

  private today(hass: HomeAssistant, today: Today, now: Date): TemplateResult {
    if (today.is === "known") {
      const { figures, stamp } = today;
      return html`<div class="surface part">
        ${this.figuresOf(hass, figures, t(hass, "steps_today"))}
        ${stamp ? html`<span class="label">${stampText(hass, stamp, now)}</span>` : nothing}
      </div>`;
    }
    const text = todayText(hass, today);
    const stamp = "stamp" in today ? today.stamp : undefined;
    return html`<div class="surface part">
      <span>
        <span class="name">${text}</span>
        ${stamp ? html`<span class="label">${stampText(hass, stamp, now)}</span>` : nothing}
      </span>
    </div>`;
  }

  private yesterday(hass: HomeAssistant, figures: DayFigures, now: Date): TemplateResult {
    const { day } = figures;
    const date = formatDay(hass, day, { weekday: "long", day: "numeric", month: "long" });
    return html`${listHeading(asTitle(pastDay(hass, day, now)))}
      <div class="surface part">
        ${this.figuresOf(hass, figures, `${t(hass, "steps")} · ${date}`)}
      </div>`;
  }

  private figuresOf(hass: HomeAssistant, figures: DayFigures, label: string): TemplateResult {
    const { steps, others } = figures;
    return html`<span>
        <span class="large">${formatNumber(hass, steps)}</span>
        <span class="label">${label}</span>
      </span>
      ${
        others.length > 0
          ? this.list(
              others.map((amount) => ({
                value: amountText(hass, amount),
                label: kindLabel(hass, amount),
              })),
            )
          : nothing
      }`;
  }

  private list(figures: { value: string; label: string }[]): TemplateResult {
    return html`<dl class="figures">
      ${figures.map(
        ({ value, label }) =>
          html`<div>
            <dt>${label}</dt>
            <dd>${value}</dd>
          </div>`,
      )}
    </dl>`;
  }

  /** A day without a value has a dash and a flat line, which is not the same as little. */
  private bars(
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
        const share = value === undefined ? 0 : (value / highest) * 100;
        return html`<li class=${day === today ? "now" : ""}>
          <span>${value === undefined ? "–" : write(value)}</span>
          <span class="bar" style="height: ${share.toFixed(1)}%"></span>
          <abbr title=${formatDay(hass, day, { weekday: "long" })}>${names[index]}</abbr>
        </li>`;
      })}
    </ul>`;
  }

  private night(hass: HomeAssistant, night: Night, now: Date): TemplateResult {
    const { day, minutes, start, end, parts } = night;
    const isLast = day === dayOf(hass, now);
    const when = isLast
      ? t(hass, "last_night")
      : day
        ? asTitle(pastDay(hass, day, now))
        : t(hass, "age_unknown");
    const times =
      start && end
        ? t(hass, "from_to", { start: formatTime(hass, start), end: formatTime(hass, end) })
        : undefined;
    return html`<span>
        <span class="large">${formatMinutes(hass, minutes)}</span>
        <span class="label">${[when, times].filter(Boolean).join(" · ")}</span>
      </span>
      ${
        parts.length > 1
          ? html`<div class="parts" aria-hidden="true">
                ${parts.map((part) => html`<span class=${part.kind} style="flex-grow: ${part.minutes.toFixed(0)}"></span>`)}
              </div>
              ${this.list(
                parts.map((part) => ({
                  value: inHours(part.minutes),
                  label: kindLabel(hass, { kind: part.kind }),
                })),
              )}`
          : nothing
      }`;
  }

  private measure(hass: HomeAssistant, measure: Measure, now: Date): TemplateResult {
    const icon = measure.kind === "weight" ? "mdi:scale-bathroom" : "mdi:heart-pulse";
    return html`<li>
      <button class="line" @click=${() => this.popup({ entityId: measure.id })}>
        <span class="icon"><ha-icon .icon=${icon}></ha-icon></span>
        <span>
          <span class="name">${kindLabel(hass, measure)}</span>
          <span class="label">${measureText(hass, measure, now)}</span>
        </span>
        <span class="value">${amountText(hass, measure)}</span>
      </button>
    </li>`;
  }

  private silent(hass: HomeAssistant, item: Silent, now: Date): TemplateResult {
    const { name, icon } = SILENT_LOOKS[item.what];
    return html`<li class="line">
      <span class="icon"><ha-icon .icon=${icon}></ha-icon></span>
      <span>
        <span class="name">${t(hass, name)}</span>
        <span class="label">${silentText(hass, item, now)}</span>
      </span>
    </li>`;
  }
}
