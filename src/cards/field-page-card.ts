import { css, html, nothing, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { warningStyle } from "../core/accent";
import { requireOption } from "../core/card-options";
import {
  fieldTileFor,
  type Development,
  type FieldTile,
  type Technology,
} from "../core/discovery/field-topics";
import { NOTE_FIELDS, type Note } from "../core/discovery/notes";
import { integrationName } from "../core/found/rest";
import { EveryMinute } from "../core/every-minute";
import { t, type LocaleKey } from "../core/i18n";
import { loadedNames } from "../core/integration-names";
import { nameOfTopic } from "../core/page-names";
import { modeOf, styleOf } from "../core/tokens";
import {
  FIELD_TOPICS,
  maySeeFieldTopic,
  type FieldLine,
  type Figure,
} from "../core/topics/field-pages";
import { noteLines, noteNeeds } from "../core/topics/notes";
import { watchedOfField } from "../core/topics/field-summary";
import {
  plainLine,
  projectFigures,
  projectLine,
  projectNeeds,
  sortedProjects,
  sourcesOf,
  type Source,
} from "../core/topics/projects";
import {
  connectionFigures,
  connectionLine,
  keeperLines,
  serverLines,
  serviceLines,
  storageLines,
  technologyNeeds,
} from "../core/topics/technology";
import { reportedState } from "../core/state";
import type { HomeAssistant } from "../core/types";
import { cardStyles, FullHouseCard } from "./base-card";
import type { FieldCardConfig } from "./field-card";
import { headingStyles, listHeading } from "./heading-card";
import { lineListStyles, SteadyLines } from "./line-list";

/** A list has no more lines than these, with the one that opens the rest. */
const MAX_LINES = 5;
/** So many where more than two integrations have a list each. */
const MAX_LINES_OF_MANY = 3;

/** A line that opens others. */
interface Opener {
  id: string;
  name: string;
  icon: string;
  lines: FieldLine[];
}

/** A part of an integration, with what stands above it. */
interface Part {
  title: string;
  content: TemplateResult;
}

/** What is known of a line that is no longer among those that need the user. */
function settled(hass: HomeAssistant, line: FieldLine): FieldLine | undefined {
  const isKnown = [line.opens || line.entity]
    .flat()
    .every((id) => reportedState(hass, id) !== undefined);
  const after = line.after?.(hass) ?? (isKnown ? "done" : "silent");
  if (after === "told") return undefined;
  return { ...line, ...SETTLED[after](hass), level: undefined, isWarning: false };
}
/** Silence does not say that something is done, nor does a build that only started again. */
const SETTLED = {
  done: (hass: HomeAssistant) => ({ text: t(hass, "done"), icon: "mdi:check" }),
  silent: (hass: HomeAssistant) => ({
    text: t(hass, "device_not_reachable"),
    icon: "mdi:help-circle-outline",
  }),
  running: (hass: HomeAssistant) => ({
    text: t(hass, "build_running"),
    icon: "mdi:progress-clock",
  }),
};

/** The page of Projects, of Technology, of both or of what is good to know: what needs the user, a few figures, short lists. */
export class FieldPageCard extends FullHouseCard<FieldCardConfig> {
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
      /* Below the name of an integration, in place of a heading. */
      .caption {
        margin: 0 4px;
        font-size: 14px;
        line-height: 1.35;
        color: var(--fh-text-soft);
      }
      * + .caption {
        margin-top: 4px;
      }
      h2 + .caption,
      h3 + .caption {
        margin-top: -4px;
      }
      .figures {
        display: grid;
        grid-auto-flow: column;
        grid-auto-columns: minmax(0, 1fr);
        margin: 0;
        padding: 14px 6px;
      }
      .figures > div {
        display: flex;
        flex-direction: column-reverse;
        justify-content: flex-end;
        padding: 0 10px;
      }
      .figures > div + div {
        border-inline-start: 1px solid var(--fh-line);
      }
      /* Four in one row would leave no space for their names on a phone. */
      .figures.four {
        grid-auto-flow: row;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        row-gap: 14px;
      }
      .figures.four > :nth-child(odd) {
        border-inline-start: 0;
      }
      dd {
        margin: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 24px;
        line-height: 1.2;
        font-weight: var(--fh-weight-title);
        letter-spacing: -0.02em;
      }
      dt {
        font-size: 13px;
        line-height: 1.35;
        color: var(--fh-text-soft);
        overflow-wrap: break-word;
      }
      /* It changes only by the day, and its end is what the heading speaks of. */
      .line .label {
        white-space: normal;
        overflow-wrap: break-word;
      }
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
    `,
  ];

  private needs = {
    technology: new SteadyLines<FieldLine>(),
    development: new SteadyLines<FieldLine>(),
    notes: new SteadyLines<FieldLine>(),
  };
  /** By integration. */
  private readonly recent = new Map<string, SteadyLines<FieldLine>>();
  private readonly opened = new Set<string>();

  constructor() {
    super();
    // "2 hours ago" and "today" change without a new state.
    new EveryMinute(this);
  }

  /** Home Assistant keeps a page that was shown; when it is opened again, its lines are sorted anew. */
  override connectedCallback(): void {
    super.connectedCallback();
    this.needs = {
      technology: new SteadyLines(),
      development: new SteadyLines(),
      notes: new SteadyLines(),
    };
    this.recent.clear();
    this.opened.clear();
    this.requestUpdate();
  }

  override setConfig(config: FieldCardConfig): void {
    requireOption(config, "topic", FIELD_TOPICS);
    super.setConfig(config);
  }

  override getGridOptions(): Record<string, unknown> {
    return { columns: "full", rows: "auto" };
  }

  private tile(hass: HomeAssistant): FieldTile | undefined {
    const { topic } = this.config ?? {};
    return topic && maySeeFieldTopic(hass, this.dashboard, topic)
      ? fieldTileFor(this.discovery(hass), topic)
      : undefined;
  }

  protected override watched(hass: HomeAssistant): string[] {
    const tile = this.tile(hass);
    return tile ? watchedOfField(tile).page : [];
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass, config } = this;
    if (!hass || !config || !this.isLookKnown) return nothing;
    if (!maySeeFieldTopic(hass, this.dashboard, config.topic))
      return html`<p class="note">${t(hass, "admins_only")}</p>`;
    const tile = this.tile(hass);
    if (!tile) return html`<div class="surface empty">${t(hass, "found_none")}</div>`;
    const named = loadedNames(hass, this);
    const { development, technology, notes } = tile;
    const isShared = config.topic === "projects_technology";
    const title = (name: "development" | "technology"): TemplateResult | typeof nothing =>
      isShared ? listHeading(nameOfTopic(hass, this.dashboard, name)) : nothing;
    return html`<div
      class="page"
      style=${warningStyle(styleOf(this.dashboard), modeOf(hass), this.dashboard.backgrounds)}
    >
      ${notes ? this.notes(named, notes) : nothing}
      ${technology ? html`${title("technology")} ${this.technology(named, technology, isShared)}` : nothing}
      ${development ? html`${title("development")} ${this.projects(named, development, isShared)}` : nothing}
    </div>`;
  }

  /** What warns now, then a list for each field. */
  private notes(hass: HomeAssistant, notes: Note[]): TemplateResult {
    const canWarn = notes.some(({ warnings }) => warnings.length > 0);
    return html`<div class="columns">
      ${
        canWarn
          ? html`<div class="column">
              ${this.needsList(hass, "notes", noteNeeds(hass, notes), false)}
            </div>`
          : nothing
      }
      ${NOTE_FIELDS.map((name) => {
        const lines = noteLines(
          hass,
          notes.filter(({ field }) => field === name),
        );
        return lines.length === 0
          ? nothing
          : html`<div class="column">
              ${listHeading(nameOfTopic(hass, this.dashboard, name))}
              ${this.short(hass, `notes ${name}`, lines)}
            </div>`;
      })}
    </div>`;
  }

  private projects(
    hass: HomeAssistant,
    development: Development,
    isShared: boolean,
  ): TemplateResult {
    const sources = sourcesOf(development);
    const needs = this.needsList(hass, "development", projectNeeds(hass, development), isShared);
    const others = this.others(hass, "development", development.others, isShared);
    const [only] = sources;
    if (sources.length > 1)
      return html`<div class="columns">
        <div class="column">${needs}</div>
        ${repeat(
          sources,
          ({ platform }) => platform,
          (source) => this.source(hass, development, source, sources.length, isShared),
        )}
        ${others === nothing ? nothing : html`<div class="column">${others}</div>`}
      </div>`;
    const heading = (text: string): TemplateResult => listHeading(text, isShared);
    const parts = only && this.contentOf(hass, development, only, MAX_LINES);
    return html`<div class="columns">
      <div class="column">${needs}</div>
      ${
        parts?.figures
          ? html`<div class="column">${heading(parts.figures.title)} ${parts.figures.content}</div>`
          : nothing
      }
      <div class="column">
        ${parts?.list ? html`${heading(parts.list.title)} ${parts.list.content}` : nothing}
        ${others}
      </div>
    </div>`;
  }

  /** An integration beside others: its name, then what only it knows. */
  private source(
    hass: HomeAssistant,
    development: Development,
    source: Source,
    count: number,
    isShared: boolean,
  ): TemplateResult | typeof nothing {
    const maxLines = count > 2 ? MAX_LINES_OF_MANY : MAX_LINES;
    const { figures, list } = this.contentOf(hass, development, source, maxLines);
    // One that says nothing at all needs the user, and is named there.
    if (!figures && !list) return nothing;
    return html`<div class="column">
      ${listHeading(integrationName(hass, source.platform), isShared)}
      ${[figures, list].map((part) =>
        part
          ? html`<p class="caption">${part.title}</p>
              ${part.content}`
          : nothing,
      )}
    </div>`;
  }

  /** The figures and the list of one integration, each only where it has something. */
  private contentOf(
    hass: HomeAssistant,
    { origins }: Development,
    source: Source,
    maxLines: number,
  ): { figures?: Part; list?: Part } {
    const { platform } = source;
    const now = new Date();
    const { title, figures } = projectFigures(hass, source);
    const { recent, others } = sortedProjects(hass, { ...source, origins }, now);
    const lines = [...recent, ...others].map((project) => projectLine(hass, project, now));
    const all = new Map(lines.map((line) => [line.entity, line]));
    const steady = this.recent.get(platform) ?? new SteadyLines<FieldLine>();
    this.recent.set(platform, steady);
    // What was worked on a moment ago must not push the others around while the page is open.
    const first = steady
      .update(lines.slice(0, recent.length), (line) => all.get(line.entity) ?? line)
      .filter(({ entity }) => all.has(entity));
    const known = new Set(first.map(({ entity }) => entity));
    const rest = lines.filter(({ entity }) => !known.has(entity));
    const listed = first.length > 0 ? first : rest;
    const shown = listed.slice(0, lines.length > maxLines ? maxLines - 1 : maxLines);
    const hidden = [...first, ...rest].filter((line) => !shown.includes(line));
    const opener = {
      id: `projects ${platform}`,
      name: t(hass, "more_projects", { count: hidden.length }),
      icon: "mdi:dots-horizontal",
      lines: hidden,
    };
    return {
      ...(figures.length > 0 && {
        figures: { title: t(hass, title), content: this.figures(figures) },
      }),
      ...(lines.length > 0 && {
        list: {
          title:
            first.length > 0
              ? t(hass, "title_recently_active")
              : nameOfTopic(hass, this.dashboard, "development"),
          content: this.list(hass, shown, [opener]),
        },
      }),
    };
  }

  private technology(
    hass: HomeAssistant,
    technology: Technology,
    isShared: boolean,
  ): TemplateResult {
    const heading = (key: LocaleKey): TemplateResult => listHeading(t(hass, key), isShared);
    const servers = serverLines(hass, technology);
    const { count, lines: services } = serviceLines(hass, technology);
    const storages = storageLines(hass, technology);
    const { lines } = technology;
    const keepers = keeperLines(hass, technology);
    const running: Opener = {
      id: "services",
      name: t(hass, "services_running", { count }),
      icon: "mdi:cube-outline",
      lines: services,
    };
    return html`<div class="columns">
      <div class="column">
        ${this.needsList(hass, "technology", technologyNeeds(hass, technology), isShared)}
      </div>
      ${
        servers.length + services.length + storages.length > 0
          ? html`<div class="column">
              ${
                servers.length + services.length > 0
                  ? html`${heading("title_servers")}
                    ${this.short(hass, "servers", servers, [running])}`
                  : nothing
              }
              ${
                storages.length > 0
                  ? html`${heading("title_storage")} ${this.short(hass, "storages", storages)}`
                  : nothing
              }
            </div>`
          : nothing
      }
      ${
        lines.length + keepers.length + technology.others.length > 0
          ? html`<div class="column">
              ${
                lines.length === 0
                  ? nothing
                  : html`${heading("title_internet")}
                    ${
                      lines.length === 1
                        ? this.figures(connectionFigures(hass, lines[0]!))
                        : this.short(
                            hass,
                            "lines",
                            lines.map((line) => connectionLine(hass, line)),
                          )
                    }`
              }
              ${
                keepers.length === 0
                  ? nothing
                  : html`${heading("title_network")} ${this.short(hass, "keepers", keepers)}`
              }
              ${this.others(hass, "technology", technology.others, isShared)}
            </div>`
          : nothing
      }
    </div>`;
  }

  /** Large numbers side by side, each above what it counts. */
  private figures(figures: Figure[]): TemplateResult {
    return html`<dl class="surface figures ${figures.length > 3 ? "four" : ""}">
      ${figures.map(
        ({ value, label }) =>
          html`<div>
            <dt>${label}</dt>
            <dd>${value}</dd>
          </div>`,
      )}
    </dl>`;
  }

  /** What only the user put there. */
  private others(
    hass: HomeAssistant,
    id: string,
    entities: string[],
    isShared: boolean,
  ): TemplateResult | typeof nothing {
    if (entities.length === 0) return nothing;
    const lines = entities.map((entity) => plainLine(hass, entity));
    return html`${listHeading(t(hass, "without_area"), isShared)}
    ${this.short(hass, `others ${id}`, lines)}`;
  }

  /** A line keeps its place while the page is open, and says when it is done. */
  private needsList(
    hass: HomeAssistant,
    field: "development" | "technology" | "notes",
    needs: FieldLine[],
    isShared: boolean,
  ): TemplateResult {
    const lines = this.needs[field].update(needs, (line) => settled(hass, line));
    return html`${listHeading(t(hass, "title_needs_you"), isShared)}
    ${
      lines.length === 0
        ? html`<div class="surface empty">${t(hass, "nothing_needs_you")}</div>`
        : this.short(hass, `needs ${field}`, lines)
    }`;
  }

  /** The first lines; the last one opens the rest. */
  private short(
    hass: HomeAssistant,
    id: string,
    lines: FieldLine[],
    openers: Opener[] = [],
  ): TemplateResult {
    const own = openers.filter((opener) => opener.lines.length > 0);
    const space = MAX_LINES - own.length;
    const shown = lines.length > space ? lines.slice(0, space - 1) : lines;
    const hidden = lines.slice(shown.length);
    return this.list(hass, shown, [
      {
        id,
        name: t(hass, "more_entries", { count: hidden.length }),
        icon: "mdi:dots-horizontal",
        lines: hidden,
      },
      ...own,
    ]);
  }

  private list(hass: HomeAssistant, lines: FieldLine[], openers: Opener[]): TemplateResult {
    const items = (some: FieldLine[]): unknown =>
      repeat(
        some,
        ({ key, entity }) => key ?? entity,
        (line) => html`<li>${this.line(hass, line)}</li>`,
      );
    return html`<ul class="surface" role="list">
      ${items(lines)}
      ${repeat(
        openers.filter((opener) => opener.lines.length > 0),
        ({ id }) => id,
        ({ id, name, icon, lines: hidden }) => {
          const isOpen = this.opened.has(id);
          return html`<li>
              <button class="line" aria-expanded=${isOpen} @click=${() => this.toggle(id)}>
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

  private toggle(id: string): void {
    if (!this.opened.delete(id)) this.opened.add(id);
    this.requestUpdate();
  }

  private line(hass: HomeAssistant, line: FieldLine): TemplateResult {
    const { name, text, icon, level, isWarning } = line;
    const content = html`<span class="icon"><ha-icon .icon=${icon}></ha-icon></span>
      <span>
        <span class="name">${name}</span>
        <span class="label">${text}</span>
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
      : html`<button class=${style} @click=${() => this.open(line)}>${content}</button>`;
  }

  /** The popup only shows as well, because a slip on a server costs too much. */
  private open({ entity, opens, name, icon }: FieldLine): void {
    if (Array.isArray(opens)) this.popup({ title: name, icon, readings: opens });
    else this.popup({ entityId: opens || entity, isReadOnly: true });
  }
}
