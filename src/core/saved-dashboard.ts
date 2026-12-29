import { isRecord, type FullHouseConfig } from "./config";

export const STRATEGY_TYPE = "custom:full-house";

/**
 * Where the settings stay when Home Assistant takes control: it keeps what the strategy returns at
 * the top level, and drops the strategy itself.
 */
export const SETTINGS_KEY = "full_house";

/** A dashboard as Home Assistant stores it. */
export interface SavedDashboard {
  title?: string;
  strategy?: { type?: unknown };
  [SETTINGS_KEY]?: unknown;
  views?: unknown;
  [key: string]: unknown;
}

/** "block" and "card": Home Assistant has taken control; dashboards from before the block lack it. */
export type SettingsSource = "strategy" | "block" | "card";

export interface SavedSettings {
  config: FullHouseConfig;
  source: SettingsSource;
}

/** The dashboard of the current page; Home Assistant's default one has no path of its own. */
export function currentUrlPath(): string | null {
  const path = window.location.pathname.split("/")[1] ?? "";
  return path === "" || path === "lovelace" ? null : path;
}

const isOurs = (value: unknown): value is FullHouseConfig =>
  isRecord(value) && value.type === STRATEGY_TYPE;

/** The first configuration a card carries, however deep it sits in stacks, sections and sidebars. */
function configOnCard(node: unknown): FullHouseConfig | undefined {
  if (typeof node !== "object" || node === null) return undefined;
  if ("dashboard" in node && isOurs(node.dashboard)) return node.dashboard;
  for (const child of Object.values(node)) {
    const found = configOnCard(child);
    if (found) return found;
  }
  return undefined;
}

/** The settings of a dashboard; nothing when it has none of this project. */
export function settingsIn(saved: SavedDashboard): SavedSettings | undefined {
  if (isOurs(saved.strategy)) return { config: saved.strategy, source: "strategy" };
  if (saved.strategy) return undefined;
  const block = saved[SETTINGS_KEY];
  if (isRecord(block)) return { config: { ...block, type: STRATEGY_TYPE }, source: "block" };
  const config = configOnCard(saved.views);
  return config && { config, source: "card" };
}

const generated = new WeakSet<FullHouseConfig>();

/** Remembers a configuration the strategy has just handed out; it needs no look at what is saved. */
export function markGenerated(config: FullHouseConfig): void {
  generated.add(config);
}

export const isGenerated = (config: FullHouseConfig): boolean => generated.has(config);
