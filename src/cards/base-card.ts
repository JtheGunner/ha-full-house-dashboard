import {
  css,
  html,
  LitElement,
  nothing,
  type CSSResultGroup,
  type PropertyDeclarations,
  type PropertyValues,
  type TemplateResult,
} from "lit";
import { retryPictures } from "../core/background-picture";
import type { FullHouseConfig } from "../core/config";
import { discoveryOf, type Discovery } from "../core/discovery/discovery";
import { withEnergyListed } from "../core/discovery/field-topics";
import { isHiddenValue } from "../core/discovery/personal";
import { areHintsOffered, onHintsOffered } from "../core/hints-place";
import { buildHome, presenceSensors, roomOf, type Home, type Room } from "../core/home-model";
import { LampValueUpdates, receiveStates } from "../core/lamp-values";
import { partsOfLight, shownState, type ShownState } from "../core/light-pairs";
import { navigate, TOPIC_PATHS } from "../core/navigate";
import { currentUrlPath, isGenerated, unmarkGenerated } from "../core/saved-dashboard";
import {
  configFor,
  onDashboardAnswer,
  shownDashboard,
  type DashboardAnswer,
} from "../core/shown-dashboard";
import { relationsOf } from "../core/relations/store";
import type { Relation } from "../core/relations/types";
import { applyLook, styleOf, type StyleName } from "../core/tokens";
import { dangersAmong, hintsOf, type Hint } from "../core/topics/hints";
import type { HassEntityState, HomeAssistant } from "../core/types";
import { openPopup, updatePopup } from "../popup/controller";
import type { DESCRIPTIONS } from "./editor/descriptions";

export interface FullHouseCardConfig {
  type: string;
  /** The dashboard's configuration; the strategy hands it to every card, a user's own card lacks it. */
  dashboard?: FullHouseConfig;
}

export const EMPTY_CONFIG: FullHouseConfig = { type: "custom:full-house" };

interface CachedHome {
  hass: HomeAssistant;
  entities: HomeAssistant["entities"];
  devices: HomeAssistant["devices"];
  areas: HomeAssistant["areas"];
  /** Every entity with a state. */
  ids: string[];
  /** Those whose attributes decide what the home is made of, as they were last seen. */
  deciding: [id: string, state: HassEntityState][];
  /** What was found out about the devices of this home, as far as it is known. */
  relations: Relation[] | undefined;
  home: Home;
}

const homes = new WeakMap<FullHouseConfig, CachedHome>();

const DECIDING = /^(light|switch|person|group|binary_sensor|device_tracker)\./;

/**
 * What an entity decides: which lights and switches belong to a group, whether a light may be the
 * switch of a lamp, which sources and which user a person has, and by kind and address whether a
 * tracker is a router. All of it can be edited at any time, and be reported late.
 */
const decisionOf = ({ attributes }: HassEntityState): string =>
  [
    attributes.entity_id,
    attributes.group_entities,
    attributes.supported_color_modes,
    attributes.device_trackers,
    attributes.source_type,
    attributes.mac,
    attributes.user_id,
  ].join(";");

/**
 * Whether nothing changed that the home is made of. This runs at every change of any state, so it
 * looks only at the entities that can decide something, and closer only at those that changed.
 */
function isStillHome(cached: CachedHome, hass: HomeAssistant): boolean {
  if (
    cached.entities !== hass.entities ||
    cached.devices !== hass.devices ||
    cached.areas !== hass.areas ||
    cached.hass.user?.id !== hass.user?.id ||
    cached.relations !== relationsOf(hass)
  ) {
    return false;
  }
  const ids = Object.keys(hass.states);
  if (ids.length !== cached.ids.length || ids.some((id, index) => id !== cached.ids[index])) {
    return false;
  }
  return cached.deciding.every(([id, seen]) => {
    const state = hass.states[id]!;
    return state === seen || decisionOf(state) === decisionOf(seen);
  });
}

