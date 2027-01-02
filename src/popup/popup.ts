import { css, html, LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
import { keyed } from "lit/directives/keyed.js";
import {
  accentStyle,
  deviceColor,
  isLight,
  machineColor,
  SOLID_STYLE,
  warningStyle,
} from "../core/accent";
import { isPlain, KINDS, modeOf, styleOf } from "../core/tokens";
import { everydayEntities, type Offered } from "../core/everyday-values";
import { keysOf, lastPressed } from "../core/keys";
import { trackedDevice } from "../core/discovery/appliance";
import { discoveryFor, EMPTY_CONFIG, homeOf } from "../cards/base-card";
import { deviceList, deviceListStyles } from "../cards/device-list";
import { deviceSwitch } from "../components/switch";
import {
  entityIdOf,
  type FullHouseConfig,
  type MomentContent,
  type MomentItem,
  type PopupSection,
  resolvePopup,
} from "../core/config";
import { presetOf } from "../core/device-preset";
import { machineFor } from "../core/discovery/discovery";
import { todaySources } from "../core/discovery/layout";
import type { Rated } from "../core/discovery/rating";
import { EveryMinute } from "../core/every-minute";
import { carriedSecrets, isHiddenValue, weightsIn } from "../core/discovery/personal";
import { deviceEntities, type Home, looseMembers, roomOf } from "../core/home-model";
import { t, type LocaleKey } from "../core/i18n";
import { iconOfEntity } from "../core/entity-icons";
import { LampValueUpdates, receiveStates } from "../core/lamp-values";
import {
  partsOfLight,
  shownId,
  shownState,
  switchAllOff,
  withoutDoubles,
  type ShownState,
} from "../core/light-pairs";
import { momentTiles, type MomentTile } from "../core/moment/tiles";
import { friendlyName, nameInRoom, nameOfDevice, nameOnDevice } from "../core/names";
import { inUpkeep, partLevels, readingsOf } from "../core/preset";
import {
  domainOf,
  isActive,
  isSecret,
  isUnavailable,
  lookOf,
  onlyTells,
  stateText,
} from "../core/state";
import { lightsAfterGroups } from "../core/room-groups";
import { datesOfEvent } from "../core/topics/calendar-days";
import { watchEvents } from "../core/topics/event-store";
import type { CalendarEvent } from "../core/topics/events";
import { dangersAmong, hintsOf } from "../core/topics/hints";
import {
  COMPANION_ICONS,
  companionLines,
  companionText,
  companionWith,
  everybodyIn,
  hidesPlace,
  peopleLines,
  shownPersons,
  sourcesToCheck,
} from "../core/topics/presence";
import { iconOfParts } from "../core/topics/household";
import { isBusy, machineOf } from "../core/topics/machine";
import { dangerTellers } from "../core/topics/security";
import type { HassEntityState, HomeAssistant, LovelaceCardConfig } from "../core/types";
import { hasDuePart, partsOnlyOf, type Upkeep, upkeepOf } from "../core/upkeep";
import { currentUrlPath, isGenerated } from "../core/saved-dashboard";
import { configFor, onDashboardAnswer, shownDashboard } from "../core/shown-dashboard";
import { asksToPress, asksToSwitchOn, hasRiskyOption, isEntrance } from "../core/press";
import { Subscription } from "../cards/subscription";
import { PresenceCheck } from "../cards/presence-check";
import { ReportWatch } from "../cards/report-watch";
import { takeDetailsRequest } from "./embedded-card";
import { BackButton } from "./back-button";
import { controlsFor, withNeededControls, withUpkeep } from "./controls";
import type { PopupTarget } from "./controller";
import { frameStyles } from "./frame-styles";
import { ListedHints } from "./listed-hints";
import type { PopupEditor } from "./editor/popup-editor";

/** What opens the home, lets water or gas flow, or wakes everybody; never with one tap. */
const ASKING_DOMAINS = ["lock", "valve", "siren", "alarm_control_panel"];
/** What a tag or a phone measures of the air or of itself, and nothing of who carries it. */
const OF_NOBODY = [
  ...["temperature", "humidity", "atmospheric_pressure"],
  ...["data_size", "signal_strength", "voltage"],
];
/** Who opens one of these wants to read what it says, not to operate the device. */
const WITHOUT_KEYS = ["update", "event"];

/** Whether it is a cover that lets somebody in, such as a garage door. */
function isGate(hass: HomeAssistant, id: string): boolean {
  const state = hass.states[id];
  return state !== undefined && isEntrance(state);
}

/** Whether it is a button that our popup asks for first, such as one that restarts the device. */
function isRiskyButton(hass: HomeAssistant, id: string): boolean {
  const state = hass.states[id];
  return (
    ["button", "input_button"].includes(domainOf(id)) &&
    state !== undefined &&
    asksToPress(hass, state)
  );
}

/** Whether it is a switch that our popup asks for first, such as one that starts an engine. */
function isRiskySwitch(hass: HomeAssistant, id: string): boolean {
  const state = hass.states[id];
  // Also while it is on, so that it stays where it is when it is switched off.
  return state !== undefined && asksToSwitchOn(hass, { ...state, state: "off" });
}

/** Whether it is a list that our popup asks about, such as one that stops a program. */
const isRiskyChoice = (hass: HomeAssistant, id: string): boolean =>
  hass.states[id] !== undefined && hasRiskyOption(hass, hass.states[id]);

const keyPad = (hass: HomeAssistant, keys: string[]): TemplateResult =>
  html`<fh-key-controls .hass=${hass} .entity=${keys[0]!} .keys=${keys}></fh-key-controls>`;

/** The sections with something to press or to set. */
const OPERATING: PopupSection[] = ["controls", "members", "upkeep"];

/** The one popup of the dashboard. Its frame is the same for every content, also for your own. */
export class FullHousePopup extends LitElement {
  static override properties = {
    hass: { attribute: false },
    stack: { state: true },
    isEditing: { state: true },
    showingAll: { state: true },
  };

  static override styles = [
    frameStyles,
    css`
      .circle {
        display: grid;
        place-items: center;
        flex: none;
        width: 48px;
        height: 48px;
        border-radius: var(--fh-radius-icon);
        --mdc-icon-size: 24px;
        color: var(--fh-text-soft);
        background: var(--fh-control);
        transition: color 0.2s;
      }
      .circle.active {
        color: var(--fh-on-accent);
        background: var(--fh-icon-on);
      }
      .label {
        font-size: 14px;
        text-wrap: balance;
        color: var(--fh-text-soft);
      }
      /* Where a tap switches the device, its state changes and must not add a line. */
      .titles:is(.steady, :has(+ fh-switch)) .label {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      /*
       * What a lamp with a switch can say is too long for one line on a phone, and only this place
       * has the full text. So its space is always there.
       */
      .titles.roomy .label {
        display: grid;
        white-space: normal;
      }
      .roomy .label > * {
        grid-area: 1 / 1;
      }
      .roomy .label > [data-text]::after {
        content: attr(data-text);
        visibility: hidden;
      }
      .foot {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 0 8px;
      }
      .quiet {
        padding: 0 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        color: var(--fh-text-soft);
        background: none;
        --mdc-icon-size: 18px;
      }
      section {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 10px;
      }
      section:has(> [hidden]:last-child) {
        display: none;
      }
      /* Its height is not known yet; what follows would jump from under a finger. */
      section:has(> [loading]) ~ * {
        visibility: hidden;
      }
      h3 {
        margin: 0 2px;
        font-size: 17px;
        font-weight: 600;
      }
      .text {
        padding: 16px 18px;
        border-radius: var(--fh-radius);
        background: var(--fh-surface);
        box-shadow: var(--fh-shadow);
        font-size: 14px;
        line-height: 1.5;
        white-space: pre-line;
      }
      dl {
        display: grid;
        gap: 14px;
        margin: 0;
      }
      dl.text {
        white-space: normal;
      }
      dt {
        color: var(--fh-text-soft);
      }
      /* As the calendar has it, with its lines; a long address breaks anywhere. */
      dd {
        margin: 0;
        font-size: 16px;
        line-height: 1.4;
        overflow-wrap: anywhere;
        white-space: pre-line;
      }
      /* The buttons of the editor stick to the bottom edge and bring their own space. */
      .body.editing {
        padding-bottom: 0;
      }
      ${deviceListStyles}
    `,
  ];

  declare hass: HomeAssistant | undefined;
  declare stack: PopupTarget[];
  declare isEditing: boolean;
  /** The entities in whose popups everything of the device is shown. */
  declare showingAll: string[];

  private dashboard: FullHouseConfig = EMPTY_CONFIG;
  private readonly backButton = new BackButton(() => this.goBack());
  private path = "";
  /** Where to save, even if the page behind the popup changes. */
  private urlPath: string | null = null;
  private stopListening: (() => void) | undefined;
  /** The readings each device had when it was opened; their rows stay when one drops out. */
  private readonly readings = new Map<string, string[]>();
  /**
   * Whether a part was due when the popup of the device was opened. Then its upkeep is shown whatever
   * sections were saved, and it stays when the part is reset.
   */
  private readonly wasDue = new Map<string, boolean>();
  /** The devices whose upkeep has had lines; its heading stays when their sensors drop out. */
  private readonly withLines = new Set<string>();
  /** The hints this popup has listed; they keep their places, also after a look at a device. */
  private readonly hints = new ListedHints();
  /** For the next event of the moment area. */
  private readonly events = new Subscription(this, watchEvents, (hass) => this.calendars(hass));
  /** Only for the list of people, which says where each of them is. */
  private readonly presence = new PresenceCheck(this, (hass) => {
    const target = this.stack.at(-1);
    return target && "people" in target
      ? sourcesToCheck(shownPersons(discoveryFor(hass, this.dashboard)))
      : [];
  });
  /** Whether the popup closes the dialog itself; any other close is only a request. */
  private isClosing = false;
  private readonly lampValues = new LampValueUpdates(
    this,
    () => !!this.hass && Object.keys(this.home(this.hass).lightPairs).length > 0,
  );

  constructor() {
    super();
    this.stack = [];
    this.isEditing = false;
    this.showingAll = [];
    // The times of the moment area change without a new state.
    new EveryMinute(this);
    new ReportWatch(this, (hass) =>
      dangerTellers(this.home(hass), discoveryFor(hass, this.dashboard)),
    );
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.path = window.location.pathname;
    this.urlPath = currentUrlPath();
    this.stopListening = onDashboardAnswer(() => this.requestUpdate());
    window.addEventListener("location-changed", this.onNavigate);
    void this.backButton.enter();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopListening?.();
    window.removeEventListener("location-changed", this.onNavigate);
    void this.backButton.leave();
  }

  private home(hass: HomeAssistant): Home {
    return homeOf(hass, this.dashboard);
  }

  private stateOf(hass: HomeAssistant, entityId: string): ShownState | undefined {
    return shownState(hass, this.home(hass), entityId);
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("hass") && this.hass) receiveStates(this.hass, this.home(this.hass).lightPairs);
  }

  open(dashboard: FullHouseConfig, target: PopupTarget): void {
    this.dashboard = dashboard;
    this.stack = [...this.stack, target];
  }

  close(): void {
    this.isClosing = true;
    this.renderRoot.querySelector("dialog")?.close();
  }

  /** A card inside the popup has opened another page. */
  private readonly onNavigate = (): void => {
    if (window.location.pathname === this.path) return;
    if (this.canLeaveEditor()) this.close();
    else this.backButton.mark();
  };

  /** One level up: out of the editor, to the popup before, or out of the popup. */
  private goBack(): void {
    if (!this.canLeaveEditor()) this.backButton.mark();
    else if (this.isEditing || this.stack.length > 1) {
      if (this.isEditing) this.isEditing = false;
      else this.stack = this.stack.slice(0, -1);
      this.backButton.mark();
    } else this.close();
  }

  /** Escape, and on Android the back gesture, which reaches an open dialog this way. */
  private onCancel(event: Event): void {
    if (event.target !== event.currentTarget) return;
    if (!this.isEditing && this.stack.length === 1) return;
    event.preventDefault();
    this.goBack();
  }

  /** Whether the popup in front shows a device without anything to press or to set. */
  private get isReadOnly(): boolean {
    const target = this.stack.at(-1);
    return !!target && "entityId" in target && target.isReadOnly === true;
  }

  /** A card in the popup asks for an entity, which is shown one level deeper. */
  private onDetailsRequest(event: Event): void {
    const entityId = takeDetailsRequest(event);
    const { hass } = this;
    const target = this.stack.at(-1);
    if (!entityId || !hass || this.isEditing) return;
    const shown = (id: string): string => shownId(this.home(hass), id);
    if (target && "entityId" in target && shown(target.entityId) === shown(entityId)) return;
    this.openEntity(entityId, this.isReadOnly);
  }

  private openEntity(entityId: string, isReadOnly: boolean): void {
    this.open(this.dashboard, { entityId, ...(isReadOnly && { isReadOnly }) });
  }

  private requestClose(): void {
    if (this.canLeaveEditor()) this.close();
  }

  /** Asks in the editor first when changes would be lost. */
  private canLeaveEditor(): boolean {
    const editor = this.renderRoot.querySelector<PopupEditor>("fh-popup-editor");
    if (!editor?.isDirty) return true;
    editor.isAsking = true;
    return false;
  }

  protected override updated(changed: PropertyValues): void {
    const dialog = this.renderRoot.querySelector("dialog");
    if (dialog && !dialog.open) dialog.showModal();
    if (!changed.has("stack") && !changed.has("isEditing")) return;
    this.renderRoot.querySelector(".body")?.scrollTo({ top: 0 });
    this.renderRoot.querySelector("h2")?.focus();
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass } = this;
    const target = this.stack[this.stack.length - 1];
    if (!hass || !target) return nothing;
    return html`<dialog
      aria-labelledby="title"
      style=${this.accent(hass, target)}
      @close=${this.onClose}
      @cancel=${this.onCancel}
      @click=${(event: Event) => {
        // While editing, a drag may end beside the popup.
        if (event.target === event.currentTarget && !this.isEditing) this.close();
      }}
      @hass-more-info=${this.onDetailsRequest}
      @hass-action=${this.onDetailsRequest}
    >
      ${this.view(hass, target)}
    </dialog>`;
  }

  private view(hass: HomeAssistant, target: PopupTarget): TemplateResult {
    if ("entityId" in target) return this.entity(hass, shownId(this.home(hass), target.entityId));
    if ("hints" in target) return this.allHints(hass);
    if ("people" in target) return this.people(hass);
    if ("event" in target) return this.event(hass, target.event);
    if ("readings" in target) return this.told(hass, target);
    return "moment" in target ? this.moment(hass, target) : this.list(hass, target);
  }

  /** The colour the card of the device has; the popup is solid, so all styles need the same contrast. */
  private accent(hass: HomeAssistant, target: PopupTarget): string {
    const [style, mode] = [styleOf(this.dashboard), modeOf(hass)];
    if ("hints" in target) return warningStyle(style === "sky" ? SOLID_STYLE : style, mode);
    // The moment area and an event stand for no device, and what one tells is never "on".
    if (
      isPlain(style) ||
      "moment" in target ||
      "event" in target ||
      "readings" in target ||
      "people" in target
    )
      return "";
    if (!("entityId" in target))
      return accentStyle(target.kind && KINDS[target.kind][mode], style, mode, {
        ground: "popup",
        isLight: target.kind === "light",
      });
    const room = roomOf(hass, this.home(hass), target.entityId);
    const state = this.stateOf(hass, target.entityId);
    const machine = this.machine(hass, target.entityId);
    const color = machine
      ? machineColor(machineOf(hass, machine, new Date()), state, style, mode, room)
      : deviceColor(state, style, mode, room);
    return accentStyle(color, style, mode, {
      ground: "popup",
      isLight: !machine && isLight(state),
    });
  }

  private machine(hass: HomeAssistant, entityId: string): Rated | undefined {
    return machineFor(discoveryFor(hass, this.dashboard), entityId);
  }

  private upkeep(hass: HomeAssistant, entityId: string): Upkeep | undefined {
    return upkeepOf(hass, this.dashboard, discoveryFor(hass, this.dashboard), entityId);
  }

  /** A vacuum of whose parts nothing is known has no lines, so it needs no heading either. */
  private hasUpkeepLines(hass: HomeAssistant, entityId: string): boolean {
    const upkeep = this.upkeep(hass, entityId);
    if (!upkeep) return false;
    if (upkeep.keepsUnknownParts || partLevels(hass, upkeep).length > 0)
      this.withLines.add(entityId);
    return this.withLines.has(entityId);
  }

  private sections(hass: HomeAssistant, entityId: string, saved: PopupSection[]): PopupSection[] {
    // The controls of an event press nothing, they say what happened.
    const isTold = domainOf(entityId) === "event";
    if (this.isReadOnly)
      return saved.filter(
        (section) => !OPERATING.includes(section) || (isTold && section === "controls"),
      );
    const sections = withNeededControls(hass, entityId, this.dashboard, saved);
    const isDue =
      this.wasDue.get(entityId) ??
      hasDuePart(hass, this.dashboard, discoveryFor(hass, this.dashboard), entityId);
    this.wasDue.set(entityId, isDue);
    return isDue ? withUpkeep(sections) : sections;
  }

  /** Whether a switch probably gives a machine its power; its controls ask before they cut it off. */
  private isSocket(hass: HomeAssistant, entityId: string): boolean {
    return discoveryFor(hass, this.dashboard).sockets.has(entityId);
  }

  private onClose(event: Event): void {
    if (event.target !== event.currentTarget) return;
    // The browser lets us prevent a close by Escape or the back gesture only once in a while.
    if (!this.isClosing && (this.isEditing || this.stack.length > 1)) {
      (event.currentTarget as HTMLDialogElement).showModal();
      this.renderRoot.querySelector("h2")?.focus();
      this.goBack();
      return;
    }
    this.stack = [];
    this.isEditing = false;
    this.remove();
  }

  private header(
    hass: HomeAssistant,
    title: string,
    label: string,
    circle: TemplateResult,
    entityId?: string,
    /** The longest text the label can have, where that is known and needs its space. */
    longest?: string,
  ): TemplateResult {
    const isSocket = entityId !== undefined && this.isSocket(hass, entityId);
    // Their state changes while the popup is open, and must not move what is below.
    const isSteady = isSocket || (entityId !== undefined && !!this.machine(hass, entityId));
    const toggle =
      entityId && !isSocket && !this.isEditing && !this.isReadOnly
        ? deviceSwitch(hass, this.stateOf(hass, entityId), title)
        : nothing;
    return html`<header>
      ${
        this.stack.length > 1 || this.isEditing
          ? html`<button class="tool" aria-label=${t(hass, "back")} @click=${this.goBack}>
              <ha-icon icon="mdi:arrow-left"></ha-icon>
            </button>`
          : nothing
      }
      ${circle}
      <div class="titles ${isSteady ? "steady" : ""} ${longest ? "roomy" : ""}">
        <h2 id="title" tabindex="-1">${title}</h2>
        ${
          longest
            ? html`<div class="label">
                <span>${label}</span><span aria-hidden="true" data-text=${longest}></span>
              </div>`
            : label
              ? html`<div class="label">${label}</div>`
              : nothing
        }
      </div>
      ${toggle}
      <button class="tool" aria-label=${t(hass, "close")} @click=${this.requestClose}>
        <ha-icon icon="mdi:close"></ha-icon>
      </button>
    </header>`;
  }

  /** Home Assistant's own dialog; it opens from the page, because this popup is gone by then. */
  private async showDetails(entityId: string): Promise<void> {
    const root = document.querySelector("home-assistant");
    this.close();
    await this.backButton.leave();
    root?.dispatchEvent(
      new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }),
    );
  }

  private allHints(hass: HomeAssistant): TemplateResult {
    const own = this.dashboard === EMPTY_CONFIG ? undefined : this.dashboard;
    // The card that opened it may not have known the settings yet.
    const answer = own && isGenerated(own) ? undefined : shownDashboard(hass, this.urlPath);
    const config = (answer ? configFor(own, answer) : own) ?? EMPTY_CONFIG;
    const isPending = answer === "pending";
    const [home, discovery] = [homeOf(hass, config), discoveryFor(hass, config)];
    const all = hintsOf({ hass, config, home, discovery, now: new Date() });
    const current = isPending ? dangersAmong(all) : all;
    const { length: count } = current;
    const isCounted = count > 0 && !isPending;
    const title = isCounted ? t(hass, "count_hints", { count }) : t(hass, "chip_hints");
    const circle = html`<span class="circle">
      <ha-icon icon="mdi:bell-alert-outline"></ha-icon>
    </span>`;
    return html`${this.header(hass, title, "", circle)}
      <div class="body">
        <fh-hint-list
          .hass=${hass}
          .hints=${this.hints.update(hass, current)}
          .isPending=${isPending}
          .open=${(entityId: string) => this.open(config, { entityId })}
        ></fh-hint-list>
      </div>`;
  }

  /** Where everybody is, and below them the vehicles and animals. */
  private people(hass: HomeAssistant): TemplateResult {
    const discovery = discoveryFor(hass, this.dashboard);
    const everyone = everybodyIn(hass, discovery, this.presence.checks);
    const circle = html`<span class="circle">
      <ha-icon icon="mdi:account-multiple-outline"></ha-icon>
    </span>`;
    return html`${this.header(hass, t(hass, "people"), "", circle)}
      <div class="body">
        <fh-reading-list
          .hass=${hass}
          .lines=${[...peopleLines(hass, everyone), ...companionLines(hass, discovery)]}
          .open=${(entityId: string) => this.openEntity(entityId, false)}
        ></fh-reading-list>
      </div>`;
  }

  /** Whether everybody in the home would read here where a vehicle or an animal is. */
  private hidesPlace(hass: HomeAssistant, entityId: string): boolean {
    return hidesPlace(hass, discoveryFor(hass, this.dashboard), entityId);
  }

  /** The calendars to ask: only those of a shown moment area that names the next event. */
  private calendars(hass: HomeAssistant): string[] | undefined {
    const target = this.stack[this.stack.length - 1];
    const isWanted = !!target && "moment" in target && !!target.moment.tiles?.includes("events");
    // Without any before, there is nothing to end either.
    if (!isWanted) return this.events.known ? [] : undefined;
    const { rated } = discoveryFor(hass, this.dashboard);
    return todaySources(rated, this.dashboard.topics)?.calendars ?? [];
  }

  private moment(
    hass: HomeAssistant,
    { title, icon, moment }: Extract<PopupTarget, { moment: MomentContent }>,
  ): TemplateResult {
    const circle = html`<span class="circle">
      <ha-icon .icon=${icon}></ha-icon>
    </span>`;
    return html`${this.header(hass, title, "", circle)}
      <div class="body">
        <fh-moment-content
          .hass=${hass}
          .dashboard=${this.dashboard}
          .tiles=${moment.tiles && this.tilesNow(hass, moment.tiles)}
          .cards=${moment.cards}
          .popup=${(target: PopupTarget) => this.open(this.dashboard, target)}
        ></fh-moment-content>
      </div>`;
  }

  /** Made anew at each update, so that states and times stay current. */
  private tilesNow(hass: HomeAssistant, items: MomentItem[]): MomentTile[] {
    const config = this.dashboard;
    return momentTiles(items, {
      hass,
      config,
      home: this.home(hass),
      discovery: discoveryFor(hass, config),
      events: this.events.known ?? { state: "loading", events: [] },
      now: new Date(),
      hasPage: (path) => this.hasPage(hass, path),
    });
  }

  /** Whether a link may lead to a page, as on the cards: not where it is known to be gone. */
  private hasPage(hass: HomeAssistant, path: string): boolean {
    if (isGenerated(this.dashboard)) return true;
    const answer = shownDashboard(hass, this.urlPath);
    return typeof answer !== "object" || answer.hasPage(path);
  }

  /** Everything comes from outside, so it is text only: no HTML and no links. */
  private event(hass: HomeAssistant, event: CalendarEvent): TemplateResult {
    const { title, calendar, location, description } = event;
    const facts: [LocaleKey, string | undefined][] = [
      ["event_when", datesOfEvent(hass, event).join("\n")],
      ["event_calendar", friendlyName(hass.states[calendar], calendar)],
      ["event_place", location],
      ["event_description", description],
    ];
    const circle = html`<span class="circle">
      <ha-icon icon="mdi:calendar-outline"></ha-icon>
    </span>`;
    return html`${this.header(hass, title, "", circle)}
      <div class="body">
        <dl class="text">
          ${facts.map(([caption, text]) =>
            text
              ? html`<div>
                  <dt>${t(hass, caption)}</dt>
                  <dd>${text}</dd>
                </div>`
              : nothing,
          )}
        </dl>
      </div>`;
  }

  /**
   * What the rest of a device keeps to somebody: what a phone knows of its owner, and what a scale
   * weighed. A vehicle moves as well, but has a rule of its own.
   */
  private secretsBeside(hass: HomeAssistant, entityId?: string): (id: string) => boolean {
    if (!entityId || trackedDevice(hass, entityId)) return () => false;
    const isCarried = carriedSecrets(hass, entityId);
    const isWeight = weightsIn(hass, discoveryFor(hass, this.dashboard), entityId);
    return (id) => isCarried(id) || (id !== entityId && isWeight(id));
  }

  /** What a device tells, or one value of each of several; the history of each is one tap away. */
  private told(
    hass: HomeAssistant,
    { title, icon, readings }: Extract<PopupTarget, { readings: string[] }>,
  ): TemplateResult {
    const [first] = readings;
    // Without a device, each stands for itself.
    const isOneDevice =
      new Set(readings.map((id) => hass.entities[id]?.device_id ?? id)).size === 1;
    const more = isOneDevice && first ? deviceEntities(hass, first, this.dashboard.hide) : [];
    const discovery = discoveryFor(hass, this.dashboard);
    const ids = new Set([...readings, ...more.filter(onlyTells)]);
    const isSecret = this.secretsBeside(hass, first);
    const told = [...ids].filter(
      (id) => !this.hidesPlace(hass, id) && !isHiddenValue(hass, discovery, id) && !isSecret(id),
    );
    const lines = told.map((entity) => ({
      entity,
      name: isOneDevice ? nameOnDevice(hass, entity) : nameOfDevice(hass, entity),
      text: stateText(hass, hass.states[entity]),
      icon: this.iconOf(hass, hass.states[entity]),
    }));
    const circle = html`<span class="circle"><ha-icon .icon=${icon}></ha-icon></span>`;
    return html`${this.header(hass, title, "", circle)}
      <div class="body">
        <fh-reading-list
          .hass=${hass}
          .lines=${lines}
          .open=${(entityId: string) => this.openEntity(entityId, true)}
        ></fh-reading-list>
        ${isOneDevice && first && !this.hidesPlace(hass, first) ? html`<div class="foot">${this.detailsButton(hass, first)}</div>` : nothing}
      </div>`;
  }

  /** What can be operated keeps the icon of its tile. */
  private iconOf(hass: HomeAssistant, state: HassEntityState | undefined): string {
    if (!state || !onlyTells(state.entity_id)) return lookOf(state).icon;
    return iconOfEntity(hass, state, this.onIcons);
  }

  private readonly onIcons = (): void => this.requestUpdate();

  private detailsButton(hass: HomeAssistant, entityId: string): TemplateResult {
    return html`<button class="wide quiet details" @click=${() => void this.showDetails(entityId)}>
      <ha-icon icon="mdi:information-outline"></ha-icon>${t(hass, "more")}
    </button>`;
  }

  private list(
    hass: HomeAssistant,
    target: Extract<PopupTarget, { entities: string[] }>,
  ): TemplateResult {
    const isColored = target.kind !== undefined && !isPlain(styleOf(this.dashboard));
    const circle = html`<span class="circle ${isColored ? "active" : ""}">
      <ha-icon .icon=${target.icon}></ha-icon>
    </span>`;
    return html`${this.header(hass, target.title, String(target.entities.length), circle)}
      <div class="body">
        ${
          target.groups
            ? target.groups.map(({ title, entities }) =>
                this.block(title, this.entityCards(entities, { countsLights: true })),
              )
            : html`<section>${this.entityCards(target.entities, { fullName: true })}</section>`
        }
        ${
          target.allOff
            ? html`<button
                class="wide"
                @click=${() => {
                  switchAllOff(hass, this.home(hass), target.entities);
                  this.close();
                }}
              >
                ${t(hass, "all_lights_off")}
              </button>`
            : nothing
        }
      </div>`;
  }

  /**
   * Whether the opened value itself is kept to somebody. Cards and lists leave it out, so this only
   * closes a way here that one of them forgot. What a tag or a phone measures, such as a temperature
   * or its storage, stays open where somebody put it.
   */
  private isKept(hass: HomeAssistant, entityId: string): boolean {
    return (
      isHiddenValue(hass, discoveryFor(hass, this.dashboard), entityId) ||
      (this.secretsBeside(hass, entityId)(entityId) &&
        !OF_NOBODY.includes(String(hass.states[entityId]?.attributes.device_class ?? "")))
    );
  }

  private entity(hass: HomeAssistant, entityId: string): TemplateResult {
    if (this.isKept(hass, entityId)) {
      const circle = html`<span class="circle"
        ><ha-icon icon="mdi:eye-off-outline"></ha-icon
      ></span>`;
      return this.header(hass, nameOfDevice(hass, entityId), "", circle);
    }
    const state = this.stateOf(hass, entityId);
    const popup = resolvePopup(entityId, this.dashboard.popups);
    const machine = this.machine(hass, entityId);
    const now = new Date();
    const view = machine && machineOf(hass, machine, now);
    const partsOnly = partsOnlyOf(discoveryFor(hass, this.dashboard), entityId);
    const isOn = machine ? isBusy(hass, machine, now) : !partsOnly && isActive(state);
    const companion = companionWith(hass, discoveryFor(hass, this.dashboard), entityId);
    const isCompanion = companion?.id === entityId;
    const icon = isCompanion
      ? COMPANION_ICONS[companion.kind]
      : partsOnly
        ? iconOfParts(state)
        : (view?.icon ?? this.iconOf(hass, state));
    const circle = html`<span class="circle ${isOn ? "active" : ""}">
      <ha-icon .icon=${popup.icon ?? icon}></ha-icon>
    </span>`;
    const room = roomOf(hass, this.home(hass), entityId)?.name;
    const keys = this.keys(hass, entityId);
    const isPad = keys.includes(entityId);
    const name =
      partsOnly || isPad || isCompanion
        ? nameOfDevice(hass, entityId)
        : (view?.name ?? friendlyName(state, entityId));
    const title = popup.title ?? nameInRoom(name, room);
    // The level of one part says nothing about the device.
    const stateId = partsOnly ? partsOnly.state : isPad ? lastPressed(hass, keys) : entityId;
    const isPlace = this.hidesPlace(hass, entityId);
    const stated = isPlace
      ? domainOf(entityId) === "device_tracker" && companionText(hass, entityId)
      : stateId && stateText(hass, this.stateOf(hass, stateId));
    const labelWith = (text: string | false | undefined): string =>
      [room, text].filter(Boolean).join(" · ");
    const longest = state?.lamp && labelWith(t(hass, "lamp_not_reachable"));
    const sections = this.sections(hass, entityId, popup.sections);
    return html`${this.header(hass, title, labelWith(stated), circle, entityId, longest)}
    ${keyed(
      entityId,
      html`<div class="body ${this.isEditing ? "editing" : ""}">
        ${this.isEditing ? this.editor(entityId) : this.content(hass, entityId, sections)}
      </div>`,
    )}`;
  }

  private content(hass: HomeAssistant, entityId: string, sections: PopupSection[]): TemplateResult {
    return html`${sections.map((section) => this.section(hass, entityId, section, sections))}
      <div class="foot">
        ${
          hass.user?.is_admin && this.canSavePopups(hass)
            ? html`<button class="wide quiet edit" @click=${() => (this.isEditing = true)}>
                <ha-icon icon="mdi:tune-variant"></ha-icon>${t(hass, "edit_popup")}
              </button>`
            : nothing
        }
        ${
          // Home Assistant's own dialog has a map.
          this.hidesPlace(hass, entityId) ? nothing : this.detailsButton(hass, entityId)
        }
      </div>`;
  }

  /** Offered until the dashboard is known to be one that does not take them. */
  private canSavePopups(hass: HomeAssistant): boolean {
    const shown = shownDashboard(hass, this.urlPath);
    return typeof shown !== "object" || shown.canSavePopups;
  }

  private editor(entityId: string): TemplateResult {
    return html`<fh-popup-editor
      .hass=${this.hass}
      .dashboard=${this.dashboard}
      .entity=${entityId}
      .urlPath=${this.urlPath}
      @fh-editor-close=${(event: CustomEvent<{ dashboard?: FullHouseConfig }>) => {
        this.dashboard = event.detail.dashboard ?? this.dashboard;
        this.isEditing = false;
      }}
    ></fh-popup-editor>`;
  }

  /** The lights that a group stands for, in its room or in the list of what no room shows. */
  private singleLights(hass: HomeAssistant, group: string): string[] {
    const home = this.home(hass);
    const room = home.rooms.find(({ lightMembers }) => group in lightMembers);
    if (room) return room.lightMembers[group]!;
    const { unassigned } = discoveryFor(hass, this.dashboard).layout;
    return looseMembers(hass, home, unassigned.entities, group);
  }

  private section(
    hass: HomeAssistant,
    entityId: string,
    section: PopupSection,
    all: PopupSection[],
  ): TemplateResult | typeof nothing {
    if (section === "controls") return this.controls(hass, entityId);
    if (section === "members") {
      const members = this.singleLights(hass, entityId);
      return members.length === 0
        ? nothing
        : this.block(t(hass, "single_lights"), this.entityCards(members));
    }
    if (section === "upkeep")
      return this.hasUpkeepLines(hass, entityId)
        ? this.block(
            t(hass, "upkeep"),
            html`<fh-upkeep-controls
              .hass=${hass}
              .entity=${entityId}
              .dashboard=${this.dashboard}
            ></fh-upkeep-controls>`,
          )
        : nothing;
    if (section === "device") {
      return this.ofDevice(hass, entityId, this.others(hass, entityId, all));
    }
    if (section === "history") {
      // Its texts or places of the last day would stand there.
      if (isSecret(hass.states[entityId]) || this.hidesPlace(hass, entityId)) return nothing;
      const isOfPart = partsOnlyOf(discoveryFor(hass, this.dashboard), entityId);
      const title = [t(hass, "history"), isOfPart && nameOnDevice(hass, entityId)];
      return this.block(
        title.filter(Boolean).join(" · "),
        this.card({ type: "history-graph", hours_to_show: 24, entities: [entityId] }),
      );
    }
    if (section.type === "cards")
      return this.block(
        section.title,
        section.cards.map((config) => this.card(config)),
      );
    if (section.type === "entities")
      return this.block(
        section.title,
        this.entityCards(section.entities.map(entityIdOf), { fullName: true }),
      );
    return this.block(section.title, html`<div class="text">${section.text}</div>`);
  }

  /** What else the device offers, calm at first; one button shows the rest below. */
  private ofDevice(
    hass: HomeAssistant,
    entityId: string,
    { listed, rest }: Offered,
  ): TemplateResult | typeof nothing {
    const all = this.keys(hass, entityId);
    const keys = all.includes(entityId) ? [] : all;
    if (listed.length + rest.length + keys.length === 0) return nothing;
    const isOpen = this.showingAll.includes(entityId);
    const toggle = (): void => {
      this.showingAll = isOpen
        ? this.showingAll.filter((id) => id !== entityId)
        : [...this.showingAll, entityId];
    };
    return this.block(
      t(hass, "also_on_device"),
      html`${keys.length > 0 ? keyPad(hass, keys) : nothing} ${this.rowsOf(hass, entityId, listed)}
      ${
        rest.length > 0
          ? html`<button class="wide quiet all" aria-expanded=${isOpen} @click=${toggle}>
              <ha-icon .icon=${isOpen ? "mdi:chevron-up" : "mdi:chevron-down"}></ha-icon
              >${t(hass, isOpen ? "show_less" : "show_all")}
            </button>`
          : nothing
      }
      ${isOpen ? this.rowsOf(hass, entityId, rest) : nothing}`,
    );
  }

  private rowsOf(hass: HomeAssistant, entityId: string, ids: string[]): TemplateResult {
    const isKnown = presetOf(hass, entityId, this.dashboard.hide) !== undefined;
    const isVehicle = trackedDevice(hass, entityId)?.kind === "vehicle";
    // Home Assistant's own row would unlock, or switch a machine off, with one tap; our card leads
    // to the popup, which asks. Its row for a secret text would also hold that text.
    const asks = (id: string): boolean =>
      ASKING_DOMAINS.includes(domainOf(id)) ||
      // One tap would open the boot, and the climate has controls of our own.
      (isVehicle && ["cover", "climate"].includes(domainOf(id))) ||
      isGate(hass, id) ||
      isSecret(hass.states[id]) ||
      this.isSocket(hass, id) ||
      isRiskyButton(hass, id) ||
      isRiskySwitch(hass, id) ||
      isRiskyChoice(hass, id);
    const rows = ids.filter((id) => !asks(id));
    return html`${this.entityCards(ids.filter(asks))}
    ${
      rows.length > 0
        ? this.card({
            type: "entities",
            entities: isKnown
              ? rows.map((entity) => ({ entity, name: nameOnDevice(hass, entity) }))
              : rows,
            show_header_toggle: false,
          })
        : nothing
    }`;
  }

  /** The buttons of a device that stand side by side; where nothing can be pressed, there are none. */
  private keys(hass: HomeAssistant, entityId: string): string[] {
    const isApart = WITHOUT_KEYS.includes(domainOf(entityId));
    return this.isReadOnly || isApart
      ? []
      : keysOf(hass, entityId, this.dashboard.hide?.map(entityIdOf));
  }

  /** What else the device offers: the readings that matter first if they are known. */
  private others(hass: HomeAssistant, entityId: string, sections: PopupSection[]): Offered {
    const { hide } = this.dashboard;
    const preset = presetOf(hass, entityId, hide);
    const upkeep = this.upkeep(hass, entityId);
    const hasControls = sections.includes("controls");
    const hasUpkeep = sections.includes("upkeep");
    const readings = hasControls && hasUpkeep ? readingsOf(preset) : undefined;
    const machine = this.machine(hass, entityId);
    const shown = [
      ...(hasControls ? (preset?.controls ?? machine?.entities ?? []) : []),
      ...(hasUpkeep && upkeep ? inUpkeep(upkeep) : []),
    ];
    const parts = partsOfLight(this.home(hass), entityId).filter((id) => id !== undefined);
    const all = new Set(parts.flatMap((id) => deviceEntities(hass, id, hide, true)));
    const keys = this.keys(hass, entityId);
    const tracked = trackedDevice(hass, entityId);
    const discovery = discoveryFor(hass, this.dashboard);
    const isSecret = this.secretsBeside(hass, entityId);
    const entries = [...all]
      .filter((id) => !shown.includes(id) && !parts.includes(id) && !keys.includes(id))
      .filter((id) => !this.isReadOnly || onlyTells(id))
      // A watch tells about one person, also where its battery or its position was opened.
      .filter((id) => !isHiddenValue(hass, discovery, id))
      .filter((id) => !isSecret(id))
      // Where a vehicle or an animal is stands nowhere but as "at home" or "away".
      .filter((id) => !this.hidesPlace(hass, id))
      .map((id) => hass.entities[id]!);
    const offered = everydayEntities(hass, entries);
    if (tracked?.kind === "vehicle") {
      const isFirst = (id: string): boolean => tracked.controls.includes(id);
      const moved = offered.rest.filter(isFirst);
      return {
        listed: [...offered.listed, ...moved],
        rest: offered.rest.filter((id) => !isFirst(id)),
      };
    }
    // Who opens a setting is among the settings already.
    const isSetting = hass.entities[entityId]?.entity_category === "config";
    if (isSetting && offered.listed.length === 0) return { listed: offered.rest, rest: [] };
    if (!readings) return offered;
    const known =
      this.readings.get(entityId) ??
      readings.filter(
        (id) => !isUnavailable(hass.states[id]) && !isHiddenValue(hass, discovery, id),
      );
    this.readings.set(entityId, known);
    const rest = [...offered.listed, ...offered.rest].filter((id) => !known.includes(id));
    return { listed: known, rest };
  }

  private controls(hass: HomeAssistant, entityId: string): TemplateResult | typeof nothing {
    if (domainOf(entityId) === "weather")
      return this.block(
        undefined,
        this.card({ type: "weather-forecast", entity: entityId, forecast_type: "daily" }),
      );
    const keys = this.keys(hass, entityId);
    if (keys.includes(entityId)) return this.block(undefined, keyPad(hass, keys));
    const controls = controlsFor(hass, entityId, this.dashboard);
    return controls === nothing ? nothing : this.block(undefined, controls);
  }

  private block(title: string | undefined, content: unknown): TemplateResult {
    return html`<section>${title ? html`<h3>${title}</h3>` : nothing}${content}</section>`;
  }

  private card(config: LovelaceCardConfig): TemplateResult {
    return html`<fh-embedded-card .hass=${this.hass} .config=${config}></fh-embedded-card>`;
  }

  private entityCards(
    entities: string[],
    { fullName = false, countsLights = false } = {},
  ): TemplateResult | typeof nothing {
    if (!this.hass || entities.length === 0) return nothing;
    const home = this.home(this.hass);
    const shown = withoutDoubles(home, entities);
    const lightCounts = countsLights ? lightsAfterGroups(home.rooms, shown) : undefined;
    return deviceList(this.hass, this.dashboard, shown, fullName, false, lightCounts);
  }
}
