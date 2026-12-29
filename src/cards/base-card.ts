import {
  css,
  LitElement,
  type CSSResultGroup,
  type PropertyDeclarations,
  type PropertyValues,
} from "lit";
import type { FullHouseConfig } from "../core/config";
import { buildHome, type Home, type Room } from "../core/home-model";
import { applyMode } from "../core/tokens";
import type { HomeAssistant } from "../core/types";
import { openPopup, updatePopup } from "../popup/controller";

export interface FullHouseCardConfig {
  type: string;
  /** The dashboard's configuration; the strategy hands it to every card. */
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

export const cardStyles = css`
  :host {
    display: block;
    color: var(--fh-text);
    -webkit-tap-highlight-color: transparent;
  }
  * {
    box-sizing: border-box;
  }
  .surface {
    background: var(--fh-surface);
    border-radius: var(--fh-radius);
    box-shadow: var(--fh-shadow);
  }
  button {
    font: inherit;
    color: inherit;
    background: none;
    border: 0;
    padding: 0;
    text-align: start;
    cursor: pointer;
  }
  button:focus-visible {
    outline: 2px solid rgb(var(--fh-blue));
    outline-offset: 2px;
  }
  .circle {
    display: grid;
    place-items: center;
    flex: none;
    width: 42px;
    height: 42px;
    border-radius: 50%;
    --mdc-icon-size: 21px;
    color: rgba(var(--fh-ink), 0.45);
    background: rgba(var(--fh-ink), 0.06);
    transition:
      background 0.2s,
      color 0.2s;
  }
  .circle.active {
    color: rgb(var(--color));
    background: rgba(var(--color), 0.2);
  }
  @media (hover: hover) {
    button.circle:hover {
      background: rgba(var(--color, var(--fh-ink)), 0.28);
    }
  }
  .name {
    font-weight: 600;
    font-size: 14px;
    line-height: 1.3;
    overflow-wrap: anywhere;
  }
  .label {
    font-size: 12px;
    line-height: 1.35;
    color: var(--fh-text-soft);
    overflow-wrap: anywhere;
  }
  @media (prefers-reduced-motion: reduce) {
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
  };
  static override styles: CSSResultGroup = cardStyles;

  declare hass: HomeAssistant | undefined;
  declare config: C | undefined;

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

  protected get dashboard(): FullHouseConfig {
    return this.config?.dashboard ?? EMPTY_CONFIG;
  }

  protected home(hass: HomeAssistant): Home {
    return homeOf(hass, this.dashboard);
  }

  protected roomOf(hass: HomeAssistant, entityId: string): Room | undefined {
    const entry = hass.entities[entityId];
    const device = entry?.device_id ? hass.devices[entry.device_id] : undefined;
    const area = entry?.area_id ?? device?.area_id;
    return this.home(hass).rooms.find((room) => room.id === area);
  }

  protected popup(target: Parameters<typeof openPopup>[2]): void {
    if (this.hass) openPopup(this.hass, this.dashboard, target);
  }

  protected override shouldUpdate(changed: PropertyValues): boolean {
    if (!this.hass || !this.config) return false;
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
      old.formatEntityState !== now.formatEntityState ||
      this.watched(now).some((id) => old.states[id] !== now.states[id])
    );
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("hass") && this.hass) applyMode(this.hass);
  }

  /** Runs for every new `hass`, also when the card itself has nothing to draw. */
  override requestUpdate(name?: PropertyKey, old?: unknown): void {
    super.requestUpdate(name, old);
    if (name === "hass" && this.hass) updatePopup(this.hass);
  }
}
