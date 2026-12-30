import { css, html, nothing, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { warningStyle } from "../core/accent";
import { entityIdSet } from "../core/config";
import type { Layout } from "../core/discovery/layout";
import { EveryMinute } from "../core/every-minute";
import { supports, TODO } from "../core/features";
import { languageOf, t, type LocaleKey } from "../core/i18n";
import { friendlyName } from "../core/names";
import { modeOf, styleOf } from "../core/tokens";
import { watchEvents } from "../core/topics/event-store";
import { dayWords, nextDays, timeOfEvent, type CalendarEvent } from "../core/topics/events";
import type { FeedState } from "../core/topics/feed";
import { dueText, readableOnly, setDone, watchTasks, type ListTasks } from "../core/topics/tasks";
import type { HomeAssistant } from "../core/types";
import { saidStyles } from "../popup/controls/ask-controller";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { headingStyles, listHeading } from "./heading-card";
import { lineListStyles } from "./line-list";
import { SteadyTasks, type TaskLine } from "./steady-tasks";
import { Subscription } from "./subscription";

/** What stands in place of the events when there are none. */
const NO_EVENTS: Record<FeedState, LocaleKey> = {
  loading: "loading",
  ready: "nothing_planned",
  failed: "calendar_unreadable",
};

/** A list as it is drawn: a word instead of its lines while these are not known. */
interface ListView {
  list: string;
  message?: LocaleKey;
  lines: TaskLine[];
  more: number;
}

/** The events of the next seven days, and the open tasks of every list. */
export class TodayPageCard extends FullHouseCard<FullHouseCardConfig> {
  static override styles = [
    cardStyles,
    headingStyles,
    lineListStyles,
    saidStyles,
    css`
      .columns {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr));
        align-items: start;
        gap: var(--fh-gap);
      }
      .event {
        grid-template-columns: 76px minmax(0, 1fr);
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
  );
  private readonly tasks = new Subscription(this, watchTasks, (hass) => this.today(hass)?.lists);
  private steady = new Map<string, SteadyTasks>();

  constructor() {
    super();
    // An event begins and ends, and a task gets overdue, without a new state.
    new EveryMinute(this);
  }

  /** Home Assistant keeps a page that was shown; when it is opened again, what is done is gone. */
  override connectedCallback(): void {
    super.connectedCallback();
    this.steady = new Map();
    this.requestUpdate();
  }

  override getGridOptions(): Record<string, unknown> {
    return { columns: "full", rows: "auto" };
  }

  private today(hass: HomeAssistant): Layout["today"] {
    return this.config && this.discovery(hass).layout.today;
  }

  protected override watched(hass: HomeAssistant): string[] {
    const { calendars = [], lists = [] } = this.today(hass) ?? {};
    // The calendars tell of their events themselves, but not when they are gone and come back.
    return [...calendars, ...lists];
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass } = this;
    const today = hass && this.today(hass);
    if (!today) return nothing;
    const now = new Date();
    const lists = readableOnly(hass, this.tasks.known ?? []).map((known) =>
      this.listView(hass, known),
    );
    const failed = lists.flatMap(({ lines }) => lines.filter(({ hasFailed }) => hasFailed));
    return html`<div
        class="columns"
        style=${warningStyle(styleOf(this.dashboard), modeOf(hass), this.dashboard.backgrounds)}
      >
        ${
          today.calendars.length > 0
            ? html`<div class="page">${this.days(hass, now)}</div>`
            : nothing
        }
        ${
          lists.length > 0
            ? html`<div class="page">
                ${repeat(
                  lists,
                  ({ list }) => list,
                  (view) => this.list(hass, view, now),
                )}
              </div>`
            : nothing
        }
      </div>
      <span class="said" role="status">
        ${failed.map(({ title }) => `${title}: ${t(hass, "save_failed")}`).join(", ")}
      </span>`;
  }

  private days(hass: HomeAssistant, now: Date): TemplateResult | TemplateResult[] {
    const { state, events } = this.events.known ?? { state: "loading", events: [] };
    const days = nextDays(hass, events, now, entityIdSet(this.dashboard.topics?.show));
    if (days.length === 0) {
      return html`${listHeading(t(hass, "next_days"))} ${this.empty(hass, NO_EVENTS[state])}`;
    }
    return days.map(
      ({ day, events, more }) =>
        html`${listHeading(dayWords(hass, day, now))}
          <ul class="surface" role="list" lang=${languageOf(hass)}>
            ${events.map((event) => this.event(hass, event, now))}
            ${this.more(hass, "more_events", more)}
          </ul>`,
    );
  }

  private event(hass: HomeAssistant, event: CalendarEvent, now: Date): TemplateResult {
    return html`<li>
      <div class="line event">
        <span class="when">${timeOfEvent(hass, event, now)}</span>
        <span>
          <span class="name">${event.title}</span>
          <span class="label">${friendlyName(hass.states[event.calendar], event.calendar)}</span>
        </span>
      </div>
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
            ${this.more(hass, "more_tasks", more)}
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

  private more(
    hass: HomeAssistant,
    text: LocaleKey,
    count: number,
  ): TemplateResult | typeof nothing {
    if (count === 0) return nothing;
    return html`<li class="more">${t(hass, text, { count })}</li>`;
  }

  private empty(hass: HomeAssistant, message: LocaleKey): TemplateResult {
    return html`<div class="surface empty">${t(hass, message)}</div>`;
  }
}