/** Without what a device of a person shows, such as its camera, which is for its owner only. */
function withoutHidden(hass: HomeAssistant, config: FullHouseConfig, home: Home): Home {
  const discovery = discoveryOf(hass, config, home);
  const isHidden = (id: string): boolean => isHiddenValue(hass, discovery, id);
  const shown = [
    ...home.rooms.flatMap((room) => [
      ...room.devices,
      ...room.readings,
      ...presenceSensors(room).flat(),
    ]),
    ...Object.values(home.readings).flat(),
  ];
  if (!shown.some(isHidden)) return home;
  const seen = (ids: string[]): string[] => ids.filter((id) => !isHidden(id));
  const rooms = home.rooms.map((room) => ({
    ...room,
    devices: seen(room.devices),
    readings: seen(room.readings),
    // Whether somebody lies in the bed of a person is theirs as well.
    presence: seen(room.presence),
    presenceParts: Object.fromEntries(
      Object.entries(room.presenceParts ?? {}).map(([lead, ids]) => [lead, seen(ids)]),
    ),
  }));
  const readings = Object.fromEntries(
    Object.entries(home.readings)
      .filter(([lead]) => !isHidden(lead))
      .map(([lead, ids]) => [lead, seen(ids)]),
  );
  return { ...home, rooms, readings };
}

/**
 * The rooms and their devices; computed again only when the registries, the entities, the groups of
 * lights and switches, the sources of people or what was found out about the devices change.
 */
export function homeOf(hass: HomeAssistant, config: FullHouseConfig): Home {
  const cached = homes.get(config);
  if (cached?.hass === hass) return cached.home;
  if (cached && isStillHome(cached, hass)) {
    cached.hass = hass;
    cached.deciding = cached.deciding.map(([id]) => [id, hass.states[id]!]);
    return cached.home;
  }
  const relations = relationsOf(hass);
  const home = withoutHidden(hass, config, buildHome(hass, config, relations));
  const { entities, devices, areas, states } = hass;
  const ids = Object.keys(states);
  const deciding = ids
    .filter((id) => DECIDING.test(id))
    .map((id): [string, HassEntityState] => [id, states[id]!]);
  homes.set(config, { hass, entities, devices, areas, ids, deciding, relations, home });
  return home;
}

/** What was found in the home, computed again together with its rooms. */
export const discoveryFor = (hass: HomeAssistant, config: FullHouseConfig): Discovery =>
  discoveryOf(hass, config, homeOf(hass, config));

/** Imported only when it is needed, because the descriptions know the cards. */
export async function configElement(card: keyof typeof DESCRIPTIONS): Promise<HTMLElement> {
  const [{ cardEditor }, { DESCRIPTIONS }] = await Promise.all([
    import("./editor/card-editor"),
    import("./editor/descriptions"),
  ]);
  return cardEditor(DESCRIPTIONS[card]);
}

