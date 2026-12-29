import { answerOf } from "./answer";
import type { FullHouseConfig } from "./config";
import { currentUrlPath, STRATEGY_TYPE } from "./dashboard-store";
import { roomPath } from "./navigate";
import type { HomeAssistant } from "./types";

/** What the saved dashboard of a page says about the cards on it. */
export interface ShownDashboard {
  config?: FullHouseConfig;
  canSavePopups: boolean;
  hasPage(path: string): boolean;
  hasRoomPage(roomId: string): boolean;
  /** The topics that have a tile; undefined where the strategy decides. */
  topicTiles?: ReadonlySet<unknown>;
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

interface SavedDashboard {
  strategy?: { type?: unknown };
  views?: unknown;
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

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isOurs = (value: unknown): value is FullHouseConfig =>
  isRecord(value) && value.type === STRATEGY_TYPE;

/** The first configuration a card carries, however deep it sits in stacks, sections and sidebars. */
function configOnCard(node: unknown): FullHouseConfig | undefined {
  if (!isRecord(node)) return undefined;
  if (isOurs(node.dashboard)) return node.dashboard;
  for (const child of Object.values(node)) {
    const found = configOnCard(child);
    if (found) return found;
  }
  return undefined;
}

/** The topics of all tiles, however deep they sit. */
function topicTilesIn(node: unknown): unknown[] {
  if (!isRecord(node)) return [];
  if (node.type === "custom:fh-topic-card") return [node.topic];
  return Object.values(node).flatMap(topicTilesIn);
}

function read(saved: SavedDashboard): ShownDashboard {
  if (isOurs(saved.strategy))
    return {
      config: saved.strategy,
      canSavePopups: true,
      hasPage: () => true,
      hasRoomPage: () => true,
    };
  const views: unknown[] = Array.isArray(saved.views) ? saved.views : [];
  const hasPage = (path: string): boolean =>
    views.some((view) => isRecord(view) && view.path === path);
  return {
    config: configOnCard(views),
    canSavePopups: false,
    hasPage,
    hasRoomPage: (roomId) => hasPage(roomPath(roomId)),
    topicTiles: new Set(topicTilesIn(views)),
  };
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
