import { css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import type { Discovery } from "../core/discovery/discovery";
import type { Layout, Tile } from "../core/discovery/layout";
import { fieldTileFor, type FieldTile } from "../core/discovery/field-topics";
import { EveryMinute } from "../core/every-minute";
import { offerHints } from "../core/hints-place";
import { lowBatteries, presenceSensors, type Room } from "../core/home-model";
import { languageOf, t, widestCount, type LocaleKey } from "../core/i18n";
import {
  formatDegrees,
  isActive,
  type KindName,
  reportedState,
  temperatureOf,
  weatherIcon,
  weatherText,
} from "../core/state";
import { discStyle, warningStyle } from "../core/accent";
import { ownGrounds } from "../core/background-paint";
import { checkOptions } from "../core/card-options";
import { entityIdSet } from "../core/config";
import { canSwitchMode, switchMode } from "../core/dark-mode";
import { CHIP_COLORS, isPlain, modeOf, styleOf } from "../core/tokens";
import { adaptFrame } from "../core/page";
import { navigate, TOPIC_PATHS } from "../core/navigate";
import { nameOfTopic } from "../core/page-names";
import type { SavedSettings } from "../core/saved-dashboard";
import { timeByClock, type TimeOfDay } from "../core/time-of-day";
import { besideDate } from "../core/topics/beside-date";
import { watchedDates } from "../core/topics/dates";
import { watchEvents } from "../core/topics/event-store";
import { dayOf, formatDay } from "../core/topics/events";
import {
  HISTORY_DAYS,
  everybodyIn,
  shownPersons,
  sourcesToCheck,
  sourcesToWatch,
  whoIsHome,
} from "../core/topics/presence";
import {
  dangersOf,
  dangerTellers,
  findingsOf,
  tellsDanger,
  unsureOpenings,
} from "../core/topics/security";
import { canHaveHints, watchedForHints } from "../core/topics/hints";
import { isFieldTopic, maySeeFieldTopic } from "../core/topics/field-pages";
import { fieldNeeds, watchedOfField } from "../core/topics/field-summary";
import { isTopic, summaryOf, TOPIC_LOOKS, untoldOf, type Untold } from "../core/topics/summary";
import { watchedIn } from "../core/topics/watched";
import { LIGHTS_ICON, litList, litNow } from "../core/topics/lit-now";
import { OPEN_ICON, openingsList, openNow } from "../core/topics/open-now";
import type { HomeAssistant } from "../core/types";
import type { PopupTarget } from "../popup/controller";
import { openSettings, updateSettings } from "../strategy/settings-dialog";
import { cardStyles, configElement, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { notice, noticeStyles } from "./notice";
import { PresenceCheck } from "./presence-check";
import { ReportWatch } from "./report-watch";
import { Subscription } from "./subscription";

/** "device" is what devices report for which there is no tile. */
export const HOME_CHIPS = [
  "weather",
  "hints",
  "problems",
  "lights",
  "openings",
  "device",
  "batteries",
  "all_good",
  "people",
] as const;
export const ROOM_CHIPS = ["temperature", "humidity", "presence"] as const;
/** What `hide_chips` takes. "dark_mode" was a chip once and is the round button beside the title. */
export const CHIPS = [...HOME_CHIPS, ...ROOM_CHIPS, "dark_mode"] as const;

export interface HeaderCardConfig extends FullHouseCardConfig {
  /** With a room: its name and climate. Without: the greeting and the state of the home. */
  room?: string;
  /** Replaces the greeting or the name of the room. */
  title?: string;
  hide_date?: boolean;
  /** Shows the next event beside the date, or how many tasks are open. */
  next_event?: boolean;
  hide_chips?: ChipName[];
}

export type ChipName = (typeof CHIPS)[number];

const GREETINGS: Record<TimeOfDay, LocaleKey> = {
  night: "good_night",
  morning: "good_morning",
  day: "good_afternoon",
  evening: "good_evening",
};

export const greetingKey = (hour: number): LocaleKey => GREETINGS[timeByClock(hour)];

interface Chip {
  name: ChipName;
  icon: string;
  isWarning?: boolean;
  text: string;
  target?: PopupTarget;
  /** Keeps the chip as wide as the longest of these lines would be. */
  widest?: string;
  /** Shows a zero and opens nothing. */
  isIdle?: boolean;
  /** Only keeps its space and shows nothing. */
  isReserved?: boolean;
}

const DISC_COLORS: Partial<Record<ChipName, { light: string; dark: string }>> = CHIP_COLORS;

/** The past of a source that can be believed. */
const STEADY = { changes: 0, days: HISTORY_DAYS };

const allGoodChip = (hass: HomeAssistant): Chip => ({
  name: "all_good",
  icon: "mdi:check-circle-outline",
  text: t(hass, "all_good"),
});

/** The width for every count with as many digits, whose form can be longer or shorter. */
const widestLike = (hass: HomeAssistant, text: LocaleKey, count: number): string =>
  widestCount(hass, text, 10 ** String(count).length - 1);

/** What the chips of the home report; danger and what is open come from the topic Security. */
interface Reports {
  problems: string[];
  openings: string[];
  batteries: string[];
  /** What no tile and no other chip says. */
  rest?: Chip;
  /** Whether nothing else is wrong, no topic has anything to report and nothing is out of reach. */
  isGoodButOpen: boolean;
  /** What can stand open, if one of it can be opened or closed from the dashboard. */
  operable?: Operable;
}

interface Operable {
  total: number;
  /** Those of which nobody knows whether they are closed. */
  silent: string[];
  /** Whether the chip for devices says that all of these cannot be reached. */
  isSilenceSaid: boolean;
  /** Whether a part of any cannot be reached, also of one that is open. */
  hasUnreachable: boolean;
}

/** The title of a view with chips that appear only when they have something to say, except for what can be operated. */
export class HeaderCard extends FullHouseCard<HeaderCardConfig> {
  static override styles = [
    cardStyles,
    noticeStyles,
    css`
      :host {
        position: relative;
        padding: 4px;
      }
      /*
       * Above the line of the date, whose area for a finger reaches up to the buttons. Only they
       * take a tap here, so that the area goes on beside them.
       */
      .top {
        position: relative;
        z-index: 1;
        pointer-events: none;
        container-type: inline-size;
        display: flex;
        align-items: flex-start;
        gap: 8px;
      }
      /* In the middle of the first line, without making it higher. */
      .round {
        flex: none;
        display: grid;
        place-items: center;
        width: 44px;
        height: 44px;
        margin: -5px 0;
        border-radius: 50%;
        pointer-events: auto;
        --mdc-icon-size: 20px;
      }
      h1 {
        flex: 1;
        min-width: 0;
        margin: 0;
        font-size: 30px;
        line-height: 1.15;
        font-weight: var(--fh-weight-title);
        letter-spacing: -0.025em;
        text-wrap: balance;
        /* A word that is longer than the line; one of usual length is never divided. */
        overflow-wrap: break-word;
        hyphens: auto;
        hyphenate-limit-chars: 11 4 4;
      }
      /* Where the buttons leave little space; the first line stays in their middle. */
      @container (max-width: 280px) {
        h1 {
          min-height: 34.5px;
          padding-top: 4px;
          font-size: 22px;
          line-height: 1.2;
        }
      }
      .date {
        margin-top: 6px;
      }
      /* As high as the date alone, so that nothing moves when an event comes or goes. */
      .date.with-more {
        position: relative;
        display: flex;
        align-items: center;
        gap: 2px;
        width: fit-content;
        max-width: 100%;
        height: 1.35em;
        overflow: visible;
        --mdc-icon-size: 18px;
      }
      /* The title of the event is last, so that only it is cut. */
      .date .line {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .date strong {
        font-weight: 600;
        color: var(--fh-text);
      }
      .date ha-icon {
        flex: none;
      }
      button.date::before {
        content: "";
        position: absolute;
        inset: -13px 0;
      }
      button.date:focus-visible {
        border-radius: 4px;
      }
      @media (hover: hover) {
        button.date:hover ha-icon {
          color: var(--fh-text);
        }
      }
      fh-hint-chip {
        margin-top: 16px;
      }
      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 16px;
      }
      fh-hint-chip + .chips {
        margin-top: 10px;
      }
      .chip {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        min-height: 40px;
        padding: 0 14px;
        border-radius: 99px;
        font-size: 14px;
        font-weight: 500;
        --mdc-icon-size: 18px;
      }
      /* A finger needs more room than the chip shows. */
      button.chip::before {
        content: "";
        position: absolute;
        inset: -2px 0;
      }
      .chip ha-icon {
        color: var(--fh-accent-text);
      }
      .chip:disabled,
      .chip:disabled ha-icon {
        color: var(--fh-text-soft);
        cursor: default;
      }
      .steady {
        display: inline-grid;
      }
      .steady::after {
        content: attr(data-widest);
        height: 0;
        overflow: hidden;
        visibility: hidden;
        white-space: pre;
      }
      .reserved {
        visibility: hidden;
      }
      .chip.warning ha-icon {
        color: color-mix(in srgb, var(--fh-warning), #fff var(--fh-tint-white));
      }
      .chip.warning.in-front-of-own ha-icon {
        color: var(--fh-warning-text);
      }
      /* The margins take back what the disc has more than the icon, so no chip grows. */
      .with-disc ha-icon {
        flex: none;
        display: grid;
        place-items: center;
        width: 28px;
        height: 28px;
        margin-inline: -8px -2px;
        border-radius: 50%;
        background-color: var(--fh-control);
      }
      .chip.warning.with-disc ha-icon {
        background-color: var(--fh-warning);
        color: var(--fh-on-warning);
      }
    `,
  ];

  private stopOffering: (() => void) | undefined;
  private restoreFrame: (() => void) | undefined;
  private readonly presence = new PresenceCheck(this, (hass) =>
    this.hasPeople ? sourcesToCheck(shownPersons(this.discovery(hass))) : [],
  );
  private readonly events = new Subscription(
    this,
    watchEvents,
    (hass) => this.today(hass)?.calendars ?? [],
  );

  constructor() {
    super();
    new EveryMinute(this);
    new ReportWatch(this, (hass) => dangerTellers(this.home(hass), this.discovery(hass)));
  }

  static getStubConfig(): object {
    return {};
  }

  static getConfigElement(): Promise<HTMLElement> {
    return configElement("header");
  }

  override setConfig(config: HeaderCardConfig): void {
    checkOptions(config, {
      room: "text",
      title: "text",
      hide_date: "flag",
      next_event: "flag",
      hide_chips: { listOf: CHIPS },
    });
    super.setConfig(config);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.adaptWhereOurs();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.leaveFrame();
    this.offerHints(false);
  }

  /** Runs for every new `hass`; the settings that its gear has opened get no other one. */
  override requestUpdate(name?: PropertyKey, old?: unknown): void {
    super.requestUpdate(name, old);
    if (name === "hass" && this.hass) updateSettings(this.hass);
  }

  protected override updated(changed: PropertyValues): void {
    if (changed.has("preview")) this.leaveFrame();
    this.adaptWhereOurs();
    this.offerHints(this.isConnected && this.hasHintChip);
  }

  /** Lets the other cards know, where nothing else tells them, that this header shows the hints. */
  private offerHints(isShown: boolean): void {
    if (isShown) this.stopOffering ??= offerHints(this);
    else {
      this.stopOffering?.();
      this.stopOffering = undefined;
    }
  }

  private leaveFrame(): void {
    this.restoreFrame?.();
    this.restoreFrame = undefined;
  }

  /** A dashboard of another kind keeps its own bar; without an answer this may be one. */
  private adaptWhereOurs(): void {
    if (!this.isConnected || this.restoreFrame) return;
    if (!this.ownDashboard) {
      const { answer } = this;
      if (typeof answer !== "object" || !answer.config) return;
    }
    this.restoreFrame = adaptFrame(this, { isEdited: this.preview });
  }

  /** Without any, only the title is left, which no state changes. */
  private get hasChips(): boolean {
    const { room, hide_chips } = this.config ?? {};
    return (room ? ROOM_CHIPS : HOME_CHIPS).some((name) => !hide_chips?.includes(name));
  }

  private get hasHintChip(): boolean {
    return !this.config?.room && !this.config?.hide_chips?.includes("hints");
  }

  protected override get areHintsShown(): boolean | undefined {
    return this.hasHintChip || super.areHintsShown;
  }

  /** Whether the chip for people can appear. */
  private get hasPeople(): boolean {
    return !this.config?.room && !this.config?.hide_chips?.includes("people");
  }

  /** The calendars and lists that count, where something may stand beside the date. */
  private today(hass: HomeAssistant): Layout["today"] {
    const { room, hide_date, next_event } = this.config ?? {};
    return next_event && !room && !hide_date ? this.discovery(hass).layout.today : undefined;
  }

  protected override watched(hass: HomeAssistant): string[] {
    const { calendars = [], lists = [] } = this.today(hass) ?? {};
    const dates = watchedDates(this.today(hass)?.collections);
    return [...calendars, ...lists, ...dates, ...this.watchedForChips(hass)];
  }

  private watchedForChips(hass: HomeAssistant): string[] {
    if (!this.hasChips) return [];
    const home = this.home(hass);
    const ids = home.rooms.flatMap((room) => [
      ...room.lights,
      ...room.openings,
      ...presenceSensors(room).flat(),
      ...[room.temperature, room.humidity].filter((id) => id !== undefined),
    ]);
    const own = [...ids, ...home.batteries, ...home.problems, home.weather ?? ""];
    if (this.config?.room) return own;
    const discovery = this.discovery(hass);
    return [
      ...own,
      ...watchedForHints(hass, home, discovery),
      ...watchedIn(hass, discovery.building),
      ...unsureOpenings(discovery),
      ...this.fieldTiles(hass).flatMap((tile) => watchedOfField(tile).needs),
      ...(this.hasPeople ? sourcesToWatch(shownPersons(discovery)) : []),
    ];
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass, config } = this;
    if (!hass || !config) return nothing;
    const area = config.room ? hass.areas[config.room] : undefined;
    if (config.room && !area) return notice(hass, "room_unknown");
    // None for an area without counted devices or one hidden in the settings.
    const room = this.home(hass).rooms.find((item) => item.id === config.room);
    const now = new Date();
    const greeting = t(hass, greetingKey(now.getHours()));
    const user = hass.user?.name?.split(" ")[0];
    const title =
      config.title || room?.name || area?.name || (user ? `${greeting}, ${user}` : greeting);
    let chips: Chip[] | undefined;
    if (!area && this.hasChips) chips = this.homeChips(hass);
    else if (room) chips = this.roomChips(hass, room);
    return html`<div class="top">
        <h1>${title}</h1>
        ${this.modeButton(hass)} ${this.settingsButton(hass)}
      </div>
      ${area || config.hide_date ? nothing : this.dateLine(hass, now)}
      ${area ? nothing : this.hintChip(hass)} ${chips ? this.chipRow(hass, chips) : nothing}`;
  }

  /** A line of its own, always equally high; a button only where there is more than the date. */
  private dateLine(hass: HomeAssistant, now: Date): TemplateResult {
    if (!this.config?.next_event) {
      const parts = { weekday: "long", day: "numeric", month: "long" } as const;
      const date = new Intl.DateTimeFormat(languageOf(hass), parts).format(now);
      return html`<div class="label date">${date}</div>`;
    }
    // Short from the start, and the day at home, by which "Tomorrow" beside it counts.
    const parts = { weekday: "short", day: "numeric", month: "short" } as const;
    const date = formatDay(hass, dayOf(hass, now), parts);
    const today = this.today(hass);
    const known = this.events.known ?? { state: "loading", events: [] };
    const chosen = entityIdSet(this.dashboard.topics?.show);
    const more = today && besideDate(hass, today, known, now, chosen);
    if (!more) return html`<div class="label date">${date}</div>`;
    const className = "label date with-more";
    const text = more.isQuiet ? more.text : html`<strong>${more.text}</strong>`;
    const line = html`<span class="line">${date} · ${text}</span>`;
    if (!this.hasPage(TOPIC_PATHS.today)) return html`<div class=${className}>${line}</div>`;
    return html`<button class=${className} @click=${() => navigate(this, TOPIC_PATHS.today)}>
      ${line}<ha-icon icon="mdi:chevron-right"></ha-icon>
    </button>`;
  }

  /** In a row of its own and always equally large, so that no hint ever moves anything. */
  private hintChip(hass: HomeAssistant): TemplateResult | typeof nothing {
    if (!this.hasHintChip || !canHaveHints(this.home(hass), this.discovery(hass))) return nothing;
    return html`<fh-hint-chip
      style=${warningStyle(styleOf(this.dashboard), modeOf(hass), this.dashboard.backgrounds)}
      .hass=${hass}
      .hints=${this.hints(hass)}
      .isPending=${this.areHintsPending}
      @click=${() => this.popup({ hints: true })}
    ></fh-hint-chip>`;
  }

  private modeButton(hass: HomeAssistant): TemplateResult | typeof nothing {
    if (this.config?.hide_chips?.includes("dark_mode") || !canSwitchMode(hass)) return nothing;
    const label = t(hass, modeOf(hass) === "dark" ? "switch_to_light" : "switch_to_dark");
    // The same icon in both modes, so that nothing changes under the finger.
    return this.roundButton("mode", "mdi:theme-light-dark", label, () => switchMode(this, hass));
  }

  /**
   * The way to the settings, for those who may change them. While cards are edited, Home Assistant
   * would overwrite what is saved here.
   */
  private settingsButton(hass: HomeAssistant): TemplateResult | typeof nothing {
    if (this.preview || !hass.user?.is_admin) return nothing;
    // The button beside it must not move once the answer is there.
    if (!this.isAutomatic && this.answer === "pending")
      return html`<span class="round reserved"></span>`;
    const settings = this.savedSettings();
    if (!settings) return nothing;
    return this.roundButton("settings", "mdi:cog-outline", t(hass, "dashboard_settings"), () =>
      openSettings(hass, this.urlPath ?? null, settings),
    );
  }

  /** The settings of this dashboard and where they are kept; none on one of another kind. */
  private savedSettings(): SavedSettings | undefined {
    if (this.isAutomatic) return { config: this.dashboard, source: "strategy" };
    const { answer } = this;
    if (typeof answer !== "object" || !answer.config || !answer.source) return undefined;
    return { config: answer.config, source: answer.source };
  }

  private roundButton(name: string, icon: string, label: string, run: () => void): TemplateResult {
    return html`<button
      class="round surface ${name}"
      aria-label=${label}
      title=${label}
      @click=${run}
    >
      <ha-icon .icon=${icon}></ha-icon>
    </button>`;
  }

  private chipRow(hass: HomeAssistant, chips: Chip[]): TemplateResult | typeof nothing {
    const hidden = this.config?.hide_chips ?? [];
    const shown = chips.filter((chip) => !hidden.includes(chip.name));
    // A row that was emptied by hand would still keep its distance to the title.
    if (shown.length === 0 && hidden.length > 0) return nothing;
    return html`<div class="chips">
      ${repeat(
        shown,
        ({ name }) => name,
        (chip) => this.chip(hass, chip),
      )}
    </div>`;
  }

  private chip(hass: HomeAssistant, chip: Chip): TemplateResult {
    const text = chip.widest
      ? html`<span class="steady" data-widest=${chip.widest}>${chip.text}</span>`
      : chip.text;
    const { target } = chip;
    const [style, mode] = [styleOf(this.dashboard), modeOf(hass)];
    const { backgrounds } = this.dashboard;
    const hasDisc = !isPlain(style);
    const color = hasDisc && !chip.isIdle ? DISC_COLORS[chip.name]?.[mode] : undefined;
    const disc = color ? discStyle(color) : nothing;
    const content = html`<ha-icon style=${disc} .icon=${chip.icon}></ha-icon>${text}`;
    // On a disc the icon is legible already, whatever lies behind the chip.
    const isInFrontOfOwn = !hasDisc && ownGrounds(backgrounds, style, mode) !== undefined;
    const warning =
      chip.isWarning && isInFrontOfOwn ? warningStyle(style, mode, backgrounds) : nothing;
    const className = `chip surface ${chip.isWarning ? "warning" : ""} ${chip.isReserved ? "reserved" : ""} ${hasDisc ? "with-disc" : ""} ${isInFrontOfOwn ? "in-front-of-own" : ""}`;
    return target
      ? html`<button
          class=${className}
          style=${warning}
          ?disabled=${chip.isIdle}
          @click=${() => this.popup(target)}
        >
          ${content}
        </button>`
      : html`<span class=${className} style=${warning}>${content}</span>`;
  }

  /** Without the topic Security, from the rooms and the detectors of the home. */
  private reports(hass: HomeAssistant): Reports {
    const { dashboard } = this;
    const home = this.home(hass);
    const discovery = this.discovery(hass);
    const { items } = discovery;
    const batteries = lowBatteries(hass, home);
    const everything = { topic: "home", ...items } as const;
    const { isQuietButOpen } = summaryOf(hass, dashboard, everything, new Date());
    const untold = isQuietButOpen ? undefined : this.untold(hass, discovery);
    const rest = untold && this.deviceChip(hass, untold);
    // What no topic watches is reported by nothing while it cannot be reached.
    const isKnown = (id: string): boolean => reportedState(hass, id) !== undefined;
    const unsure = unsureOpenings(discovery);
    const { open, silent, total } = openNow(hass, dashboard, home, discovery);
    if (dashboard.topics?.hide?.includes("security")) {
      const contacts = home.rooms.flatMap(({ openings }) => openings);
      const problems = home.problems.filter((id) => tellsDanger(hass, id));
      const building: Tile = {
        topic: "security",
        household: [],
        security: discovery.building,
      };
      return {
        problems,
        openings: open,
        batteries,
        rest,
        isGoodButOpen:
          isQuietButOpen &&
          problems.length + batteries.length === 0 &&
          [...home.problems, ...contacts].every(isKnown) &&
          // No chip names these then, but good news would be wrong.
          summaryOf(hass, dashboard, building, new Date()).isQuiet &&
          unsure.every((id) => reportedState(hass, id) === "off"),
      };
    }
    const findings = findingsOf(hass, dashboard, items.security);
    const { openings } = findings;
    const problems = dangersOf(hass, findings).flatMap(({ entities }) => entities);
    const unknown = unsure.filter((id) => !isKnown(id));
    const isRestHidden = this.config?.hide_chips?.includes("device");
    const said = new Set(isRestHidden ? [] : untold?.saidSilent);
    return {
      problems,
      openings: open,
      batteries,
      rest,
      isGoodButOpen: isQuietButOpen && problems.length + batteries.length + unknown.length === 0,
      operable: openings.some(({ canOperate }) => canOperate)
        ? {
            total,
            silent,
            isSilenceSaid: silent.every((id) => said.has(id)),
            hasUnreachable:
              unknown.length > 0 || openings.some(({ isUnreachable }) => isUnreachable),
          }
        : undefined,
    };
  }

  /** The topics whose tiles speak for their devices; nothing while the settings are not known. */
  private topicsWithTile({ layout }: Discovery): Tile["topic"][] | undefined {
    // The tiles of a dashboard that builds itself are made with its header.
    const answer = this.isAutomatic ? "unknown" : this.answer;
    if (answer === "pending") return undefined;
    const saved = typeof answer === "object" ? answer.byHand?.topicTiles : undefined;
    return saved ? [...saved].filter(isTopic) : layout.tiles.map(({ topic }) => topic);
  }

  /** What no tile on the dashboard says, such as for a single device in a room. */
  private untold(hass: HomeAssistant, discovery: Discovery): Untold | undefined {
    const topics = this.topicsWithTile(discovery);
    return (
      topics && untoldOf(hass, this.dashboard, discovery, topics, new Date(), this.areHintsShown)
    );
  }

  private deviceChip(
    hass: HomeAssistant,
    { figure, counted, title, topic, entities }: Untold,
  ): Chip {
    const { icon } = TOPIC_LOOKS[topic];
    // The one heading of this list that is the name of a page.
    const heading =
      title === "topic_security" ? nameOfTopic(hass, this.dashboard, "security") : t(hass, title);
    return {
      name: "device",
      icon,
      text: figure,
      widest: counted && widestLike(hass, counted.text, counted.count),
      target: { title: heading, icon, entities },
    };
  }

  private homeChips(hass: HomeAssistant): Chip[] {
    const home = this.home(hass);
    const reports = this.reports(hass);
    const { problems, openings, batteries, rest, isGoodButOpen, operable } = reports;
    const chips: Chip[] = [];
    const list = (
      name: ChipName,
      text: LocaleKey,
      title: LocaleKey,
      icon: string,
      entities: string[],
      kind?: KindName,
    ): void => {
      const count = entities.length;
      if (count === 0) return;
      chips.push({
        name,
        icon,
        isWarning: kind === undefined,
        text: t(hass, text, { count }),
        widest: widestLike(hass, text, count),
        target: { title: t(hass, title, { count }), icon, entities, kind },
      });
    };
    const weather = home.weather ? hass.states[home.weather] : undefined;
    const outside = weather && weatherText(hass, weather);
    if (weather && outside)
      chips.push({
        name: "weather",
        icon: weatherIcon(weather),
        text: outside,
        target: { entityId: weather.entity_id },
      });
    const { areHintsShown } = this;
    if (!areHintsShown)
      list("problems", "count_problems", "title_problems", "mdi:alert-outline", problems);
    chips.push(...this.lightsChip(hass));
    if (operable) chips.push(this.openingsChip(hass, reports, operable));
    else list("openings", "count_open", "title_open", OPEN_ICON, openings, "cover");
    if (rest) chips.push(rest);
    // Before the answer it would only come and go, unlike a danger, which cannot wait.
    if (areHintsShown === false)
      list(
        "batteries",
        "count_batteries_low",
        "title_batteries_low",
        "mdi:battery-alert-variant-outline",
        batteries,
      );
    const isGood = isGoodButOpen && openings.length === 0 && !this.needsInFields(hass);
    if (!operable && isGood && !areHintsShown) chips.push(allGoodChip(hass));
    if (this.hasPeople) chips.push(...this.peopleChip(hass));
    // A hint takes the good news away. Last in the row, the space it leaves is not seen.
    if (!operable && openings.length === 0 && areHintsShown)
      chips.push({ ...allGoodChip(hass), isReserved: !isGood });
    return chips;
  }

  /** The tiles of fields of life that the user sees on this dashboard. */
  private fieldTiles(hass: HomeAssistant): FieldTile[] {
    const answer = this.isAutomatic ? "unknown" : this.answer;
    const discovery = this.discovery(hass);
    const saved = typeof answer === "object" ? answer.byHand?.fieldTopics : undefined;
    const tiles = saved
      ? [...saved].filter(isFieldTopic).flatMap((topic) => fieldTileFor(discovery, topic) ?? [])
      : discovery.layout.fieldTiles;
    return tiles.filter(({ topic }) => maySeeFieldTopic(hass, this.dashboard, topic));
  }

  /** "All good" must not stand above a tile that says that something needs the user. */
  private needsInFields(hass: HomeAssistant): boolean {
    return this.fieldTiles(hass).some((tile) => fieldNeeds(hass, tile).length > 0);
  }

  /**
   * Stays with nothing open and keeps its width, so that unlocking a door never moves the rooms.
   * "All good" has the same place, because it would come and go at the same moment.
   */
  private openingsChip(
    hass: HomeAssistant,
    { openings, isGoodButOpen }: Reports,
    { total, silent, isSilenceSaid, hasUnreachable }: Operable,
  ): Chip {
    const isGoodHidden = this.config?.hide_chips?.includes("all_good");
    const canBeGood = isGoodButOpen && !isGoodHidden && !this.needsInFields(hass);
    const widest = [
      widestCount(hass, "count_open", total),
      // Also beside a hint, which comes and goes in a place of its own.
      ...(canBeGood || (this.areHintsShown && !isGoodHidden) ? [t(hass, "all_good")] : []),
      // Also while the chip for devices says it, because that one can go when a door is unlocked.
      ...(hasUnreachable ? [widestCount(hass, "count_not_reachable", total)] : []),
    ].join("\n");
    if (canBeGood && openings.length === 0) return { ...allGoodChip(hass), widest };
    // "0 open" alone would sound as if everything was closed; what another chip says is not repeated.
    const isSilent = openings.length === 0 && !isSilenceSaid;
    const entities = isSilent ? silent : openings;
    const list = openingsList(hass, entities, isSilent);
    return {
      name: "openings",
      icon: list.icon,
      text: t(hass, isSilent ? "count_not_reachable" : "count_open", { count: entities.length }),
      widest,
      isIdle: entities.length === 0,
      target: list,
    };
  }

  /**
   * Late in the row, because it appears only once the sources were checked. Until then it keeps the
   * place for what it says if all is fine, so that no new row moves the rooms.
   */
  private peopleChip(hass: HomeAssistant): Chip[] {
    const discovery = this.discovery(hass);
    const everyone = everybodyIn(hass, discovery, this.presence.checks);
    const isReserved = everyone.some(({ is }) => is === "checking");
    const who = whoIsHome(hass, isReserved ? everybodyIn(hass, discovery, () => STEADY) : everyone);
    // Vehicles and animals count for nothing that is said, but the list of them needs a way to it.
    const hasCompanions = discovery.layout.companions.length > 0;
    const text = who ?? (hasCompanions ? t(hass, "people") : undefined);
    const target: PopupTarget | undefined = hasCompanions ? { people: true } : undefined;
    const icon = everyone.length === 1 ? "mdi:account-outline" : "mdi:account-multiple-outline";
    return text ? [{ name: "people", icon, text, isReserved, target }] : [];
  }

  /** Stays without a light on and keeps its width, so that switching one never moves the rooms. */
  private lightsChip(hass: HomeAssistant): Chip[] {
    const { lit, total } = litNow(hass, this.home(hass));
    if (total === 0) return [];
    const count = lit.length;
    return [
      {
        name: "lights",
        icon: LIGHTS_ICON,
        text: t(hass, "lights_on", { count }),
        widest: widestCount(hass, "lights_on", total),
        isIdle: count === 0,
        target: litList(hass, lit),
      },
    ];
  }

  private roomChips(hass: HomeAssistant, room: Room): Chip[] {
    const chips: Chip[] = [];
    const temperature = temperatureOf(hass, room.temperature);
    if (temperature !== undefined && room.temperature)
      chips.push({
        name: "temperature",
        icon: "mdi:thermometer",
        text: formatDegrees(hass, temperature),
        target: { entityId: room.temperature },
      });
    const humidity = temperatureOf(hass, room.humidity);
    if (humidity !== undefined && room.humidity)
      chips.push({
        name: "humidity",
        icon: "mdi:water-outline",
        text: `${Math.round(humidity)} %`,
        target: { entityId: room.humidity },
      });
    const occupied = presenceSensors(room)
      .flat()
      .find((id) => isActive(hass.states[id]));
    if (occupied)
      chips.push({
        name: "presence",
        icon: "mdi:motion-sensor",
        text: t(hass, "presence_on"),
        target: { entityId: occupied },
      });
    return chips;
  }
}
