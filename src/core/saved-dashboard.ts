import { isRecord, type FullHouseConfig } from "./config";
import { buildHome } from "./home-model";
import { HOME_PATH, roomPath } from "./navigate";
import { relationsOf } from "./relations/store";
import type { HomeAssistant } from "./types";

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

/**
 * What the bar at the top shows. Empty instead of missing: without a title in the first view, Home
 * Assistant shows the name of the dashboard there.
 */
export const barTitle = (config: FullHouseConfig): string => config.title ?? "";

/** What Home Assistant shows of the settings itself: the title and icon of a view, by its path. */
function changedViews(
  hass: HomeAssistant,
  before: FullHouseConfig,
  after: FullHouseConfig,
): Map<string, object> {
  const views = new Map<string, object>();
  if (before.title !== after.title) views.set(HOME_PATH, { title: barTitle(after) });
  const { rooms } = buildHome(hass, after, relationsOf(hass));
  for (const id of Object.keys({ ...before.rooms, ...after.rooms })) {
    const [old, now] = [before.rooms?.[id], after.rooms?.[id]];
    if (old?.name === now?.name && old?.icon === now?.icon) continue;
    const room = rooms.find((item) => item.id === id);
    const title = room?.name ?? now?.name ?? hass.areas[id]?.name;
    const icon = room?.icon ?? now?.icon;
    views.set(roomPath(id), { ...(title && { title }), ...(icon && { icon }) });
  }
  return views;
}

/**
 * The dashboard with other settings. After Home Assistant has taken control, they go into the block;
 * of the views only titles and icons follow, so that arrangement and cards stay as they are.
 */
export function withSettings(
  hass: HomeAssistant,
  saved: SavedDashboard,
  { config: before, source }: SavedSettings,
  next: FullHouseConfig,
): SavedDashboard {
  if (source === "strategy") return { ...saved, strategy: next };
  const changes = changedViews(hass, before, next);
  const views: unknown = Array.isArray(saved.views)
    ? saved.views.map((view: unknown) =>
        isRecord(view) ? { ...view, ...changes.get(String(view.path)) } : view,
      )
    : saved.views;
  return { ...saved, ...changes.get(HOME_PATH), [SETTINGS_KEY]: next, views };
}

const generated = new WeakSet<FullHouseConfig>();

/** Remembers a configuration the strategy has just handed out; it needs no look at what is saved. */
export function markGenerated(config: FullHouseConfig): void {
  generated.add(config);
}

/**
 * After "Take control" the cards keep the same object until the page is loaded again, although the
 * settings can now change without them.
 */
export function unmarkGenerated(config: FullHouseConfig): void {
  generated.delete(config);
}

export const isGenerated = (config: FullHouseConfig): boolean => generated.has(config);
