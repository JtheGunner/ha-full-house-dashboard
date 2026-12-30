import {
  css,
  LitElement,
  type CSSResultGroup,
  type PropertyDeclarations,
  type PropertyValues,
} from "lit";
import type { FullHouseConfig } from "../core/config";
import { buildHome, roomOf, type Home, type Room } from "../core/home-model";
import { currentUrlPath, isGenerated, unmarkGenerated } from "../core/saved-dashboard";
import {
  configFor,
  onDashboardAnswer,
  shownDashboard,
  type DashboardAnswer,
} from "../core/shown-dashboard";
import { applyLook, styleOf, type StyleName } from "../core/tokens";
import type { HomeAssistant } from "../core/types";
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
  groups: string;
  entities: HomeAssistant["entities"];
  devices: HomeAssistant["devices"];
  areas: HomeAssistant["areas"];
  stateCount: number;
  home: Home;
}

const homes = new WeakMap<FullHouseConfig, CachedHome>();

/** Which lights belong to which group; a group may report them only after a while. */
function lightGroups(hass: HomeAssistant): string {
  return Object.keys(hass.entities)
    .filter((id) => id.startsWith("light."))
    .map((id) => hass.states[id]?.attributes.entity_id)
    .join("|");
}

/**
 * The rooms and their devices; computed again only when the registries, the entities or the light
 * groups change.
 */
export function homeOf(hass: HomeAssistant, config: FullHouseConfig): Home {
  const cached = homes.get(config);
  if (cached?.hass === hass) return cached.home;
  const groups = lightGroups(hass);
  const stateCount = Object.keys(hass.states).length;
  if (
    cached &&
    cached.entities === hass.entities &&
    cached.devices === hass.devices &&
    cached.areas === hass.areas &&
    cached.stateCount === stateCount &&
    cached.groups === groups
  ) {
    cached.hass = hass;
    return cached.home;
  }
  const home = buildHome(hass, config);
  const { entities, devices, areas } = hass;
  homes.set(config, { hass, groups, entities, devices, areas, stateCount, home });
  return home;
}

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

  /** The page the card is on; while it is away, the browser may show another dashboard. */
  protected urlPath: string | null | undefined;
  private stopListening: (() => void) | undefined;
  private isAnswerNew = false;

  /** Home Assistant keeps the views of other dashboards and puts them back as they were. */
  override connectedCallback(): void {
    super.connectedCallback();
    this.urlPath = currentUrlPath();
    this.stopListening = onDashboardAnswer(this.onAnswer);
    // The answer may have come while the card was away.
    this.onAnswer();
    if (this.hass && this.config && this.isLookKnown) applyLook(this.hass, this.dashboard);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopListening?.();
  }

  private readonly onAnswer = (): void => {
    if (this.isAutomatic) return;
    this.isAnswerNew = true;
    this.requestUpdate();
  };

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

  protected get dashboard(): FullHouseConfig {
    const { ownDashboard } = this;
    if (ownDashboard && this.isAutomatic) return ownDashboard;
    return configFor(ownDashboard, this.answer) ?? EMPTY_CONFIG;
  }

  /** Before that, the card must not touch the style of the page. */
  protected get isLookKnown(): boolean {
    return this.isAutomatic || this.answer !== "pending";
  }

  protected home(hass: HomeAssistant): Home {
    return homeOf(hass, this.dashboard);
  }

  protected roomOf(hass: HomeAssistant, entityId: string): Room | undefined {
    return roomOf(hass, this.home(hass), entityId);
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
    return (
      old.entities !== now.entities ||
      old.devices !== now.devices ||
      old.areas !== now.areas ||
      old.locale !== now.locale ||
      old.language !== now.language ||
      old.themes !== now.themes ||
      old.selectedTheme !== now.selectedTheme ||
      old.formatEntityState !== now.formatEntityState ||
      this.watched(now).some((id) => old.states[id] !== now.states[id])
    );
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    this.isAnswerNew = false;
    // A dashboard that builds itself has no edit mode: Home Assistant has just taken control.
    if (this.preview && this.ownDashboard) unmarkGenerated(this.ownDashboard);
    this.look = styleOf(this.dashboard);
    if (this.hass && this.isLookKnown) applyLook(this.hass, this.dashboard);
  }

  /** Runs for every new `hass`, also when the card itself has nothing to draw. */
  override requestUpdate(name?: PropertyKey, old?: unknown): void {
    super.requestUpdate(name, old);
    if (name !== "hass" || !this.hass) return;
    updatePopup(this.hass);
    // The sun moves the background, although no card shows it.
    if (this.isConnected && this.config && this.isLookKnown) applyLook(this.hass, this.dashboard);
  }
}