export const cardStyles = css`
  :host {
    display: block;
    color: var(--fh-text);
    font-family: var(--fh-font);
    font-variant-numeric: tabular-nums;
    -webkit-font-smoothing: antialiased;
    -webkit-tap-highlight-color: transparent;
  }
  /* Cards of a view fade in together; what is inside a list only when it joins the list. */
  :host {
    animation: appear 0.28s ease-out;
  }
  /* The page was there already and is only drawn anew, such as after a change was saved. */
  :host([redrawn]) {
    animation: none;
  }
  @keyframes appear {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
  }
  * {
    box-sizing: border-box;
  }
  .surface {
    position: relative;
    color: var(--fh-text);
    background: var(--fh-surface);
    border-radius: var(--fh-radius);
    box-shadow: var(--fh-shadow);
  }
  .surface {
    transition:
      background 0.25s,
      box-shadow 0.25s;
  }
  /* What sits on a card that is on reads the same names and needs no rule of its own. */
  .surface.on {
    --fh-text: var(--fh-text-on);
    --fh-text-soft: var(--fh-text-soft-on);
    --fh-control: var(--fh-control-on);
    --fh-track: var(--fh-track-on);
    color: var(--fh-text);
    background: var(--fh-surface-on);
    box-shadow: var(--fh-shadow-on);
  }
  /* The whole card has the accent, so controls on it take the colour of its text. */
  :host(:is([look="focus"], [look="theme"])) .surface.on {
    --fh-accent: var(--fh-surface-on);
    --fh-accent-text: var(--fh-text-on);
    --fh-fill: var(--fh-text-on);
    --fh-switch-on: var(--fh-text-on);
    --fh-switch-knob: var(--fh-surface-on);
    --fh-icon-on: var(--fh-text-on);
    --fh-round-on: var(--fh-text-on);
  }
  button {
    font: inherit;
    letter-spacing: inherit;
    color: inherit;
    background: none;
    border: 0;
    padding: 0;
    text-align: start;
    cursor: pointer;
  }
  button:focus-visible {
    outline: 2px solid var(--fh-accent-text);
    outline-offset: 2px;
  }
  /* A button that covers its whole card. */
  .cover::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: var(--fh-radius);
  }
  .cover:focus-visible {
    outline: none;
  }
  /* Inside the card: on one that is on, the ring has the colour of the text and would vanish on a light page. */
  .cover:focus-visible::before {
    outline: 2px solid var(--fh-accent-text);
    outline-offset: -5px;
  }
  .icon {
    flex: none;
    display: grid;
    place-items: center;
    --mdc-icon-size: 28px;
    color: var(--fh-icon-rest);
    transition: color 0.2s;
  }
  .surface.on .icon {
    color: var(--fh-icon-on);
  }
  .name {
    display: block;
    font-weight: 600;
    font-size: 16px;
    line-height: 1.3;
    letter-spacing: -0.01em;
    overflow-wrap: anywhere;
  }
  .label {
    display: block;
    font-size: 14px;
    line-height: 1.35;
    color: var(--fh-text-soft);
    /* One line, so that a card keeps its height with every state; the popup has the full text. */
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  @media (prefers-reduced-motion: reduce) {
    :host,
    * {
      transition: none !important;
      animation: none !important;
    }
  }
`;

/**
 * Home Assistant puts the new cards of a page in place right after it took the old ones away. A card
 * that joins a list just when another one leaves it does not fade in either, which is no loss.
 */
const REDRAW_MS = 100;
let takenAway: { page: string; at: number } | undefined;
/** The page whose cards came last. */
let openedPage: string | undefined;

export abstract class FullHouseCard<C extends FullHouseCardConfig> extends LitElement {
  static override properties: PropertyDeclarations = {
    hass: { attribute: false },
    config: { state: true },
    preview: { attribute: false },
    look: { type: String, reflect: true },
  };
  static override styles: CSSResultGroup = cardStyles;

  declare hass: HomeAssistant | undefined;
  declare config: C | undefined;
  /** Set by Home Assistant while cards are edited, and in previews. */
  declare preview: boolean | undefined;
  /** The style of the dashboard, for the parts that differ in more than their colours. */
  declare look: StyleName | undefined;
  /** The home that is drawn; it also changes when an entity is gone, which nothing watches then. */
  private drawn: Home | undefined;

  /** The page the card is on; while it is away, the browser may show another dashboard. */
  protected urlPath: string | null | undefined;
  /** The address of the view, which is another one already when the view is left. */
  private page = "";
  private stopListening: (() => void) | undefined;
  private isAnswerNew = false;
  private readonly lampValues = new LampValueUpdates(this, () => {
    const { hass } = this;
    if (!hass || !this.config) return false;
    return this.watched(hass).some((id) => this.partsOf(hass, id).length > 1);
  });

