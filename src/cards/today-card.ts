import { css, html, nothing, type TemplateResult } from "lit";
import { entityIdSet } from "../core/config";
import type { Layout } from "../core/discovery/layout";
import { EveryMinute } from "../core/every-minute";
import { languageOf, t, type LocaleKey } from "../core/i18n";
import { friendlyName } from "../core/names";
import { TOPIC_PATHS } from "../core/navigate";
import { nameOfTopic } from "../core/page-names";
import { watchEvents } from "../core/topics/event-store";
import { dueCollections, watchedDates } from "../core/topics/dates";
import { eventWords, nextThree, type CalendarEvent } from "../core/topics/events";
import {
  dueWords,
  openCount,
  openTasks,
  readableOnly,
  watchTasks,
  type Task,
} from "../core/topics/tasks";
import type { HomeAssistant } from "../core/types";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { headingStyles } from "./heading-card";
import { Subscription } from "./subscription";

/** As many are always there, so that the card has the same height whatever it says. */
const ROWS = 3;

interface Row {
  when?: string;
  title?: string;
  detail?: string;
}

type Today = NonNullable<Layout["today"]>;

/** The next events, or open tasks where there is no calendar; a tap for the page. */
export class TodayCard extends FullHouseCard<FullHouseCardConfig> {
  static override styles = [
    cardStyles,
    headingStyles,
    css`
      .head {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: var(--fh-gap);
      }
      .count {
        margin-inline-end: 4px;
        font-size: 14px;
        white-space: nowrap;
        color: var(--fh-text-soft);
      }
      .surface {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        container-type: inline-size;
      }
      ul {
        display: grid;
        margin: 0;
        padding: 6px 16px;
        list-style: none;
      }
      li {
        --line: 1.35;
        display: grid;
        grid-template: "when name" "when label" / 96px minmax(0, 1fr);
        column-gap: 12px;
        padding: 10px 0;
        border-top: 1px solid var(--fh-line);
      }
      li:first-child,
      li[aria-hidden] {
        border-color: transparent;
      }
      /* One line each and always there, so that every row has the same height. */
      li > :is(.when, .name, .label) {
        line-height: var(--line);
        min-height: calc(var(--line) * 1em);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .when {
        /* As high as the larger name beside it, so that both stand on one line. */
        --line: 1.5;
        grid-area: when;
        font-size: 14px;
        font-weight: 600;
        color: var(--fh-text-soft);
      }
      /* Beside both lines there is space for two, such as for "Toute la journée". */
      @container (max-width: 479.98px) {
        li > .when {
          --line: 1.4;
          padding-top: 0.7px; /* so that the first one stays on the line of the name */
          white-space: normal;
          max-height: calc(var(--line) * 2em);
        }
      }
      .name {
        grid-area: name;
      }
      .label {
        grid-area: label;
      }
      li.message {
        grid-template-columns: 0 minmax(0, 1fr);
        column-gap: 0;
      }
      .message .name {
        font-weight: 400;
        color: var(--fh-text-soft);
      }
      @container (min-width: 480px) {
        ul {
          grid-template-columns: repeat(3, minmax(0, 1fr));
          padding: 16px 0;
        }
        li,
        li.message {
          grid-template: "when" "name" "label" / minmax(0, 1fr);
          padding: 0 16px;
          border-top: 0;
          border-inline-start: 1px solid var(--fh-line);
        }
      }
    `,
  ];

  private readonly events = new Subscription(
    this,
    watchEvents,
    (hass) => this.today(hass)?.calendars,
  );
  /** Their items are needed only where there is no event to show. */
  private readonly tasks = new Subscription(this, watchTasks, (hass) => {
    const today = this.today(hass);
    return today && (today.calendars.length > 0 ? [] : today.lists);
  });

  constructor() {
    super();
    // An event comes closer and ends without a new state.
    new EveryMinute(this);
  }

