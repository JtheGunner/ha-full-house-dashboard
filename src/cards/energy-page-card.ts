import { css, html, nothing, type TemplateResult } from "lit";
import type { EnergyItems } from "../core/discovery/energy-items";
import { fieldTileFor, type FieldTile } from "../core/discovery/field-topics";
import { EveryMinute } from "../core/every-minute";
import { languageOf, t } from "../core/i18n";
import { formatNumber } from "../core/topics/activity-text";
import { daySums, onDaySums, type SumsState } from "../core/topics/day-sums";
import {
  consumerLines,
  electricityLines,
  energyNow,
  energyWeek,
  prefsWatched,
  weekIds,
  type Past,
} from "../core/topics/energy";
import { energyPrefs, onEnergyPrefs, type PrefsState } from "../core/topics/energy-prefs";
import type { FieldLine } from "../core/topics/field-pages";
import { watchedOfField } from "../core/topics/field-summary";
import type { HomeAssistant } from "../core/types";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { fieldList, fieldListStyles, MAX_LINES } from "./field-list";
import { columnStyles, figuresOf, figureStyles, mainFigure } from "./field-styles";
import { headingStyles, listHeading } from "./heading-card";
import { LaterAnswers } from "./later-answers";
import { lineListStyles, SteadyLines } from "./line-list";
import { weekBars, weekBarStyles } from "./week-bars";

/** The page of energy: what flows now, what it costs, the last seven days and what uses most. */
export class EnergyPageCard extends FullHouseCard<FullHouseCardConfig> {
  static override styles = [
    cardStyles,
    headingStyles,
    lineListStyles,
    fieldListStyles,
    columnStyles,
    figureStyles,
    weekBarStyles,
    css`
      /* Our own words are never cut, and a price changes only by the hour. */
      .wraps .label {
        white-space: normal;
        overflow-wrap: break-word;
      }
      .reserved {
        visibility: hidden;
      }
    `,
  ];

  private readonly answers = new LaterAnswers(this, [onEnergyPrefs, onDaySums]);
  private busiest = new SteadyLines<FieldLine>();
  private others = new SteadyLines<FieldLine>();
  private readonly opened = new Set<string>();

  constructor() {
    super();
    // At midnight, today is another day without a new state.
    new EveryMinute(this);
  }

  /** Home Assistant keeps a page that was shown; when it is opened again, its lines are sorted anew. */
  override connectedCallback(): void {
    super.connectedCallback();
    this.busiest = new SteadyLines();
    this.others = new SteadyLines();
    this.opened.clear();
  }

  override getGridOptions(): Record<string, unknown> {
    return { columns: "full", rows: "auto" };
  }

  private tile(hass: HomeAssistant): FieldTile | undefined {
    return this.isLookKnown ? fieldTileFor(this.discovery(hass), "energy") : undefined;
  }

  private prefs(hass: HomeAssistant): PrefsState {
    return this.answers.of(() => energyPrefs(hass));
  }

  /** The preferences decide which sums are needed, so these wait for them. */
  private sums(hass: HomeAssistant, items: EnergyItems, prefs: PrefsState, now: Date): SumsState {
    if (prefs.is === "loading") return prefs;
    return this.answers.of(() => daySums(hass, weekIds(items, prefs), now));
  }

  protected override watched(hass: HomeAssistant): string[] {
    const tile = this.tile(hass);
    return tile ? [...watchedOfField(tile).page, ...prefsWatched(this.prefs(hass))] : [];
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass } = this;
    if (!hass || !this.isLookKnown) return nothing;
    const items = this.tile(hass)?.energy;
    if (!items) return html`<div class="surface empty">${t(hass, "found_none")}</div>`;
    const now = new Date();
    const prefs = this.prefs(hass);
    const sums = this.sums(hass, items, prefs, now);
    const columns = [
      [this.now(hass, items, prefs, { sums, now }), this.electricity(hass, items)],
      [this.week(hass, items, prefs, { sums, now })],
      [this.consumers(hass, items)],
    ]
      .map((parts) => parts.filter((part) => part !== undefined))
      .filter((parts) => parts.length > 0);
    // That there is nothing is only said once everything was read.
    if (columns.length === 0 && sums.is === "loading") return nothing;
    return html`<div class="page" lang=${languageOf(hass)}>
      ${
        columns.length === 0
          ? html`<div class="surface empty">${t(hass, "no_values_now")}</div>`
          : html`<div class="columns">
              ${columns.map((parts) => html`<div class="column">${parts}</div>`)}
            </div>`
      }
    </div>`;
  }

  private now(
    hass: HomeAssistant,
    items: EnergyItems,
    prefs: PrefsState,
    past: Past,
  ): TemplateResult | undefined {
    const flow = energyNow(hass, items, prefs, past);
    if (!flow) return undefined;
    const { main, others } = flow;
    return html`${listHeading(t(hass, "now"))}
      <div class="surface">
        <div class="part">${mainFigure(main.value, main.label)}</div>
        ${
          others.length > 0
            ? figuresOf(others, true)
            : prefs.is === "loading"
              ? // They can bring figures, which must not push down what stands below.
                html`<div class="reserved" aria-hidden="true">
                  ${figuresOf([{ value: "–", label: "–" }], true)}
                </div>`
              : nothing
        }
      </div>`;
  }

  private electricity(hass: HomeAssistant, items: EnergyItems): TemplateResult | undefined {
    const lines = electricityLines(hass, items);
    if (lines.length === 0) return undefined;
    return html`${listHeading(t(hass, "title_electricity"))}
      <div class="wraps">${fieldList(lines, [], this.actions)}</div>`;
  }

  private week(
    hass: HomeAssistant,
    items: EnergyItems,
    prefs: PrefsState,
    { sums, now }: Past,
  ): TemplateResult | undefined {
    const week = energyWeek(hass, items, prefs, sums, now);
    if (!week) return undefined;
    const { days, caption, figures, isMeasured } = week;
    return html`${listHeading(t(hass, isMeasured ? "title_week_measured" : "title_week"))}
      <div class="surface">
        <div class="part">
          <span class="label">${caption}</span>
          ${weekBars(hass, days, now, (value) => formatNumber(hass, value, 1))}
        </div>
        ${figures.length > 0 ? figuresOf(figures, true) : nothing}
      </div>`;
  }

  /** Each keeps its place while the page is open, because power changes all the time. */
  private consumers(hass: HomeAssistant, items: EnergyItems): TemplateResult | undefined {
    const { top, all } = consumerLines(hass, items, this.dashboard);
    if (all.length === 0) return undefined;
    const current = new Map(all.map((line) => [line.entity, line]));
    const shown = this.busiest
      .update(top, ({ entity }) => current.get(entity))
      .slice(0, MAX_LINES - 1);
    const hidden = this.others.update(
      all.filter((line) => !shown.includes(line)),
      () => undefined,
    );
    const opener = {
      id: "consumers",
      name: t(hass, "all_devices", { count: all.length }),
      icon: "mdi:dots-horizontal",
      lines: hidden,
    };
    return html`${listHeading(t(hass, "title_uses_most"))}
    ${fieldList(shown, [opener], this.actions)}`;
  }

  private readonly actions: Parameters<typeof fieldList>[2] = {
    opened: this.opened,
    toggle: (id) => {
      if (!this.opened.delete(id)) this.opened.add(id);
      this.requestUpdate();
    },
    open: (target) => this.popup(target),
  };
}
