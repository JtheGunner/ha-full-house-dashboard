import { css, html, nothing, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { calendarColor, warningStyle } from "../core/accent";
import { entityIdSet } from "../core/config";
import type { Layout } from "../core/discovery/layout";
import { EveryMinute } from "../core/every-minute";
import { supports, TODO } from "../core/features";
import { languageOf, t, type LocaleKey } from "../core/i18n";
import { friendlyName } from "../core/names";
import { modeOf, styleOf } from "../core/tokens";
import {
  agendaOf,
  agendaWith,
  daysOf,
  eventsByDay,
  firstWeekday,
  isIn,
  isRunning,
  isSameMonth,
  monthAfter,
  monthOf,
  timeOnDay,
  wordsOfDay,
  wordsOfMonth,
  wordsOfSpan,
} from "../core/topics/calendar-days";
import { collectionsOf, departuresOf, watchedDates, type Departure } from "../core/topics/dates";
import { watchEvents, type CalendarEvents } from "../core/topics/event-store";
import {
  dayOf,
  dayOfEvent,
  daysAfter,
  dayWords,
  PAGE_DAYS,
  type CalendarEvent,
} from "../core/topics/events";
import type { Span } from "../core/topics/feed";
import { dueText, readableOnly, setDone, watchTasks, type ListTasks } from "../core/topics/tasks";
import type { HomeAssistant } from "../core/types";
import { saidStyles } from "../popup/controls/ask-controller";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { headingStyles, listHeading } from "./heading-card";
import { lineListStyles } from "./line-list";
import { SteadyTasks, type TaskLine } from "./steady-tasks";
import { Subscription } from "./subscription";

/** Where in the calendar the page is. */
interface Place {
  view: "agenda" | "month";
  /**
   * The day that the page stays at: the first of the agenda, or the one whose events are below the
   * month. Without it the page shows today, also when that is another day after midnight.
   */
  day?: string;
  /** The first day of the month, which need not have the day: a grid shows others around it. */
  month?: string;
  /** The day was still to come when it was chosen: once it is there, the page goes on with today. */
  isAhead?: boolean;
}

const START: Place = { view: "agenda" };
const VIEWS = [
  ["agenda", "view_agenda"],
  ["month", "view_month"],
] as const;

/** What is shown of the calendar at a place. */
interface Shown {
  view: Place["view"];
  today: string;
  span: Span;
  asked: Span | undefined;
  /** The month of the grid and the day whose events are below it. */
  month?: { first: string; day: string };
  title: string;
}

/** The agenda from a day on. */
const agendaAt = (day: string, today: string): Place =>
  day === today ? { view: "agenda" } : { view: "agenda", day, isAhead: day > today };

/** A month, with the events of a day below it. */
const monthAt = (day: string, month: string, today: string): Place =>
  day === today && isSameMonth(month, today)
    ? { view: "month" }
    : { view: "month", day, month, isAhead: day > today };

/** The place on a day: with today again when the day that it waited for has come or is over. */
const onDay = (place: Place, today: string): Place =>
  place.isAhead && place.day! <= today ? { view: place.view } : place;

/**
 * What is on the screen, with the day of the press: it may have been drawn before midnight, and the
 * arrows go on from what one sees.
 */
const atPress = (hass: HomeAssistant, shown: Shown): Shown => ({
  ...shown,
  today: dayOf(hass, new Date()),
});

/** So many pages after the one that is shown; a month begins with today, else with its first day. */
function inPages({ today, span, month }: Shown, step: number): Place {
  if (!month) return agendaAt(daysAfter(span.first, step * PAGE_DAYS), today);
  const next = monthAfter(month.first, step);
  return monthAt(isSameMonth(next, today) ? today : next, next, today);
}

/** A list as it is drawn: a word instead of its lines while these are not known. */
interface ListView {
  list: string;
  message?: LocaleKey;
  lines: TaskLine[];
  more: number;
}

/**
 * Without a key, the button of an event would become that of another one when a calendar answers,
 * and a press that began on it would open the other one.
 */
const keyOf = ({ calendar, start, end, title }: CalendarEvent): string =>
  JSON.stringify([calendar, start, end, title]);

/** The calendar, as a list of seven days or as a month, and the open tasks of every list. */
export class TodayPageCard extends FullHouseCard<FullHouseCardConfig> {
  static override styles = [
    cardStyles,
    headingStyles,
    lineListStyles,
    saidStyles,
    css`
      .frame {
        container-type: inline-size;
      }
      .columns {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr));
        align-items: start;
        gap: var(--fh-gap);
      }
      .columns:has(> .calendar) {
        grid-template-columns: minmax(0, 760px);
      }
      @container (min-width: 720px) {
        .columns:has(> .calendar + .page) {
          grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
          column-gap: 28px;
        }
      }
      .bar,
      .period,
      .views,
      .filter {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .bar,
      .filter {
        flex-wrap: wrap;
      }
      /* Whether there is one row or two depends on the space only, never on the title. */
      .period {
        flex: 1 1 280px;
        min-width: 0;
      }
      /* Two lines are not higher than the arrows. */
      .period h2 {
        margin: 0 4px;
        line-height: 1.2;
      }
      .bar button,
      .filter button {
        min-height: 44px;
        font-size: 14px;
        font-weight: 600;
        --mdc-icon-size: 20px;
      }
      .round {
        flex: none;
        display: grid;
        place-items: center;
        width: 44px;
        border-radius: 50%;
        background: var(--fh-surface);
        box-shadow: var(--fh-shadow);
      }
      .now {
        padding: 0 16px;
        border-radius: 99px;
        background: var(--fh-surface);
        box-shadow: var(--fh-shadow);
      }
      .now[aria-disabled="true"] {
        opacity: 0.4;
        cursor: default;
      }
      .segments {
        display: flex;
        border-radius: 99px;
        background: var(--fh-control);
      }
      .segments button {
        padding: 0 16px;
        border-radius: 99px;
        color: var(--fh-text-soft);
      }
      .segments button[aria-pressed="true"] {
        color: var(--fh-text);
        background: var(--fh-surface-solid);
        box-shadow: var(--fh-shadow-solid);
      }
      /* A control made of glass is legible on a card, but not on every own background. */
      :host([look="sky"]) .segments {
        background: linear-gradient(var(--fh-control), var(--fh-control)) var(--fh-surface);
      }
      :host([look="sky"]) .segments button {
        color: var(--fh-text);
      }
      .filter button {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        max-width: 100%;
        padding: 0 14px;
        border-radius: 99px;
        background: var(--fh-surface);
        box-shadow: var(--fh-shadow);
      }
      .filter button > span:not(.stroke) {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .filter .stroke {
        height: 18px;
      }
      .filter ha-icon {
        flex: none;
        color: var(--fh-text-soft);
      }
      .filter button[aria-pressed="false"] {
        color: var(--fh-text-soft);
        background: none;
        box-shadow: var(--fh-shadow-rest);
      }
      .filter button[aria-pressed="false"] .stroke {
        opacity: 0.4;
      }
      .stroke {
        flex: none;
        width: 4px;
        border-radius: 2px;
      }
      .grid {
        padding: 4px 6px 6px;
      }
      .note {
        margin: 0 4px;
        font-size: 14px;
        line-height: 1.35;
        color: var(--fh-text-soft);
        overflow-wrap: anywhere;
      }
      .event {
        grid-template-columns: 84px minmax(0, 1fr);
      }
      .event:has(.stroke) {
        grid-template-columns: 84px 4px minmax(0, 1fr);
      }
      .event .stroke {
        height: 36px;
      }
      /* Up to two lines, for which a line of the list always has space. */
      .event .when {
        max-height: 2.7em;
        overflow: hidden;
        text-overflow: ellipsis;
        line-height: 1.35;
        font-size: 14px;
        font-weight: 600;
        color: var(--fh-text-soft);
      }
      .fixed {
        grid-template-columns: minmax(0, 1fr);
      }
      .done .name {
        text-decoration: line-through;
        color: var(--fh-text-soft);
      }
      .more {
        padding: 12px 16px;
        font-size: 14px;
        line-height: 1.35;
        color: var(--fh-text-soft);
      }
    `,
  ];

  private readonly events = new Subscription(
    this,
    watchEvents,
    (hass) => this.today(hass)?.calendars,
    (hass) => this.shown(hass, new Date()).asked,
  );
  private readonly tasks = new Subscription(this, watchTasks, (hass) => this.today(hass)?.lists);
  private steady = new Map<string, SteadyTasks>();
  private place = START;
  /** The calendars that are switched off on this page. */
  private switchedOff: ReadonlySet<string> = new Set();

  constructor() {
    super();
    // An event begins and ends, and a task gets overdue, without a new state.
    new EveryMinute(this);
  }

  /** Home Assistant keeps a page that was shown; when it is opened again, it begins anew. */
  override connectedCallback(): void {
    this.steady = new Map();
    this.place = START;
    this.switchedOff = new Set();
    super.connectedCallback();
    this.requestUpdate();
  }

  override getGridOptions(): Record<string, unknown> {
    return { columns: "full", rows: "auto" };
  }

  private today(hass: HomeAssistant): Layout["today"] {
    return this.config && this.discovery(hass).layout.today;
  }

  protected override watched(hass: HomeAssistant): string[] {
    const { calendars = [], lists = [], collections, departures } = this.today(hass) ?? {};
    // The calendars tell of their events themselves, but not when they are gone and come back.
    return [...calendars, ...lists, ...watchedDates(collections), ...watchedDates(departures)];
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass } = this;
    const today = hass && this.today(hass);
    if (!today) return nothing;
    const now = new Date();
    const lists = readableOnly(hass, this.tasks.known ?? []).map((known) =>
      this.listView(hass, known),
    );
    const dates = [this.collections(hass, today, now), this.departures(hass, today, now)];
    const hasDates = dates.some((list) => list !== nothing);
    const failed = lists.flatMap(({ lines }) => lines.filter(({ hasFailed }) => hasFailed));
    return html`<div class="frame">
        <div
          class="columns"
          style=${warningStyle(styleOf(this.dashboard), modeOf(hass), this.dashboard.backgrounds)}
        >
          ${today.calendars.length > 0 ? this.calendar(hass, today.calendars, now) : nothing}
          ${
            lists.length > 0 || hasDates
              ? html`<div class="page">
                  ${dates[0]}
                  ${repeat(
                    lists,
                    ({ list }) => list,
                    (view) => this.list(hass, view, now),
                  )}
                  ${dates[1]}
                </div>`
              : nothing
          }
        </div>
      </div>
      <span class="said" role="status">
        ${failed.map(({ title }) => `${title}: ${t(hass, "save_failed")}`).join(", ")}
      </span>`;
  }

  /** The next date of each kind of waste, without those that a calendar says as well. */
  private collections(
    hass: HomeAssistant,
    { collections }: NonNullable<Layout["today"]>,
    now: Date,
  ): TemplateResult | typeof nothing {
    const events = this.events.known?.events ?? [];
    const isInCalendar = ({ title, start }: CalendarEvent): boolean =>
      events.some((event) => event.title === title && dayOfEvent(hass, event, now) === start);
    const lines = collectionsOf(hass, collections, now)
      .filter((collection) => !isInCalendar(collection))
      .map(({ calendar, title, start }) => ({
        entity: calendar,
        when: dayWords(hass, start, now),
        name: title,
        detail: "",
      }));
    return this.dates(hass, "waste_collection", lines);
  }

  private departures(
    hass: HomeAssistant,
    { departures }: NonNullable<Layout["today"]>,
    now: Date,
  ): TemplateResult | typeof nothing {
    return this.dates(hass, "departures", departuresOf(hass, departures, now));
  }

  private dates(
    hass: HomeAssistant,
    heading: LocaleKey,
    lines: Departure[],
  ): TemplateResult | typeof nothing {
    if (lines.length === 0) return nothing;
    return html`${listHeading(t(hass, heading))}
      <ul class="surface dates" role="list" lang=${languageOf(hass)}>
        ${lines.map(
          ({ entity, when, name, detail }) =>
            html`<li>
              <button
                class="line event"
                @click=${() => this.popup({ entityId: entity, isReadOnly: true })}
              >
                <span class="when">${when}</span>
                <span>
                  <span class="name">${name}</span>
                  ${detail ? html`<span class="label">${detail}</span>` : nothing}
                </span>
              </button>
            </li>`,
        )}
      </ul>`;
  }

  private go(place: Place): void {
    this.place = place;
    this.requestUpdate();
  }

  private shown(hass: HomeAssistant, now: Date): Shown {
    const today = dayOf(hass, now);
    this.place = onDay(this.place, today);
    const { view, day = today, month = day } = this.place;
    if (view === "agenda") {
      const { shown, asked } = agendaOf(day, today);
      return { view, today, span: shown, asked, title: wordsOfSpan(hass, shown, today) };
    }
    const { shown, asked, month: first } = monthOf(month, firstWeekday(hass));
    const usual = isSameMonth(first, today) ? today : first;
    const chosen = isIn(shown, day) ? day : usual;
    const title = wordsOfMonth(hass, first);
    return { view, today, span: shown, asked, month: { first, day: chosen }, title };
  }

  private calendar(hass: HomeAssistant, calendars: string[], now: Date): TemplateResult {
    const shown = this.shown(hass, now);
    const { view, today, span, month } = shown;
    const { events, states } = this.events.known ?? { events: [], states: {} };
    const byDay = eventsByDay(hass, events, span, {
      hidden: this.switchedOff,
      chosen: entityIdSet(this.dashboard.topics?.show),
      now: view === "agenda" ? now : undefined,
    });
    const colors = this.colors(hass, calendars);
    const days = month ? [month.day] : [...byDay.keys()];
    const dayList = (day: string): TemplateResult => {
      const ofDay = byDay.get(day);
      const heading = listHeading(month ? wordsOfDay(hass, day) : dayWords(hass, day, now), true);
      return html`${heading}
      ${
        ofDay
          ? html`<ul class="surface" role="list" lang=${languageOf(hass)}>
              ${repeat(ofDay, keyOf, (event) => this.event(hass, event, day, now, colors))}
            </ul>`
          : nothing
      }`;
    };
    const isEmpty = !days.some((day) => byDay.has(day));
    return html`<div class="page calendar">
      ${this.bar(hass, shown)}
      ${calendars.length > 1 ? this.filter(hass, calendars, colors) : nothing}
      ${
        month
          ? html`<div class="surface grid">
              <fh-month-grid
                .hass=${hass}
                .days=${daysOf(span)}
                .month=${month.first}
                .today=${today}
                .chosen=${month.day}
                .counts=${new Map([...byDay].map(([day, { length }]) => [day, length]))}
                @fh-choose=${({ detail }: CustomEvent<string>) =>
                  this.go(monthAt(detail, month.first, dayOf(hass, new Date())))}
              ></fh-month-grid>
            </div>`
          : nothing
      }
      ${repeat(days, (day) => day, dayList)} ${this.state(hass, calendars, states, isEmpty)}
    </div>`;
  }

  /** What stands in place of events, and which calendars are missing among them. */
  private state(
    hass: HomeAssistant,
    calendars: string[],
    states: CalendarEvents["states"],
    isEmpty: boolean,
  ): (TemplateResult | typeof nothing)[] {
    const on = calendars.filter((calendar) => !this.switchedOff.has(calendar));
    if (on.length === 0) return [this.empty(hass, "no_calendar_selected")];
    const unreadable = on.filter((calendar) => states[calendar] === "failed");
    const isLoading = on.some((calendar) => (states[calendar] ?? "loading") === "loading");
    const message = isLoading ? "loading" : unreadable.length === 0 ? "no_events" : undefined;
    const names = unreadable.map((calendar) => friendlyName(hass.states[calendar], calendar));
    return [
      isEmpty && message ? this.empty(hass, message) : nothing,
      names.length > 0
        ? html`<p class="note">${t(hass, "calendars_unreadable", { names: names.join(", ") })}</p>`
        : nothing,
    ];
  }

  private bar(hass: HomeAssistant, shown: Shown): TemplateResult {
    const { view, today, span, title, month } = shown;
    const isToday = month
      ? month.day === today && isSameMonth(month.first, today)
      : span.first === today;
    const arrow = (label: LocaleKey, icon: string, step: number): TemplateResult =>
      html`<button
        class="round"
        aria-label=${t(hass, label)}
        title=${t(hass, label)}
        @click=${() => this.go(inPages(atPress(hass, shown), step))}
      >
        <ha-icon .icon=${icon}></ha-icon>
      </button>`;
    return html`<div class="bar">
      <div class="period">
        ${arrow("earlier", "mdi:chevron-left", -1)} ${arrow("later", "mdi:chevron-right", 1)}
        <h2 aria-live="polite">${title}</h2>
      </div>
      <div class="views">
        <div class="segments" role="group" aria-label=${t(hass, "view")}>
          ${VIEWS.map(
            ([name, label]) =>
              html`<button
                aria-pressed=${name === view}
                @click=${() => name !== view && this.go(this.inView(name, this.shown(hass, new Date())))}
              >
                ${t(hass, label)}
              </button>`,
          )}
        </div>
        <button class="now" aria-disabled=${isToday} @click=${() => !isToday && this.go({ view })}>
          ${t(hass, "today")}
        </button>
      </div>
    </div>`;
  }

  /** The other view at the same time of the year. */
  private inView(view: Place["view"], { today, span, month }: Shown): Place {
    return view === "agenda"
      ? agendaAt(agendaWith(month?.day ?? today, today), today)
      : monthAt(span.first, monthAfter(span.first, 0), today);
  }

  private filter(
    hass: HomeAssistant,
    calendars: string[],
    colors: Map<string, string>,
  ): TemplateResult {
    return html`<div class="filter" role="group" aria-label=${t(hass, "calendars")}>
      ${repeat(
        calendars,
        (calendar) => calendar,
        (calendar) => {
          const isOn = !this.switchedOff.has(calendar);
          return html`<button aria-pressed=${isOn} @click=${() => this.toggle(calendar)}>
            ${this.stroke(colors.get(calendar))}
            <span>${friendlyName(hass.states[calendar], calendar)}</span>
            <ha-icon .icon=${isOn ? "mdi:eye-outline" : "mdi:eye-off-outline"}></ha-icon>
          </button>`;
        },
      )}
    </div>`;
  }

  private toggle(calendar: string): void {
    const hidden = new Set(this.switchedOff);
    if (!hidden.delete(calendar)) hidden.add(calendar);
    this.switchedOff = hidden;
    this.requestUpdate();
  }

  private colors(hass: HomeAssistant, calendars: string[]): Map<string, string> {
    const [style, mode] = [styleOf(this.dashboard), modeOf(hass)];
    return new Map(
      calendars.flatMap((calendar, index) => {
        const color = calendarColor(index, style, mode, this.dashboard.backgrounds);
        return color ? [[calendar, color] as const] : [];
      }),
    );
  }

  private stroke(color: string | undefined): TemplateResult | typeof nothing {
    return color ? html`<span class="stroke" style="background: ${color}"></span>` : nothing;
  }

  private event(
    hass: HomeAssistant,
    event: CalendarEvent,
    day: string,
    now: Date,
    colors: Map<string, string>,
  ): TemplateResult {
    const calendar = friendlyName(hass.states[event.calendar], event.calendar);
    const isNow = day === dayOf(hass, now) && isRunning(event, now);
    return html`<li>
      <button class="line event" @click=${() => this.popup({ event })}>
        <span class="when">${timeOnDay(hass, event, day)}</span>
        ${this.stroke(colors.get(event.calendar))}
        <span>
          <span class="name">${event.title}</span>
          <span class="label">${isNow ? `${t(hass, "now")} · ${calendar}` : calendar}</span>
        </span>
      </button>
    </li>`;
  }

  private listView(hass: HomeAssistant, { list, state, tasks }: ListTasks): ListView {
    if (state !== "ready")
      return {
        list,
        message: state === "loading" ? "loading" : "list_unreadable",
        lines: [],
        more: 0,
      };
    const steady = this.steadyOf(list);
    const { lines, more } = steady.update(hass, tasks);
    return { list, message: lines.length === 0 ? "no_open_tasks" : undefined, lines, more };
  }

  private steadyOf(list: string): SteadyTasks {
    const known = this.steady.get(list);
    if (known) return known;
    const steady = new SteadyTasks(
      (task, isDone) => setDone(this.hass!, task, isDone),
      () => this.requestUpdate(),
    );
    this.steady.set(list, steady);
    return steady;
  }

  private list(hass: HomeAssistant, view: ListView, now: Date): TemplateResult {
    const { list, message, lines, more } = view;
    const entity = hass.states[list];
    const canTick = entity !== undefined && supports(entity, TODO.UPDATE);
    return html`${listHeading(friendlyName(entity, list))}
    ${
      message
        ? this.empty(hass, message)
        : html`<ul class="surface" role="list" lang=${languageOf(hass)}>
            ${repeat(
              lines,
              ({ uid }) => uid,
              (line) => html`<li>${this.task(hass, line, canTick, now)}</li>`,
            )}
            ${this.more(hass, more)}
          </ul>`
    }`;
  }

  private task(hass: HomeAssistant, line: TaskLine, canTick: boolean, now: Date): TemplateResult {
    const { title, isDone, hasFailed } = line;
    const text = html`<span>
      <span class="name">${title}</span>
      <span class="label">${hasFailed ? t(hass, "save_failed") : dueText(hass, line, now)}</span>
    </span>`;
    const look = `${isDone ? "done" : ""} ${hasFailed ? "warning" : ""}`;
    if (!canTick) return html`<div class="line fixed ${look}">${text}</div>`;
    return html`<button
      class="line ${look}"
      role="checkbox"
      aria-checked=${isDone}
      @click=${() => void this.steadyOf(line.list).toggle(line)}
    >
      <span class="icon">
        <ha-icon
          .icon=${isDone ? "mdi:check-circle-outline" : "mdi:checkbox-blank-circle-outline"}
        ></ha-icon>
      </span>
      ${text}
    </button>`;
  }

  private more(hass: HomeAssistant, count: number): TemplateResult | typeof nothing {
    if (count === 0) return nothing;
    return html`<li class="more">${t(hass, "more_tasks", { count })}</li>`;
  }

  private empty(hass: HomeAssistant, message: LocaleKey): TemplateResult {
    return html`<div class="surface empty">${t(hass, message)}</div>`;
  }
}
