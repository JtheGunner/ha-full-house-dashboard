import { css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import type { EnergyItems } from "../core/discovery/energy-items";
import { fieldTileFor, type FieldTile } from "../core/discovery/field-topics";
import { EveryMinute } from "../core/every-minute";
import { languageOf, t, type LocaleKey } from "../core/i18n";
import { lastInputAt, watchInput } from "../core/last-input";
import { formatNumber } from "../core/topics/activity-text";
import { daySums, onDaySums, type SumsState } from "../core/topics/day-sums";
import {
  consumerLines,
  electricityLines,
  energyNow,
  energyWeek,
  onlyReading,
  prefsWatched,
  WEEK_CAPTIONS,
  weekIds,
  type Past,
} from "../core/topics/energy";
import { energyPrefs, onEnergyPrefs, type PrefsState } from "../core/topics/energy-prefs";
import type { FieldLine, Figure } from "../core/topics/field-pages";
import { watchedOfField } from "../core/topics/field-summary";
import type { HomeAssistant } from "../core/types";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { fieldList, fieldListStyles, MAX_LINES } from "./field-list";
import { columnStyles, figuresOf, figureStyles, mainFigure } from "./field-styles";
import { headingStyles, listHeading } from "./heading-card";
import { LaterAnswers } from "./later-answers";
import { lineListStyles, SteadyLines } from "./line-list";
import { weekBars, weekBarStyles } from "./week-bars";

/** What the answers of Home Assistant can take away again. */
type Place = "figures" | "week" | "figures of the week";

/** The line that opens all devices. */
const CONSUMERS = "consumers";
/** What can stand in a row, for the space that it needs. */
const FIGURES: LocaleKey[] = ["use", "solar", "from_battery"];
const WEEK_FIGURES: LocaleKey[] = ["today", "solar_today", "cost_today"];
const WEEK_TITLES: LocaleKey[] = ["title_week", "title_week_measured"];
const OF_DEVICES: LocaleKey[] = ["title_week_measured", "week_measured"];
const LOADING = { is: "loading" } as const;
/** From here on, a fraction leaves no space between the values above the bars on a narrow phone. */
const LARGE = 100;
/** So long after the last touch, nobody has a finger over the devices. */
const UNTOUCHED_MS = 5 * 60_000;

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
      .number {
        white-space: nowrap;
      }
      /* One place for what can stand there, as high as the highest. */
      .stack {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
      }
      .stack > * {
        grid-area: 1 / 1;
      }
      .reserved {
        visibility: hidden;
      }
    `,
  ];

  private readonly answers = new LaterAnswers(this, [onEnergyPrefs, onDaySums]);
  private busiest = new SteadyLines<FieldLine>();
  private others = new SteadyLines<FieldLine>();
  /** The devices at the top, as they were drawn last; missing where they are to be found anew. */
  private top: string[] | undefined;
  /** Until the first states after opening, the powers can be those of when the page was left. */
  private isJustOpened = false;
  /** The same after the screen was off, until somebody touches the page. */
  private isJustSeen = false;
  private seenAt = 0;
  private stopWatching: (() => void)[] = [];
  private readonly opened = new Set<string>();
  /** Once it was there, a place stays until the page is left, so that nothing below it moves. */
  private readonly kept = new Set<Place>();

  constructor() {
    super();
    // At midnight, today is another day without a new state.
    new EveryMinute(this, () => this.sortUntouched());
  }

  /** Home Assistant keeps a page that was shown; when it is opened again, its lines are sorted anew. */
  override connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener("visibilitychange", this.onVisibility);
    this.stopWatching = [
      () => document.removeEventListener("visibilitychange", this.onVisibility),
      watchInput(() => (this.isJustSeen = false)),
    ];
    this.seenAt = Date.now();
    this.sortAnew();
    this.isJustOpened = true;
    this.opened.clear();
    this.kept.clear();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopWatching.forEach((stop) => stop());
    this.isJustSeen = false;
  }

  /** Whoever comes back to the page reads it from the start. */
  private readonly onVisibility = (): void => {
    if (document.hidden) return;
    this.seenAt = Date.now();
    this.isJustSeen = true;
    this.top = undefined;
    this.sortAnew();
    this.requestUpdate();
  };

  /** A page that stays open would else name for ever what used most when it was opened. */
  private sortUntouched(): void {
    const isUntouched = Date.now() - Math.max(lastInputAt(), this.seenAt) >= UNTOUCHED_MS;
    if (isUntouched && !this.opened.has(CONSUMERS)) this.sortAnew();
  }

  private sortAnew(): void {
    this.busiest = new SteadyLines();
    this.others = new SteadyLines();
  }

  protected override shouldUpdate(changed: PropertyValues): boolean {
    const isDrawn = super.shouldUpdate(changed);
    if ((this.isJustOpened || this.isJustSeen) && changed.has("hass")) {
      if (isDrawn && this.isJustSeen) this.top = undefined;
      if (isDrawn) this.sortAnew();
      this.isJustOpened = false;
      this.isJustSeen = false;
    }
    return isDrawn;
  }

  override getGridOptions(): Record<string, unknown> {
    return { columns: "full", rows: "auto" };
  }

  private tile(hass: HomeAssistant): FieldTile | undefined {
    return this.isLookKnown ? fieldTileFor(this.discovery(hass), "energy") : undefined;
  }

  private prefs(hass: HomeAssistant): PrefsState {
    return this.answers.of(() => energyPrefs(hass, this.dashboard));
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
    const flow = energyNow(hass, items, prefs, past) ?? onlyReading(hass, items);
    if (!flow) return undefined;
    const { main, others, isMeasured } = flow;
    // Only what devices measured in the last days comes from the sums.
    const isAwaited = prefs.is === "loading" || (isMeasured && past.sums.is === "loading");
    return html`${listHeading(t(hass, "now"))}
      <div class="surface">
        <div class="part">${mainFigure(main.value, main.label)}</div>
        ${this.figures(hass, "figures", others, {
          possible: FIGURES,
          isAwaited,
        })}
      </div>`;
  }

  /** Whether the space of a place is kept: while an answer is awaited, and then until the page is left. */
  private keeps(place: Place, isAwaited: boolean): boolean {
    // Before the page asks, what is known already counts as loading too.
    if (isAwaited && this.answers.isAsking) this.kept.add(place);
    return isAwaited || this.kept.has(place);
  }

  /**
   * The answers can bring figures whose names need two lines, or take some away. Neither must push
   * what stands below, so the space of `possible` figures is kept.
   */
  private figures(
    hass: HomeAssistant,
    place: Place,
    figures: Figure[],
    { possible, isAwaited }: { possible: LocaleKey[]; isAwaited: boolean },
  ): TemplateResult | typeof nothing {
    const isKept = this.keeps(place, isAwaited);
    if (!isKept && figures.length === 0) return nothing;
    return html`<div class="stack">
      ${figures.length > 0 ? figuresOf(figures, true) : nothing}
      ${
        isKept
          ? html`<div class="reserved" aria-hidden="true">
              ${figuresOf(
                possible.map((label) => ({ value: "–", label: t(hass, label) })),
                true,
              )}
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
    const known = energyWeek(hass, items, prefs, sums, now);
    const isKept = this.keeps("week", known !== undefined && sums.is === "loading");
    if (!known && !isKept) return undefined;
    // One that turns out to have no values keeps the look that it had while they were read.
    const week =
      known ??
      energyWeek(hass, items, prefs, LOADING, now) ??
      energyWeek(hass, items, LOADING, LOADING, now);
    if (!week) return undefined;
    const { days, caption, figures, isMeasured } = week;
    // What the preferences bring can have a longer name. A counter of the home is never left for devices.
    const isPossible = (key: LocaleKey): boolean =>
      items.grid.energy === undefined || !OF_DEVICES.includes(key);
    const spaced = (text: string, possible: readonly LocaleKey[]): TemplateResult =>
      html`<span class="stack"
        ><span>${text}</span>${
          isKept
            ? possible
                .filter(isPossible)
                .map(
                  (key) => html`<span class="reserved" aria-hidden="true">${t(hass, key)}</span>`,
                )
            : nothing
        }</span
      >`;
    return html`${listHeading(
        spaced(t(hass, isMeasured ? "title_week_measured" : "title_week"), WEEK_TITLES),
      )}
      <div class="surface">
        <div class="part">
          <span class="label">${spaced(caption, WEEK_CAPTIONS)}</span>
          ${weekBars(hass, days, now, (value) => formatNumber(hass, value, value < LARGE ? 1 : 0))}
        </div>
        ${this.figures(hass, "figures of the week", figures, {
          possible: WEEK_FIGURES,
          isAwaited: prefs.is === "loading" || (sums.is === "loading" && figures.length > 0),
        })}
      </div>`;
  }

  /** Each keeps its place while the page is open, because power changes all the time. */
  private consumers(hass: HomeAssistant, items: EnergyItems): TemplateResult | undefined {
    const { top, all } = consumerLines(hass, items, this.dashboard);
    if (all.length === 0) return undefined;
    const current = new Map(all.map((line) => [line.entity, line]));
    // While the list is open, no device leaves it for a free place at the top.
    const shown =
      this.top && this.opened.has(CONSUMERS)
        ? this.top.flatMap((entity) => current.get(entity) ?? [])
        : this.busiest.update(top, ({ entity }) => current.get(entity)).slice(0, MAX_LINES - 1);
    this.top = shown.map(({ entity }) => entity);
    const hidden = this.others.update(
      all.filter((line) => !shown.includes(line)),
      () => undefined,
    );
    const opener = {
      id: CONSUMERS,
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
