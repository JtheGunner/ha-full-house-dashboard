import { answerOf } from "./answer";
import { isRecord, type FullHouseConfig } from "./config";
import { roomPath } from "./navigate";
import {
  currentUrlPath,
  settingsIn,
  type SavedDashboard,
  type SettingsSource,
} from "./saved-dashboard";
import type { HomeAssistant } from "./types";

/** What the saved dashboard of a page says about the cards on it. */
export interface ShownDashboard {
  config?: FullHouseConfig;
  source?: SettingsSource;
  canSavePopups: boolean;
  hasRoomPage(roomId: string): boolean;
}

/** "pending": asked, no answer yet. "unknown": error, silence for 15 s, or no `callWS`. */
export type DashboardAnswer = ShownDashboard | "pending" | "unknown";

/** How long a failed question rests, because cards ask with every change of the home. */
const RETRY_MS = 30_000;

interface Lookup {
  answer: DashboardAnswer;
  isAsking: boolean;
  /** Whether the answer is to be asked for again, at `retryAt` at the earliest. */
  isStale: boolean;
  retryAt: number;
}

const lookups = new Map<string | null, Lookup>();
const listeners = new Set<() => void>();
const subscribed = new WeakSet<NonNullable<HomeAssistant["connection"]>>();

export function onDashboardAnswer(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function forgetDashboards(): void {
  lookups.clear();
}

function read(saved: SavedDashboard): ShownDashboard {
  const settings = settingsIn(saved);
  if (settings?.source === "strategy")
    return { ...settings, canSavePopups: true, hasRoomPage: () => true };
  const views: unknown[] = Array.isArray(saved.views) ? saved.views : [];
  return {
    ...settings,
    canSavePopups: settings !== undefined,
    hasRoomPage: (roomId) => views.some((view) => isRecord(view) && view.path === roomPath(roomId)),
  };
}

/**
 * The configuration that applies to a card with a copy of its own. Once Home Assistant has taken
 * control, the block of the dashboard wins, so that there is one place to change the settings.
 */
export function configFor(
  own: FullHouseConfig | undefined,
  answer: DashboardAnswer,
): FullHouseConfig | undefined {
  if (typeof answer !== "object") return own;
  return answer.source === "block" ? answer.config : (own ?? answer.config);
}

/** Takes over what has just been saved, so that all cards show it at once. */
export function noteDashboard(urlPath: string | null, saved: SavedDashboard): void {
  lookups.set(urlPath, { answer: read(saved), isAsking: false, isStale: false, retryAt: 0 });
  listeners.forEach((listener) => listener());
}

function watchChanges(hass: HomeAssistant): void {
  const { connection } = hass;
  if (!connection || subscribed.has(connection)) return;
  subscribed.add(connection);
  connection
    .subscribeEvents<{ data: { url_path: string | null } }>(({ data }) => {
      const lookup = lookups.get(data.url_path === "lovelace" ? null : data.url_path);
      if (!lookup) return;
      lookup.isStale = true;
      lookup.retryAt = 0;
    }, "lovelace_updated")
    // Without the events an answer only lasts until the page is loaded again.
    .catch((error: unknown) => console.warn("Full House: no dashboard events", error));
}

async function ask(hass: HomeAssistant, url_path: string | null, lookup: Lookup): Promise<void> {
  lookup.isAsking = true;
  lookup.isStale = false;
  try {
    const request = hass.callWS!<SavedDashboard>({ type: "lovelace/config", url_path });
    lookup.answer = read(await answerOf(request, () => new Error("no answer")));
  } catch (error) {
    console.warn("Full House: the dashboard could not be read", error);
    if (lookup.answer === "pending") lookup.answer = "unknown";
    lookup.isStale = true;
    lookup.retryAt = Date.now() + RETRY_MS;
  }
  lookup.isAsking = false;
  if (lookups.get(url_path) === lookup) listeners.forEach((listener) => listener());
}

/**
 * The saved dashboard of a page, asked for once and kept until it changes. After a change the old
 * answer stays until the new one is there.
 */
export function shownDashboard(
  hass: HomeAssistant,
  urlPath: string | null = currentUrlPath(),
): DashboardAnswer {
  let lookup = lookups.get(urlPath);
  if (!hass.callWS) return lookup?.answer ?? "unknown";
  if (!lookup) {
    lookup = { answer: "pending", isAsking: false, isStale: true, retryAt: 0 };
    lookups.set(urlPath, lookup);
  }
  watchChanges(hass);
  if (!lookup.isAsking && lookup.isStale && Date.now() >= lookup.retryAt)
    void ask(hass, urlPath, lookup);
  return lookup.answer;
}