  /** Home Assistant keeps the views of other dashboards and puts them back as they were. */
  override connectedCallback(): void {
    super.connectedCallback();
    this.urlPath = currentUrlPath();
    this.page = window.location.pathname;
    const isRedrawn = takenAway?.page === this.page && performance.now() - takenAway.at < REDRAW_MS;
    this.toggleAttribute("redrawn", isRedrawn);
    const stops = [onDashboardAnswer(this.onAnswer), onHintsOffered(this.onOffer)];
    this.stopListening = () => stops.forEach((stop) => stop());
    // The answer may have come while the card was away.
    this.onAnswer();
    // Only the first card of another page: a missing picture is not asked for with every card.
    if (this.page !== openedPage) {
      openedPage = this.page;
      retryPictures();
    }
    if (this.hass && this.config && this.isLookKnown) applyLook(this.hass, this.dashboard);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopListening?.();
    takenAway = { page: this.page, at: performance.now() };
  }

  private readonly onAnswer = (): void => {
    if (!this.isAutomatic) this.redraw();
  };

  /** Only without an answer, what is on the page counts. */
  private readonly onOffer = (): void => {
    if (!this.isAutomatic && this.answer === "unknown") this.onAnswer();
  };

  /** Draws the card with a new answer, also where a `hass` that changes nothing arrives first. */
  redraw(): void {
    this.isAnswerNew = true;
    this.requestUpdate();
  }

  setConfig(config: C): void {
    this.config = config;
  }

  getCardSize(): number {
    return 2;
  }

  getGridOptions(): Record<string, unknown> {
    return { columns: 12, rows: "auto" };
  }

  /** The entities whose changes this card shows. */
  protected abstract watched(hass: HomeAssistant): string[];

  /** The configuration the card was given; `EMPTY_CONFIG` handed on stands for none. */
  protected get ownDashboard(): FullHouseConfig | undefined {
    const own = this.config?.dashboard;
    return own === EMPTY_CONFIG ? undefined : own;
  }

  /** Whether the card is on a dashboard that builds itself; then its configuration is the current one. */
  protected get isAutomatic(): boolean {
    return this.ownDashboard !== undefined && isGenerated(this.ownDashboard);
  }

  /** What the saved dashboard says; a card on a dashboard that builds itself need not ask. */
  protected get answer(): DashboardAnswer {
    return this.hass ? shownDashboard(this.hass, this.urlPath) : "pending";
  }

  /** Whether the dashboard shows the hints, in a header or on their card; undefined while not known. */
  protected get areHintsShown(): boolean | undefined {
    if (this.isAutomatic) return true;
    const { answer } = this;
    if (answer === "pending") return undefined;
    // Without an answer, only the page itself tells.
    if (answer === "unknown") return areHintsOffered();
    return answer.byHand ? answer.byHand.hasHints : true;
  }

  protected get dashboard(): FullHouseConfig {
    const { ownDashboard } = this;
    if (ownDashboard && this.isAutomatic) return ownDashboard;
    return configFor(ownDashboard, this.answer) ?? EMPTY_CONFIG;
  }

  /** Whether the settings are known. Before that, the card must not touch the style of the page. */
  protected get isLookKnown(): boolean {
    return this.isAutomatic || this.answer !== "pending";
  }

  protected home(hass: HomeAssistant): Home {
    return homeOf(hass, this.dashboard);
  }

  /** The entity itself, or a lamp together with its switch. */
  private partsOf(hass: HomeAssistant, entityId: string): (string | undefined)[] {
    return partsOfLight(this.home(hass), entityId);
  }

  /** The state to show: a lamp and its switch have one together. */
  protected shownStateOf(hass: HomeAssistant, entityId: string): ShownState | undefined {
    return shownState(hass, this.home(hass), entityId);
  }

  protected discovery(hass: HomeAssistant): Discovery {
    const discovery = discoveryFor(hass, this.dashboard);
    const answer = this.isAutomatic ? undefined : this.answer;
    const byHand = typeof answer === "object" ? answer.byHand : undefined;
    return byHand && !byHand.fieldTopics.has("energy") ? withEnergyListed(discovery) : discovery;
  }

