import { css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { warningStyle } from "../core/accent";
import { pagesInBar, pagesOf } from "../core/bar";
import type { FullHouseConfig } from "../core/config";
import { discoveryOf, type Discovery } from "../core/discovery/discovery";
import {
  changedText,
  choicesOf,
  stateOf,
  type Choice,
  type LineState,
} from "../core/found/choices";
import { placedByHand } from "../core/found/by-hand";
import { foundIn, isAlone, type FoundGroup, type FoundLine } from "../core/found/lines";
import { personText } from "../core/found/people";
import { placeName, type Place } from "../core/found/places";
import { restOf } from "../core/found/rest";
import type { Home } from "../core/home-model";
import { EveryMinute } from "../core/every-minute";
import { languageOf, t, type LocaleKey } from "../core/i18n";
import { TOPIC_PATHS } from "../core/navigate";
import type { ShownDashboard, TopicCards } from "../core/shown-dashboard";
import { modeOf, styleOf } from "../core/tokens";
import { sourcesToCheck, sourcesToWatch } from "../core/topics/presence";
import type { HomeAssistant } from "../core/types";
import { askStyles } from "../popup/controls/ask-controller";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { leaveSession, openSession, type FoundSession, type FoundView } from "./found-session";
import { headingStyles, listHeading } from "./heading-card";
import { lineListStyles } from "./line-list";
import { PresenceCheck } from "./presence-check";

/** From here on, lines of the same kind and reason stand together and are opened with a tap. */
const BUNDLE_FROM = 6;
const REST = "rest";

/** Everything a line needs to be drawn. */
interface Context {
  hass: HomeAssistant;
  config: FullHouseConfig;
  discovery: Discovery;
  canChoose: boolean;
  /** Whether it is not known yet if a choice can be saved. */
  isWaiting: boolean;
}

/** What applies to the whole page, as far as the dashboard has settings of its own. */
function noteFor(at: { isAdmin: boolean; isByHand: boolean; canChoose: boolean }): LocaleKey {
  if (!at.isAdmin) return at.isByHand ? "found_note_read_by_hand" : "found_note_read";
  if (!at.canChoose) return "found_note_editing";
  return at.isByHand ? "found_note_by_hand" : "found_note";
}

/** Says for every device why it is shown or not, and lets the user correct that. */
export class FoundCard extends FullHouseCard<FullHouseCardConfig> {
  static override styles = [
    cardStyles,
    headingStyles,
    lineListStyles,
    askStyles,
    css`
      /* A button at the far end of a wide screen would not look as if it belonged to its name. */
      .page {
        max-width: 760px;
      }
      /* Below "Shown", so that it does not look like a group of its own. */
      h3 {
        margin-top: 8px;
        font-size: 15px;
      }
      p {
        margin: 0 4px;
        font-size: 14px;
        line-height: 1.5;
        color: var(--fh-text-soft);
      }
      .group {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 8px;
      }
      /* The buttons go below the text where there is no space beside it. */
      .item {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px 14px;
        min-height: 64px;
        padding: 10px 16px;
      }
      .item .icon {
        --mdc-icon-size: 24px;
      }
      .words {
        flex: 1 1 150px;
        min-width: 0;
        min-height: 44px;
        display: grid;
        align-content: center;
      }
      /* The text of a person changes and has space for the longest, which needs the whole width. */
      .person > .words {
        flex-basis: 75%;
      }
      .texts {
        display: grid;
      }
      /* The text of the beginning keeps its space, so that a choice moves nothing. */
      .texts > .label {
        grid-area: 1 / 1;
        min-width: 0;
        white-space: normal;
        overflow-wrap: anywhere;
      }
      .texts > [aria-hidden] {
        visibility: hidden;
      }
      .warning .label {
        color: var(--fh-warning-text);
      }
      .choices {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: 8px;
        margin-inline-start: auto;
      }
      .choices button {
        min-height: 44px;
        padding: 0 14px;
        font-size: 14px;
        font-weight: 600;
        text-align: center;
        overflow-wrap: anywhere;
        border-radius: var(--fh-radius-control);
        background: var(--fh-control);
      }
      .choices button[aria-pressed="true"] {
        color: var(--fh-on-accent);
        background: var(--fh-accent);
      }
      .choices button:disabled:not(.waiting) {
        opacity: 0.4;
        cursor: default;
      }
      .bundle,
      h2 button {
        width: 100%;
        min-height: 44px;
        display: flex;
        align-items: center;
        gap: 14px;
      }
      h2 button {
        font-weight: inherit;
        border-radius: var(--fh-radius-control);
      }
      .bundle {
        min-height: 64px;
        padding: 10px 16px;
        border-radius: var(--fh-radius);
      }
      .bundle:focus-visible {
        outline-offset: -5px;
      }
      .bundle .icon {
        --mdc-icon-size: 24px;
      }
      .bundle .words {
        flex: 1;
      }
      .bundle .label {
        white-space: normal;
      }
      .arrow {
        flex: none;
        --mdc-icon-size: 22px;
        color: var(--fh-text-soft);
        transition: transform 0.2s;
      }
      [aria-expanded="true"] > .arrow {
        transform: rotate(180deg);
      }
      .source {
        display: flex;
        justify-content: space-between;
        gap: 14px;
        padding: 12px 16px;
        font-size: 14px;
        overflow-wrap: anywhere;
      }
      /* Over the end of the page, so that no line moves when it appears. */
      .problem {
        position: sticky;
        bottom: calc(var(--space-below) + env(safe-area-inset-bottom, 0px));
        z-index: 1;
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 10px;
        padding: 14px 16px;
        border-radius: var(--fh-radius);
        background: var(--fh-surface-solid);
        box-shadow: var(--fh-shadow-popup);
      }
      .problem p {
        margin: 0;
        color: var(--fh-text);
      }
      pre {
        margin: 0;
        padding: 12px;
        max-height: 220px;
        overflow: auto;
        user-select: all;
        font-size: 13px;
        border-radius: var(--fh-radius-control);
        background: var(--fh-control);
      }
    `,
  ];

  private readonly presence = new PresenceCheck(this, (hass) => {
    const { config } = this;
    return config ? sourcesToCheck(this.discoveryNow(hass).presence.persons) : [];
  });
  private session: FoundSession | undefined;
  private stopSession: (() => void) | undefined;
  /** What was found with the choices that the dashboard does not have yet. */
  private corrected: { config: FullHouseConfig; home: Home; discovery: Discovery } | undefined;
  /** What a screen reader says after a choice. */
  private said: { key: string; name: string } | undefined;

  constructor() {
    super();
    // A position becomes too old without a new state.
    new EveryMinute(this);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.session = openSession();
    this.stopSession = this.session.onChange(() => this.requestUpdate());
    this.requestUpdate();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopSession?.();
    leaveSession();
  }

  override getGridOptions(): Record<string, unknown> {
    return { columns: "full", rows: "auto" };
  }

  /** What was found depends on what there is; only the lines of people depend on states, too. */
  protected override watched(hass: HomeAssistant): string[] {
    return sourcesToWatch(this.discoveryNow(hass).presence.persons);
  }

  /** After Home Assistant has drawn the page anew, whoever uses a keyboard goes on where they were. */
  protected override firstUpdated(changed: PropertyValues): void {
    super.firstUpdated(changed);
    const id = this.session?.pressed;
    const isFree = !document.activeElement || document.activeElement === document.body;
    if (!id || !isFree) return;
    const buttons = [...this.renderRoot.querySelectorAll<HTMLElement>(".choices button")];
    buttons.find(({ dataset }) => dataset.id === id)?.focus({ preventScroll: true });
  }

  /** With the choices so far. */
  private discoveryNow(hass: HomeAssistant): Discovery {
    return this.discoveryWith(hass, this.session?.configOf(this.dashboard) ?? this.dashboard);
  }

  private discoveryWith(hass: HomeAssistant, config: FullHouseConfig): Discovery {
    if (config === this.dashboard) return this.discovery(hass);
    // The rooms are the same; only what follows from the topics is found anew.
    const home = this.home(hass);
    if (this.corrected?.config !== config || this.corrected.home !== home)
      this.corrected = { config, home, discovery: discoveryOf(hass, config, { ...home }) };
    return this.corrected.discovery;
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass, session } = this;
    if (!hass || !session) return nothing;
    // On a dashboard that builds itself there is nothing to ask. Until an answer is there, choices
    // are most likely possible: the buttons are drawn, so that nothing moves, but do nothing yet.
    const answer = this.isAutomatic ? "unknown" : this.answer;
    const saved = typeof answer === "object" ? answer : undefined;
    const isFixed = saved?.canSavePopups === false;
    const config = session.configOf(this.dashboard);
    const found = this.discoveryWith(hass, config);
    const discovery = saved?.byHand ? placedByHand(found, saved.byHand) : found;
    const isAdmin = hass.user?.is_admin === true;
    // While it is edited, Home Assistant holds its own copy and would overwrite what is saved.
    const canChoose = !isFixed && isAdmin && !this.preview;
    const isWaiting = answer === "pending";
    const context: Context = { hass, config, discovery, canChoose, isWaiting };
    const view = session.frozen ?? this.viewOf(context);
    const isByHand = saved?.byHand !== undefined;
    const note = isFixed ? "found_note_fixed" : noteFor({ isAdmin, isByHand, canChoose });
    return html`<div
        class="page"
        lang=${languageOf(hass)}
        style="${warningStyle(styleOf(this.dashboard), modeOf(hass))} --space-below: ${this.hasBar(hass, saved) ? 84 : 14}px"
      >
        <p>${t(hass, view.lines.length > 0 ? note : "found_nothing")}</p>
        ${view.isAlone && !isByHand ? html`<p>${t(hass, "found_alone")}</p>` : nothing}
        ${view.lines.length > 0 ? this.groups(context, view, saved?.byHand) : nothing}
        ${this.rest(context)} ${this.problem(hass, session)}
      </div>
      <span class="said" role="status">${this.saidText(context, view)}</span>`;
  }

  /** Whether the bar floats above the end of this page. */
  private hasBar(hass: HomeAssistant, saved: ShownDashboard | undefined): boolean {
    const { dashboard } = this;
    const pages = saved?.bars
      ? (saved.bars.get(TOPIC_PATHS.found) ?? [])
      : pagesOf(hass, dashboard, this.discovery(hass).layout);
    return pagesInBar(hass, dashboard, pages, (path) => this.hasPage(path)).length > 0;
  }

  private viewOf({ hass, config, discovery }: Context): FoundView {
    const lines = foundIn(hass, config, discovery, this.presence.checks);
    return { lines, isAlone: isAlone(discovery, lines) };
  }

  private groups(context: Context, view: FoundView, byHand?: TopicCards): TemplateResult {
    const { hass } = context;
    const of = (group: FoundGroup): FoundLine[] =>
      view.lines.filter((line) => line.group === group);
    const [shown, unsure, sockets, leftOut] = [
      of("shown"),
      of("unsure"),
      of("sockets"),
      of("left_out"),
    ];
    const list = (lines: FoundLine[]): TemplateResult => this.list(context, view, lines);
    const group = (
      title: LocaleKey,
      note: LocaleKey,
      lines: FoundLine[],
    ): TemplateResult | typeof nothing =>
      lines.length === 0
        ? nothing
        : html`<div class="group">
            ${listHeading(t(hass, title))}
            <p>${t(hass, note)}</p>
            ${list(lines)}
          </div>`;
    const places = [...new Set(shown.map(({ place }) => place))];
    // Lines without a place come first, right below "Shown".
    const placeHead = (place: Place | undefined): TemplateResult | typeof nothing => {
      if (place) return listHeading(t(hass, placeName(place)), true);
      if (!byHand) return nothing;
      const isToldByHeader = shown.every(
        ({ place, topic }) =>
          place || topic === "today" || (topic && byHand.headerTopics.has(topic)),
      );
      const { hasHintsCard } = byHand;
      const told = hasHintsCard ? "found_no_tile_but_header_and_hints" : "found_no_tile_but_header";
      return html`<p>${t(hass, isToldByHeader ? told : "found_no_tile")}</p>`;
    };
    const isOpen = this.session!.opened.has("left_out");
    return html`<div class="group">
        ${listHeading(t(hass, "found_shown"))}
        ${
          places.length === 0
            ? html`<div class="surface empty">${t(hass, "found_none")}</div>`
            : places.map(
                (place) =>
                  html`${placeHead(place)} ${list(shown.filter((line) => line.place === place))}`,
              )
        }
      </div>
      ${group("found_unsure", "found_unsure_note", unsure)}
      ${group("found_sockets", "found_sockets_note", sockets)}
      ${
        leftOut.length === 0
          ? nothing
          : html`<div class="group">
              <h2>
                <button aria-expanded=${isOpen} @click=${() => this.toggle("left_out")}>
                  <span>${t(hass, "found_left_out")} · ${leftOut.length}</span>
                  <ha-icon class="arrow" icon="mdi:chevron-down"></ha-icon>
                </button>
              </h2>
              ${isOpen ? list(leftOut) : nothing}
            </div>`
      }`;
  }

  /** Many lines of one kind are one line that opens; what is closed is not drawn. */
  private list(context: Context, view: FoundView, lines: FoundLine[]): TemplateResult {
    const kinds = new Map<string, FoundLine[]>();
    for (const line of lines) kinds.set(line.kind, [...(kinds.get(line.kind) ?? []), line]);
    const entries = [...kinds.values()].flatMap((same) =>
      same.length < BUNDLE_FROM ? same.map((line) => [line]) : [same],
    );
    return html`<ul class="surface" role="list">
      ${repeat(
        entries,
        ([line]) => line!.key,
        (same) =>
          same.length === 1 ? this.item(context, view, same[0]!) : this.bundle(context, view, same),
      )}
    </ul>`;
  }

  private bundle(context: Context, view: FoundView, lines: FoundLine[]): TemplateResult {
    const { hass } = context;
    const { group, kind, things, shared, icon } = lines[0]!;
    const isOpen = this.session!.opened.has(kind);
    const count = t(hass, things, { count: lines.length });
    const name = group === "left_out" ? t(hass, "found_same_kind", { things: count }) : count;
    return html`<li>${this.opener(kind, icon, name, shared)}</li>
      ${
        isOpen
          ? repeat(
              lines,
              ({ key }) => key,
              (line) => this.item(context, view, line),
            )
          : nothing
      }`;
  }

  /** A line that opens what belongs to it. */
  private opener(id: string, icon: string, name: string, text: string): TemplateResult {
    return html`<button
      class="bundle ${id === REST ? REST : ""}"
      aria-expanded=${this.session!.opened.has(id)}
      @click=${() => this.toggle(id)}
    >
      <span class="icon"><ha-icon .icon=${icon}></ha-icon></span>
      <span class="words">
        <span class="name">${name}</span>
        <span class="label">${text}</span>
      </span>
      <ha-icon class="arrow" icon="mdi:chevron-down"></ha-icon>
    </button>`;
  }

  private stateOf({ hass, config, discovery }: Context, line: FoundLine): LineState | undefined {
    return line.subject && stateOf(hass, config, discovery, line.subject);
  }

  /** What applies to a line now, where that is no longer what its text says. */
  private changeOf(context: Context, line: FoundLine): string | undefined {
    const { hass, discovery } = context;
    if (this.session!.hasProblem(line.key)) return t(hass, "found_not_saved");
    const state = this.stateOf(context, line);
    const { subject, before } = line;
    if (!subject || !state || !before) return undefined;
    // What is known of a source also changes without a choice, once it was checked.
    if (subject.type === "person" && state.is === "shown" && before.is === "shown") {
      const now = personText(hass, discovery, this.presence.checks, subject.leads[0]!);
      return now === line.text ? undefined : now;
    }
    if (state.is === before.is && state.isUsed === before.isUsed && state.option === before.option)
      return undefined;
    return changedText(hass, discovery, subject, state, before);
  }

  private item(context: Context, view: FoundView, line: FoundLine): TemplateResult {
    const { canChoose } = context;
    const { key, name, text, longest, icon, subject, group } = line;
    const change = this.changeOf(context, line);
    const state = this.stateOf(context, line);
    const words = html`<span class="name">${name}</span>
      <span class="texts">
        <span class="label" aria-hidden=${change === undefined ? nothing : "true"}>${text}</span>
        ${change === undefined ? nothing : html`<span class="label">${change}</span>`}
        ${longest === undefined ? nothing : html`<span class="label space" aria-hidden="true">${longest}</span>`}
      </span>`;
    return html`<li
      class="item ${this.session!.hasProblem(key) ? "warning" : ""} ${longest === undefined ? "" : "person"}"
    >
      <span class="icon"><ha-icon .icon=${icon}></ha-icon></span>
      ${
        group === "unsure"
          ? html`<button class="words" @click=${() => this.popup({ entityId: subject!.leads[0]! })}>
              ${words}
            </button>`
          : html`<span class="words">${words}</span>`
      }
      ${
        canChoose && subject && state
          ? html`<span class="choices">
              ${choicesOf(subject, state).map((choice, index) =>
                this.button(context, view, line, choice, index),
              )}
            </span>`
          : nothing
      }
    </li>`;
  }

  private button(
    { hass, isWaiting }: Context,
    view: FoundView,
    line: FoundLine,
    { label, text = t(hass, label), other, isPressed, isDisabled = false, setting, change }: Choice,
    index: number,
  ): TemplateResult {
    const id = `${line.key} ${index}`;
    return html`<button
      class=${isWaiting && !isDisabled ? "asks waiting" : "asks"}
      data-id=${id}
      data-other=${other ? t(hass, other) : ""}
      aria-label="${text}: ${line.name}"
      aria-pressed=${isPressed ?? nothing}
      ?disabled=${isDisabled || isWaiting}
      @click=${() => {
        // The answer that applies already.
        if (isPressed) return;
        const session = this.session!;
        session.frozen ??= view;
        session.pressed = id;
        this.said = { key: line.key, name: line.name };
        void session.choose(this.hass!, line.key, change, setting);
      }}
    >
      <span>${text}</span>
    </button>`;
  }

  private saidText(context: Context, { lines }: FoundView): string {
    const line = lines.find(({ key }) => key === this.said?.key);
    return line ? `${line.name}: ${this.changeOf(context, line) ?? line.text}` : "";
  }

  private rest({ hass, discovery }: Context): TemplateResult | typeof nothing {
    const rest = restOf(hass, discovery, this.session!.localize);
    if (!rest) return nothing;
    return html`<ul class="surface" role="list">
      <li>${this.opener(REST, "mdi:counter", rest.title, t(hass, "found_rest_note"))}</li>
      ${
        this.session!.opened.has(REST)
          ? rest.sources.map(
              ({ name, count }) =>
                html`<li class="source"><span>${name}</span> <span>${count}</span></li>`,
            )
          : nothing
      }
    </ul>`;
  }

  /** What could not be saved, or what to copy where the dashboard is a file. */
  private problem(hass: HomeAssistant, session: FoundSession): TemplateResult | typeof nothing {
    const { messages } = session;
    const lines = session.linesToCopy(this.dashboard);
    if (messages.length === 0 && lines === undefined) return nothing;
    return html`<div class="problem">
      <p role="alert">
        ${lines === undefined ? `${t(hass, "save_failed")}: ${messages.join(" ")}` : t(hass, session.fileNote)}
      </p>
      ${lines === undefined ? nothing : html`<pre tabindex="0">${lines}</pre>`}
    </div>`;
  }

  private toggle(id: string): void {
    const { opened } = this.session!;
    if (!opened.delete(id)) opened.add(id);
    if (id === REST) void this.loadNames();
    this.requestUpdate();
  }

  /** Home Assistant loads the names of integrations only for pages of its own. */
  private async loadNames(): Promise<void> {
    const session = this.session!;
    if (session.localize) return;
    try {
      const localize = await this.hass?.loadBackendTranslation?.("title");
      if (localize) session.setLocalize(localize);
    } catch {
      // Without them, the integrations are listed by their domain.
    }
  }
}