  override getGridOptions(): Record<string, unknown> {
    return { columns: "full", rows: "auto" };
  }

  /** What the user wants to see, also when it would not count. */
  private chosen(): ReadonlySet<string> {
    return entityIdSet(this.dashboard.topics?.show);
  }

  private today(hass: HomeAssistant): Today | undefined {
    return this.config && this.discovery(hass).layout.today;
  }

  protected override watched(hass: HomeAssistant): string[] {
    const { calendars = [], lists = [], collections } = this.today(hass) ?? {};
    // The calendars tell of their events themselves, but not when they are gone and come back.
    return [...calendars, ...lists, ...watchedDates(collections)];
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass } = this;
    const today = hass && this.today(hass);
    if (!today) return nothing;
    const count = openCount(hass, today.lists);
    const now = new Date();
    const rows = this.rows(hass, today, now);
    const isMessage = typeof rows === "string";
    const shown: Row[] = isMessage ? [{ title: t(hass, rows) }] : rows;
    const title = nameOfTopic(hass, this.dashboard, "today");
    return html`<div class="head">
        <h2>${title}</h2>
        ${
          count > 0 ? html`<span class="count">${t(hass, "open_tasks", { count })}</span>` : nothing
        }
      </div>
      <div class="surface">
        ${this.pageButton(TOPIC_PATHS.today, nothing, title)}
        <ul role="list" lang=${languageOf(hass)}>
          ${Array.from({ length: ROWS }, (_, index) => {
            const { when, title, detail } = shown[index] ?? {};
            return html`<li
              class=${isMessage ? "message" : ""}
              aria-hidden=${shown[index] ? nothing : "true"}
            >
              <span class="when">${when}</span>
              <span class="name">${title}</span>
              <span class="label">${detail}</span>
            </li>`;
          })}
        </ul>
      </div>`;
  }

  private rows(hass: HomeAssistant, today: Today, now: Date): Row[] | LocaleKey {
    const { calendars, lists, collections } = today;
    const due = dueCollections(hass, collections, now);
    if (calendars.length > 0) return this.eventRows(hass, now, due);
    if (due.length > 0) return this.rowsOf(hass, due, now);
    return lists.length > 0 ? this.taskRows(hass, now) : "nothing_planned";
  }

  private rowsOf(hass: HomeAssistant, events: CalendarEvent[], now: Date): Row[] {
    return nextThree(hass, events, now, this.chosen()).map((event) => ({
      title: event.title,
      ...eventWords(hass, event, now),
    }));
  }

  private eventRows(hass: HomeAssistant, now: Date, due: CalendarEvent[]): Row[] | LocaleKey {
    const { state, events } = this.events.known ?? { state: "loading", events: [] };
    const next = this.rowsOf(hass, [...events, ...due], now);
    if (next.length > 0) return next;
    if (state === "loading") return "loading";
    return state === "failed" ? "calendar_unreadable" : "nothing_planned";
  }

  private taskRows(hass: HomeAssistant, now: Date): Row[] | LocaleKey {
    const lists = readableOnly(hass, this.tasks.known ?? []);
    const open = openTasks(
      hass,
      lists.flatMap(({ tasks }) => tasks),
    ).slice(0, ROWS);
    if (open.length > 0) return open.map((task) => taskRow(hass, task, now));
    if (lists.some(({ state }) => state === "loading")) return "loading";
    // Nobody knows whether something is open in a list that cannot be read.
    return lists.some(({ state }) => state === "failed") ? "tasks_unreadable" : "no_open_tasks";
  }
}

function taskRow(hass: HomeAssistant, task: Task, now: Date): Row {
  const due = dueWords(hass, task, now);
  const list = friendlyName(hass.states[task.list], task.list);
  return {
    when: due?.isOverdue ? t(hass, "overdue") : (due?.day ?? t(hass, "no_date")),
    title: task.title,
    detail: due?.time ? `${due.time} · ${list}` : list,
  };
}
