import { answerOf } from "./answer";
import type { Page } from "./bar";
import { isRecord, type FullHouseConfig, type TopicName } from "./config";
import { roomPath } from "./navigate";
import {
  currentUrlPath,
  settingsIn,
  type SavedDashboard,
  type SettingsSource,
} from "./saved-dashboard";
import type { HomeAssistant } from "./types";

type PageTopic = Exclude<TopicName, "today">;

export interface TopicCards {
  /** The topics that have a tile. */
  topicTiles: ReadonlySet<unknown>;
  /** The topics whose devices a card of their page lists. */
  topicPages: ReadonlySet<PageTopic>;
  /** The fields of life and Activity, each with a tile or a page. */
  fieldTopics: ReadonlySet<unknown>;
  /** Whether a card lists the robots that the topic Household has. */
  hasRobots: boolean;
  /** Whether a card lists the machines that the topic Household has. */
  hasMachines: boolean;
  /** The entities of machines that have a card. */
  machines: ReadonlySet<unknown>;
  /** Whether there is the card with the hints. */
  hasHintsCard: boolean;
  /** Whether the hints are shown at all, on their card or in a header. */
  hasHints: boolean;
  /** Whether a card shows events and tasks. */
  hasToday: boolean;
  /** Whether there is the card of the moment area. */
  hasMomentCard: boolean;
  /** The topics for whose devices without a tile a header says when they need the user. */
  headerTopics: ReadonlySet<PageTopic>;
}

/** What the saved dashboard of a page says about the cards on it. */
export interface ShownDashboard {
  config?: FullHouseConfig;
  source?: SettingsSource;
  canSavePopups: boolean;
  hasPage(path: string): boolean;
  hasRoomPage(roomId: string): boolean;
  /** What is there of the topics where the dashboard is edited by hand; undefined with the strategy. */
  byHand?: TopicCards;
  /** The pages in the bar of each view that has one, by its path; only where `byHand` is there. */
  bars?: ReadonlyMap<string, Page[]>;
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

/** The cards on a dashboard, however deep they sit in stacks, sections and sidebars. */
function cardsIn(node: unknown): Record<string, unknown>[] {
  if (typeof node !== "object" || node === null) return [];
  const own = node as Record<string, unknown>;
  // A copy of the settings has the pages of the user as they once were.
  const deeper = Object.entries(node).flatMap(([key, value]) =>
    key === "dashboard" ? [] : cardsIn(value),
  );
  return "type" in own ? [own, ...deeper] : deeper;
}

const PAGE_CARDS: [type: string, topic: PageTopic][] = [
  ["custom:fh-security-card", "security"],
  ["custom:fh-household-card", "household"],
];
const FIELD_CARDS: unknown[] = ["custom:fh-field-card", "custom:fh-field-page-card"];
/** The cards of one field or topic, which need not name it. */
const OWN_CARDS: [type: string, topic: string][] = [
  ["custom:fh-energy-page-card", "energy"],
  ["custom:fh-activity-card", "activity"],
  ["custom:fh-activity-page-card", "activity"],
];
/** The chips of the header that together say what devices of a topic need, beside the hints. */
const TOPIC_CHIPS: Record<PageTopic, string[]> = {
  household: ["device"],
  security: ["device", "openings"],
};
/** The chips that a header leaves out; undefined for one of a room and for any other card. */
function hiddenChipsOf({ type, room, hide_chips }: Record<string, unknown>): unknown[] | undefined {
  if (type !== "custom:fh-header-card" || room) return undefined;
  return Array.isArray(hide_chips) ? hide_chips : [];
}

/** Only the header of the home view has these chips, and each can be hidden. */
function speaksFor(topic: PageTopic, card: Record<string, unknown>, hasHints: boolean): boolean {
  const hidden = hiddenChipsOf(card);
  if (!hidden) return false;
  // A danger is one of the hints, or has a chip of its own.
  const isDangerTold = topic !== "security" || hasHints || !hidden.includes("problems");
  return isDangerTold && !TOPIC_CHIPS[topic].some((chip) => hidden.includes(chip));
}

const isPage = (page: unknown): page is Page =>
  isRecord(page) && typeof page.path === "string" && typeof page.title === "string";

/** The pages that the bar on a view knows. */
function barOn(view: unknown): Page[] | undefined {
  const bar = cardsIn(view).find(({ type }) => type === "custom:fh-navigation-card");
  return bar && (Array.isArray(bar.pages) ? bar.pages.filter(isPage) : []);
}

const TODAY_CARDS: unknown[] = ["custom:fh-today-card", "custom:fh-today-page-card"];

/** Whether a card shows events and tasks; a header has them beside its date. */
const isOfToday = ({ type, room, hide_date, next_event }: Record<string, unknown>): boolean =>
  TODAY_CARDS.includes(type) ||
  (type === "custom:fh-header-card" && next_event === true && !room && !hide_date);

function read(saved: SavedDashboard): ShownDashboard {
  const settings = settingsIn(saved);
  if (settings?.source === "strategy")
    return { ...settings, canSavePopups: true, hasPage: () => true, hasRoomPage: () => true };
  const views: unknown[] = Array.isArray(saved.views) ? saved.views : [];
  const hasPage = (path: string): boolean =>
    views.some((view) => isRecord(view) && view.path === path);
  const cards = cardsIn(views);
  // Devices of the user's own win over the robots and machines.
  const householdLists = cards.filter(
    ({ type, robots, entities }) =>
      type === "custom:fh-devices-card" && robots === true && !entities,
  );
  const hasHintsCard = cards.some(({ type }) => type === "custom:fh-hints-card");
  const hasHints =
    hasHintsCard || cards.some((card) => hiddenChipsOf(card)?.includes("hints") === false);
  return {
    ...settings,
    canSavePopups: settings !== undefined,
    hasPage,
    hasRoomPage: (roomId) => hasPage(roomPath(roomId)),
    bars: new Map(
      views.flatMap((view) => {
        const pages = barOn(view);
        return isRecord(view) && pages ? [[String(view.path), pages] as const] : [];
      }),
    ),
    byHand: {
      topicTiles: new Set(
        cards.filter(({ type }) => type === "custom:fh-topic-card").map(({ topic }) => topic),
      ),
      fieldTopics: new Set([
        ...cards.filter(({ type }) => FIELD_CARDS.includes(type)).map(({ topic }) => topic),
        ...OWN_CARDS.filter(([own]) => cards.some(({ type }) => type === own)).map(
          ([, topic]) => topic,
        ),
      ]),
      topicPages: new Set(
        PAGE_CARDS.filter(([page]) => cards.some(({ type }) => type === page)).map(
          ([, topic]) => topic,
        ),
      ),
      hasRobots: householdLists.length > 0,
      hasMachines: householdLists.some(({ machines }) => machines === true),
      machines: new Set(
        cards.filter(({ type }) => type === "custom:fh-appliance-card").map(({ entity }) => entity),
      ),
      headerTopics: new Set(
        (["security", "household"] as const).filter((topic) =>
          cards.some((card) => speaksFor(topic, card, hasHints)),
        ),
      ),
      hasHintsCard,
      hasHints,
      hasToday: cards.some(isOfToday),
      hasMomentCard: cards.some(({ type }) => type === "custom:fh-moment-card"),
    },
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