  /** Before the settings are known, one that is left out would come and go, so only dangers count. */
  protected get areHintsPending(): boolean {
    return !this.isAutomatic && this.answer === "pending";
  }

  protected hints(hass: HomeAssistant): Hint[] {
    const [home, discovery] = [this.home(hass), this.discovery(hass)];
    const hints = hintsOf({ hass, config: this.dashboard, home, discovery, now: new Date() });
    return this.areHintsPending ? dangersAmong(hints) : hints;
  }

  protected roomOf(hass: HomeAssistant, entityId: string): Room | undefined {
    return roomOf(hass, this.home(hass), entityId);
  }

  /**
   * Whether a link may lead to a page of the generated dashboard: not where the page is known to be
   * gone, and not where the settings hide it.
   */
  protected hasPage(path: string): boolean {
    if (path === TOPIC_PATHS.found && this.dashboard.hide_found) return false;
    if (this.isAutomatic) return true;
    const { answer } = this;
    return typeof answer !== "object" || answer.hasPage(path);
  }

  /**
   * A button over the whole card that opens a page. Where that page is known to be gone, such as
   * deleted after "Take control", only its content is left.
   */
  protected pageButton(path: string, content: unknown, label?: string): TemplateResult {
    if (!this.hasPage(path)) return html`<div>${content}</div>`;
    return html`<button
      class="cover"
      aria-label=${label ?? nothing}
      @click=${() => navigate(this, path)}
    >
      ${content}
    </button>`;
  }

  protected popup(target: Parameters<typeof openPopup>[2]): void {
    if (this.hass) openPopup(this.hass, this.dashboard, target);
  }

  protected override shouldUpdate(changed: PropertyValues): boolean {
    if (!this.hass || !this.config) return false;
    if (this.isAnswerNew) return true;
    if (changed.size !== 1 || !changed.has("hass")) return true;
    const old = changed.get("hass") as HomeAssistant | undefined;
    const now = this.hass;
    if (!old) return true;
    // Looked up once: some cards watch hundreds of entities, and this runs for every new state.
    const home = this.home(now);
    return (
      old.entities !== now.entities ||
      old.devices !== now.devices ||
      old.areas !== now.areas ||
      old.locale !== now.locale ||
      old.language !== now.language ||
      old.themes !== now.themes ||
      // Some cards are for administrators or for one person, and the user can arrive after the states.
      old.user?.is_admin !== now.user?.is_admin ||
      old.user?.id !== now.user?.id ||
      old.selectedTheme !== now.selectedTheme ||
      old.formatEntityState !== now.formatEntityState ||
      // While Home Assistant starts, what does not answer yet is not out.
      old.config?.state !== now.config?.state ||
      this.drawn !== home ||
      this.watched(now).some((id) =>
        partsOfLight(home, id).some((part) => old.states[part!] !== now.states[part!]),
      )
    );
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    this.isAnswerNew = false;
    // A dashboard that builds itself has no edit mode: Home Assistant has just taken control.
    if (this.preview && this.ownDashboard) unmarkGenerated(this.ownDashboard);
    this.look = styleOf(this.dashboard);
    if (!this.hass) return;
    if (this.isLookKnown) applyLook(this.hass, this.dashboard);
    this.drawn = this.home(this.hass);
  }

  /** Runs for every new `hass`, also when the card itself has nothing to draw. */
  override requestUpdate(name?: PropertyKey, old?: unknown): void {
    super.requestUpdate(name, old);
    if (name !== "hass" || !this.hass) return;
    updatePopup(this.hass);
    if (!this.isConnected || !this.config) return;
    // What was chosen for a lamp waits for it, whichever card is on the page.
    receiveStates(this.hass, this.home(this.hass).lightPairs);
    // The sun moves the background, although no card shows it.
    if (this.isLookKnown) applyLook(this.hass, this.dashboard);
  }
}
