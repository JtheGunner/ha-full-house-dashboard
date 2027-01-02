import { css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { warningStyle } from "../core/accent";
import { pagesInBar, pagesOf } from "../core/bar";
import type { FullHouseConfig } from "../core/config";
import { discoveryOf, type Discovery } from "../core/discovery/discovery";
import { FIELD_NAMES } from "../core/discovery/meanings";
import {
  changedText,
  choicesOf,
  stateOf,
  type Choice,
  type LineState,
} from "../core/found/choices";
import { roomText } from "../core/found/room-lines";
import { leaveAllOut, nameOfField, placesFor, sourceSubject } from "../core/found/field-choices";
import { placedByHand } from "../core/found/by-hand";
import { foundIn, isAlone, type FoundGroup, type FoundLine } from "../core/found/lines";
import { personText } from "../core/found/people";
import { placeName, type Place } from "../core/found/places";
import { addableIn, restOf, type RestDevice, type RestSource } from "../core/found/rest";
import { waitingIn, type Waiting } from "../core/found/waiting";
import type { Home } from "../core/home-model";
import { EveryMinute } from "../core/every-minute";
import { languageOf, t, type LocaleKey } from "../core/i18n";
import { nameOfTopic } from "../core/page-names";
import { TOPIC_PATHS } from "../core/navigate";
import type { ShownDashboard, TopicCards } from "../core/shown-dashboard";
import { modeOf, styleOf } from "../core/tokens";
import { sourcesToCheck, sourcesToWatch } from "../core/topics/presence";
import type { HomeAssistant } from "../core/types";
import { askStyles } from "../popup/controls/ask-controller";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { onRelations } from "../core/relations/store";
import { leaveSession, openSession, type FoundSession, type FoundView } from "./found-session";
import { headingStyles, listHeading } from "./heading-card";
import { lineListStyles } from "./line-list";
import { PresenceCheck } from "./presence-check";

/** From here on, lines of the same kind and reason stand together and are opened with a tap. */
const BUNDLE_FROM = 6;
const REST = "rest";
const LEFT_OUT = "left_out";
/** The choice about all suggestions at once. */
const ALL = "all";
/** An integration can carry hundreds. */
const MAX_DEVICES = 50;

/** Everything a line needs to be drawn. */
interface Context {
  hass: HomeAssistant;
  config: FullHouseConfig;
  discovery: Discovery;
  canChoose: boolean;
  /** Whether it is not known yet if a choice can be saved. */
  isWaiting: boolean;
}

/** What a button is about: a line, or something that is only counted. */
type Target = Pick<FoundLine, "key" | "name" | "text" | "subject" | "before"> & {
  group?: FoundGroup;
  /** The keys of what a choice about several lines decides about. */
  sets?: string[];
};

/** Every choice about the same field or source has the same key, on whatever line, so that the last one counts. */
const choiceKey = ({ key, subject }: Target): string => {
  if (subject?.alike) return `several ${key}`;
  if (subject?.source !== undefined) return `source ${subject.source}`;
  return subject?.field ? `field ${subject.field}` : key;
};

/** The keys of everything that a choice for it decides about. */
const setKeys = (target: Target): string[] =>
  target.sets ?? target.subject?.alike?.map((source) => `source ${source}`) ?? [choiceKey(target)];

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
      .choices :is(button:disabled:not(.waiting), [aria-disabled="true"]) {
        opacity: 0.4;
        cursor: default;
      }
      .choices .arrow {
        --mdc-icon-size: 18px;
        color: inherit;
      }
      .choices button > span {
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      /* What a button asks, below everything else of its line. */
      .answers {
        flex: 1 0 100%;
        align-items: center;
      }
      .answers .texts {
        flex: 1 1 150px;
      }
      .all {
        padding: 0 16px;
      }
      /* A group that opens is a line on a surface of its own, not a heading above nothing. */
      h2.surface {
        margin-inline: 0;
        padding: 0;
      }
      h2 .name {
        font-size: inherit;
      }
      .bundle {
        width: 100%;
        display: flex;
        align-items: center;
        gap: 14px;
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
      /* Looks like a button, so that the line does not pass for one that only tells something. */
      .bundle .arrow {
        display: grid;
        place-items: center;
        width: 36px;
        height: 36px;
        border-radius: 50%;
        color: var(--fh-text);
        background: var(--fh-control);
      }
      [aria-expanded="true"] .arrow {
        transform: rotate(180deg);
      }
      .source {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 4px 14px;
        min-height: 44px;
        padding: 6px 16px;
        font-size: 14px;
        overflow-wrap: anywhere;
      }
      .source > :first-child {
        flex: 1 1 0;
        min-width: 0;
      }
      .source .choices {
        margin-inline-start: 0;
      }
      .source .label {
        display: block;
        white-space: normal;
      }
      .device {
        padding-inline-start: 36px;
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
  private said: Target | undefined;
  private isLoadingNames = false;
  /** Once is enough without being asked, also if it fails. */
  private hasAskedForNames = false;

  constructor() {
    super();
    // A position becomes too old without a new state.
    new EveryMinute(this);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.session = openSession();
    const redraw = (): void => this.requestUpdate();
    const stops = [this.session.onChange(redraw), onRelations(redraw)];
    this.stopSession = () => stops.forEach((stop) => stop());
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
    const view = this.withNames(hass, session.frozen) ?? this.viewOf(context);
    const isByHand = saved?.byHand !== undefined;
    const note = isFixed ? "found_note_fixed" : noteFor({ isAdmin, isByHand, canChoose });
    return html`<div
        class="page"
        lang=${languageOf(hass)}
        style="${warningStyle(styleOf(this.dashboard), modeOf(hass), this.dashboard.backgrounds)} --space-below: ${this.hasBar(hass, saved) ? 84 : 14}px"
      >
        <p>${t(hass, view.lines.length > 0 ? note : "found_nothing")}</p>
        ${view.isAlone && !isByHand ? html`<p>${t(hass, "found_alone")}</p>` : nothing}
        ${view.lines.length > 0 ? this.groups(context, view, saved?.byHand) : nothing}
        ${this.rest(context, view)} ${this.problem(hass, session)}
      </div>
      <span class="said" role="status">${this.saidText(context)}</span>`;
  }

  /** Whether the bar floats above the end of this page. */
  private hasBar(hass: HomeAssistant, saved: ShownDashboard | undefined): boolean {
    const { dashboard } = this;
    const discovery = this.discovery(hass);
    const pages = saved?.bars
      ? (saved.bars.get(TOPIC_PATHS.found) ?? [])
      : pagesOf(hass, dashboard, discovery.layout);
    const hasPage = (path: string): boolean => this.hasPage(path);
    return pagesInBar(hass, dashboard, pages, hasPage, discovery).length > 0;
  }

  /** The names of integrations can arrive after the first choice; everything else stays. */
  private withNames(hass: HomeAssistant, view: FoundView | undefined): FoundView | undefined {
    const session = this.session!;
    if (!view || view.isNamed || !session.localize) return view;
    const lines = this.linesOf(hass, view.config, view.discovery);
    const names = new Map(lines.map(({ key, name }) => [key, name]));
    const named = view.lines.map((line) => ({ ...line, name: names.get(line.key) ?? line.name }));
    session.frozen = { ...view, lines: named, isNamed: true };
    return session.frozen;
  }

  private linesOf(hass: HomeAssistant, config: FullHouseConfig, discovery: Discovery): FoundLine[] {
    const { localize = hass.localize, offered } = this.session!;
    return foundIn({ ...hass, localize }, config, discovery, this.presence.checks, offered);
  }

  private viewOf({ hass, config, discovery }: Context): FoundView {
    const lines = this.linesOf(hass, config, discovery);
    if (!this.hasAskedForNames && lines.some(({ hasIntegration }) => hasIntegration)) {
      this.hasAskedForNames = true;
      void this.loadNames();
    }
    const isNamed = this.session!.localize !== undefined;
    return { lines, isAlone: isAlone(discovery, lines), config, discovery, isNamed };
  }

  private groups(context: Context, view: FoundView, byHand?: TopicCards): TemplateResult {
    const { hass } = context;
    const of = (group: FoundGroup): FoundLine[] =>
      view.lines.filter((line) => line.group === group);
    const [suggested, rooms, shown, unsure, feeds, sockets, leftOut] = [
      of("suggested"),
      of("rooms"),
      of("shown"),
      of("unsure"),
      of("feeds"),
      of("sockets"),
      of("left_out"),
    ];
    const list = (lines: FoundLine[]): TemplateResult => this.list(context, view, lines);
    const group = (
      title: LocaleKey,
      note: LocaleKey,
      lines: FoundLine[],
      end: TemplateResult | typeof nothing = nothing,
    ): TemplateResult | typeof nothing =>
      lines.length === 0
        ? nothing
        : html`<div class="group">
            ${listHeading(t(hass, title))}
            <p>${t(hass, note)}</p>
            ${list(lines)} ${end}
          </div>`;
    const browsers = shown.filter(({ isBrowser }) => isBrowser);
    const placed = shown.filter(({ isBrowser }) => !isBrowser);
    const places = [...new Set(placed.map(({ place }) => place))];
    // Lines without a place come first, right below "Shown".
    const placeHead = (place: Place | undefined): TemplateResult | typeof nothing => {
      if (place) return listHeading(placeName(hass, context.config, place), true);
      if (!byHand) return nothing;
      const isToldByHeader = placed.every(
        ({ place, topic }) =>
          place || topic === "today" || (topic && byHand.headerTopics.has(topic)),
      );
      const { hasHintsCard } = byHand;
      const told = hasHintsCard ? "found_no_tile_but_header_and_hints" : "found_no_tile_but_header";
      const pages = {
        security: nameOfTopic(hass, context.config, "security"),
        household: nameOfTopic(hass, context.config, "household"),
      };
      return html`<p>${t(hass, isToldByHeader ? told : "found_no_tile", pages)}</p>`;
    };
    return html`${group("found_suggested", "found_suggested_note", suggested, this.leaveAll(context, view, suggested))}
      ${group("found_rooms", "found_rooms_note", rooms)}
      <div class="group">
        ${listHeading(t(hass, "found_shown"))}
        ${shown.length === 0 ? html`<div class="surface empty">${t(hass, "found_none")}</div>` : nothing}
        ${browsers.length > 0 ? list(browsers) : nothing}
        ${places.map(
          (place) =>
            html`${placeHead(place)} ${list(placed.filter((line) => line.place === place))}`,
        )}
      </div>
      ${group("found_unsure", "found_unsure_note", unsure)}
      ${group("found_feeds", "found_feeds_note", feeds)}
      ${group("found_sockets", "found_sockets_note", sockets)}
      ${
        leftOut.length === 0
          ? nothing
          : html`<div class="group">
              <h2 class="surface">
                ${this.opener(LEFT_OUT, "mdi:eye-off-outline", `${t(hass, "found_left_out")} · ${leftOut.length}`)}
              </h2>
              ${this.session!.opened.has(LEFT_OUT) ? list(leftOut) : nothing}
            </div>`
      }`;
  }

  /** Many lines of one kind are one line that opens; what is closed is not drawn. */
  private list(context: Context, view: FoundView, lines: FoundLine[]): TemplateResult {
    const kinds = new Map<string, FoundLine[]>();
    for (const line of lines) {
      const same = kinds.get(line.kind);
      if (same) same.push(line);
      else kinds.set(line.kind, [line]);
    }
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
  private opener(id: string, icon: string, name: string, text?: string): TemplateResult {
    return html`<button
      class="bundle ${id === REST ? REST : ""}"
      aria-expanded=${this.session!.opened.has(id)}
      @click=${() => this.toggle(id)}
    >
      <span class="icon"><ha-icon .icon=${icon}></ha-icon></span>
      <span class="words">
        <span class="name">${name}</span>
        ${text ? html`<span class="label">${text}</span>` : nothing}
      </span>
      <ha-icon class="arrow" icon="mdi:chevron-down"></ha-icon>
    </button>`;
  }

  private stateOf({ hass, config, discovery }: Context, line: Target): LineState | undefined {
    const { subject } = line;
    if (!subject) return undefined;
    const areaId = subject.room && hass.devices[subject.room.deviceId]?.area_id;
    const leaving = this.session?.leavingOf(choiceKey(line), areaId);
    return stateOf(hass, config, discovery, subject, leaving);
  }

  /** What applies to a line now, where that is no longer what its text says. */
  private changeOf(context: Context, line: Target): string | undefined {
    const { hass, discovery } = context;
    if (this.hasProblem(context, line)) return t(hass, "found_not_saved");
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
    if (subject.room && state.is === "accepted" && this.session!.isOnlyApplied(setKeys(line)))
      return roomText(hass, context.config, subject.room, state, true);
    return changedText(hass, context.config, discovery, subject, state, before);
  }

  /** Whether the last choice about it was not saved, also one about all suggestions. */
  private hasProblem(context: Context, line: Target): boolean {
    const session = this.session!;
    if (session.hasProblem(choiceKey(line), setKeys(line))) return true;
    // What it was about is undecided again.
    return (
      line.group === "suggested" &&
      session.hasFailed(ALL) &&
      this.stateOf(context, line)?.is === "suggested"
    );
  }

  /** Below the suggestions while there were several, so that nothing moves when one is decided. */
  private leaveAll(
    context: Context,
    view: FoundView,
    lines: FoundLine[],
  ): TemplateResult | typeof nothing {
    if (!context.canChoose || lines.length < 2) return nothing;
    const isOpen = (line: Target): boolean => this.stateOf(context, line)?.is === "suggested";
    const undecided = lines.filter(isOpen).map((line) => {
      const { subject } = line;
      if (!subject?.alike) return line;
      const alike = subject.alike.filter((source) =>
        isOpen({ ...line, subject: { ...subject, source, alike: [source] } }),
      );
      return { ...line, subject: { ...subject, alike } };
    });
    const text = t(context.hass, "found_now_left_out");
    const target: Target = { key: ALL, name: "", text, sets: undecided.flatMap(setKeys) };
    const choice: Choice = {
      label: "leave_all_out",
      isDisabled: undecided.length < 2,
      change: leaveAllOut(undecided.map(({ subject }) => subject!)),
    };
    return html`<div class="choices all">${this.button(context, view, target, choice, ALL)}</div>`;
  }

  private item(context: Context, view: FoundView, line: FoundLine): TemplateResult {
    const { canChoose } = context;
    const { name, text, longest, icon, subject, group } = line;
    const change = this.changeOf(context, line);
    const state = this.stateOf(context, line);
    const choices = canChoose && subject && state ? choicesOf(subject, state) : [];
    const words = html`<span class="name">${name}</span>
      <span class="texts">
        <span class="label" aria-hidden=${change === undefined ? nothing : "true"}>${text}</span>
        ${change === undefined ? nothing : html`<span class="label">${change}</span>`}
        ${longest === undefined ? nothing : html`<span class="label space" aria-hidden="true">${longest}</span>`}
      </span>`;
    return html`<li
      class="item ${this.hasProblem(context, line) ? "warning" : ""} ${longest === undefined ? "" : "person"}"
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
        choices.length > 0
          ? html`<span class="choices">
              ${choices.map((choice, index) =>
                this.button(context, view, line, choice, `${line.key} ${index}`),
              )}
            </span>`
          : nothing
      }
      ${choices.map((choice, index) =>
        this.answers(context, view, line, choice, `${line.key} ${index}`),
      )}
    </li>`;
  }

  private button(
    { hass, config, isWaiting }: Context,
    view: FoundView,
    target: Target,
    choice: Choice,
    id: string,
  ): TemplateResult {
    const { label, field, other, isPressed, isDisabled = false } = choice;
    const text = field ? nameOfField(hass, config, field) : (choice.text ?? t(hass, label));
    const { name } = target;
    // Truly disabled, the button that was just pressed would lose the focus.
    const isKept = isDisabled && this.session!.pressed === id;
    return html`<button
      class=${isWaiting && !isDisabled ? "asks waiting" : "asks"}
      data-id=${id}
      data-other=${other ? t(hass, other) : ""}
      aria-label=${name ? `${text}: ${name}` : text}
      aria-expanded=${choice.asks ? this.session!.opened.has(id) : nothing}
      aria-pressed=${isPressed ?? nothing}
      aria-disabled=${isKept ? "true" : nothing}
      ?disabled=${(isDisabled && !isKept) || isWaiting}
      @click=${() => {
        if (isDisabled) return;
        if (choice.asks) return this.toggle(id);
        // The answer that applies already.
        if (isPressed) return;
        const session = this.session!;
        session.frozen ??= view;
        session.pressed = id;
        this.said = target;
        void session.choose(this.hass!, choiceKey(target), choice.change, {
          setting: choice.setting,
          sets: setKeys(target),
          apply: choice.apply,
          undo: choice.undo,
          first: choice.first,
        });
      }}
    >
      <span
        >${text}${choice.asks ? html`<ha-icon class="arrow" icon="mdi:chevron-down"></ha-icon>` : nothing}</span
      >
    </button>`;
  }

  /** What an open button asks, across the whole line. */
  private answers(
    context: Context,
    view: FoundView,
    target: Target,
    { asks, asksFor = "found_where" }: Choice,
    id: string,
    now?: string,
  ): TemplateResult | typeof nothing {
    if (!asks || !this.session!.opened.has(id)) return nothing;
    const where = t(context.hass, asksFor);
    return html`<span class="choices answers" role="group" aria-label="${where} ${target.name}">
      <span class="texts">
        <span class="label" aria-hidden=${now === undefined ? nothing : "true"}>${where}</span>
        ${now === undefined ? nothing : html`<span class="label">${now}</span>`}
      </span>
      ${asks.map((choice, index) => this.button(context, view, target, choice, `${id} ${index}`))}
    </span>`;
  }

  private saidText(context: Context): string {
    const { said } = this;
    if (!said) return "";
    const text = this.changeOf(context, said) ?? said.text;
    return said.name ? `${said.name}: ${text}` : text;
  }

  private rest(context: Context, view: FoundView): TemplateResult | typeof nothing {
    const { hass } = context;
    const isOpen = this.session!.opened.has(REST);
    const waiting = isOpen ? this.waitingNow(context, view) : undefined;
    const rest = restOf(hass, view.discovery, this.session!.localize, waiting, context.config);
    if (!rest) return nothing;
    const addable = isOpen ? addableIn(hass, context.config) : undefined;
    return html`<ul class="surface" role="list">
      <li>${this.opener(REST, "mdi:counter", rest.title, t(hass, "found_rest_note"))}</li>
      ${
        addable
          ? repeat(
              rest.sources,
              ({ id }) => id,
              (source) => this.restSource(context, view, source, addable),
            )
          : nothing
      }
    </ul>`;
  }

  private waitingNow({ hass, isWaiting }: Context, view: FoundView): Waiting {
    const session = this.session!;
    if (session.waiting) return session.waiting;
    const waiting = waitingIn(hass, view.discovery, view.lines, session.offered);
    // The saved settings can still change what was found.
    if (!isWaiting) session.waiting = waiting;
    return waiting;
  }

  private restSource(
    context: Context,
    view: FoundView,
    source: RestSource,
    addable: ReadonlySet<string>,
  ): TemplateResult {
    const { hass, canChoose } = context;
    const { id, name, count, devices, isFixed, waits } = source;
    if (!canChoose || isFixed) return this.restLine(name, count, nothing, waits);
    if (!devices)
      return this.restItem(context, view, source, `rest ${id}`, { isDisabled: !addable.has(id) });
    const key = `devices ${id}`;
    const more = devices.length - MAX_DEVICES;
    // Opens like a question; its answers are lines of their own.
    const open: Choice = { label: "add_source", asks: [], change: (config) => config };
    return html`${this.restLine(name, count, this.button(context, view, { key, name, text: "" }, open, key))}
    ${
      this.session!.opened.has(key)
        ? html`${repeat(
            devices.slice(0, MAX_DEVICES),
            (device) => device.id,
            (device) =>
              this.restItem(context, view, device, `rest ${id} ${device.id}`, { isDevice: true }),
          )}
          ${
            more > 0
              ? html`<li class="source device">
                  <span>${t(hass, "more_devices", { count: more })}</span>
                </li>`
              : nothing
          }`
        : nothing
    }`;
  }

  private restLine(
    name: string,
    count: number,
    button: TemplateResult | typeof nothing = nothing,
    waits?: string,
  ): TemplateResult {
    return html`<li class="source">
      <span>${name} ${waits ? html`<span class="label">${waits}</span>` : nothing}</span>
      <span>${count}</span>
      ${button === nothing ? nothing : html`<span class="choices">${button}</span>`}
    </li>`;
  }

  /** Something that is only counted, with the question where it belongs. */
  private restItem(
    context: Context,
    view: FoundView,
    { id, name, count, waits }: RestDevice,
    key: string,
    { isDevice = false, isDisabled = false } = {},
  ): TemplateResult {
    const { hass, config } = context;
    const subject = sourceSubject(id);
    const before = stateOf(hass, config, view.discovery, subject);
    const target: Target = { key, name, text: "", subject, before };
    const state = this.stateOf(context, target)!;
    const isOpen = this.session!.opened.has(key);
    const choice: Choice = {
      label: "add_source",
      // What is open can always be closed.
      isDisabled: isDisabled && !isOpen,
      asks: placesFor([id], FIELD_NAMES, state).map((place) => ({ ...place, isDisabled })),
      change: (config) => config,
    };
    const now = this.changeOf(context, target);
    const isChanged = now !== undefined && !isOpen;
    return html`<li
      class="source ${isDevice ? "device" : ""} ${this.hasProblem(context, target) ? "warning" : ""}"
    >
      <span
        >${name}
        <span class="texts">
          ${waits ? html`<span class="label" aria-hidden=${isChanged ? "true" : nothing}>${waits}</span>` : nothing}
          ${isChanged ? html`<span class="label">${now}</span>` : nothing}
        </span></span
      >
      <span>${count}</span>
      <span class="choices">${this.button(context, view, target, choice, key)}</span>
      ${this.answers(context, view, target, choice, key, now)}
    </li>`;
  }

  /** What could not be saved, or what to copy where the dashboard is a file. */
  private problem(hass: HomeAssistant, session: FoundSession): TemplateResult | typeof nothing {
    const { messages } = session;
    const lines = session.linesToCopy(this.dashboard);
    if (messages.length === 0 && lines === undefined) return nothing;
    return html`<div class="problem">
      ${
        messages.length === 0
          ? nothing
          : html`<p role="alert">${t(hass, "save_failed")}: ${messages.join(" ")}</p>`
      }
      ${lines === undefined ? nothing : html`<p role="alert">${t(hass, session.fileNote)}</p>`}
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
    if (session.localize || this.isLoadingNames) return;
    this.isLoadingNames = true;
    try {
      const localize = await this.hass?.loadBackendTranslation?.("title");
      if (localize) session.setLocalize(localize);
    } catch {
      // Without them, the integrations are listed by their domain.
    } finally {
      this.isLoadingNames = false;
    }
  }
}
