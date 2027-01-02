import type { PopupTarget } from "../../popup/controller";
import {
  entityIdOf,
  entityIdSet,
  MOMENT_WORDS,
  type FullHouseConfig,
  type MomentContent,
  type MomentItem,
  type MomentWord,
  type TopicName,
  type TopicsConfig,
} from "../config";
import { machineFor, type Discovery } from "../discovery/discovery";
import { todaySources, type Layout } from "../discovery/layout";
import type { Home } from "../home-model";
import { t } from "../i18n";
import { shownState, withoutDoubles, type ShownState } from "../light-pairs";
import { TOPIC_PATHS } from "../navigate";
import { nameOfTopic, ownNameOfPage } from "../page-names";
import { friendlyName } from "../names";
import {
  hasOnOff,
  isActive,
  lookOf,
  reportedNumber,
  stateText,
  weatherIcon,
  weatherText,
  type KindName,
} from "../state";
import type { Events } from "../topics/event-store";
import { dueCollections } from "../topics/dates";
import { nextOne, shortWhen } from "../topics/events";
import { LIGHTS_ICON, litList, litNow } from "../topics/lit-now";
import { machineOf } from "../topics/machine";
import { openingsList, openOrUnsureNow } from "../topics/open-now";
import { unsureOpenings } from "../topics/security";
import { openCount } from "../topics/tasks";
import type { HomeAssistant } from "../types";
import type { Choice } from "./engine";

/** An entity to tap, a popup to open or a page to go to. */
export type TileTap = { automatic: string } | { popup: PopupTarget } | { page: string };

export interface MomentTile {
  /** The word or the entity id. */
  id: string;
  icon: string;
  name: string;
  state: string;
  isActive: boolean;
  kind?: KindName;
  /** Without one the tile is no button. */
  tap?: TileTap;
}

export interface TileContext {
  hass: HomeAssistant;
  config: FullHouseConfig;
  home: Home;
  discovery: Discovery;
  events: Events;
  now: Date;
  hasPage: (path: string) => boolean;
}

/** What the area shows when nobody chose anything. */
export const AUTOMATIC_TILES: MomentWord[] = ["weather", "lights", "openings", "tasks"];

export const isWord = (item: MomentItem): item is MomentWord =>
  (MOMENT_WORDS as readonly unknown[]).includes(item);

/**
 * One tile for each item that exists. Only what is gone, and a word without a source in the home,
 * has none: what has nothing to report keeps its tile, so that none vanishes under a finger. A lamp
 * and its switch have one tile together, whichever of them is named.
 */
export function momentTiles(items: MomentItem[], context: TileContext): MomentTile[] {
  return withoutDoubles(context.home, items).flatMap((item) => {
    const tile = isWord(item) ? WORD_TILES[item](context) : entityTile(context, entityIdOf(item));
    return tile ? [tile] : [];
  });
}

const TOPIC_OF_WORD: Partial<Record<MomentWord, TopicName>> = {
  events: "today",
  tasks: "today",
  openings: "security",
};

/** Whether nothing but the user may pick the word, because its topic is hidden. */
export const isTopicHidden = (word: MomentWord, topics: TopicsConfig = {}): boolean => {
  const topic = TOPIC_OF_WORD[word];
  return topic !== undefined && Boolean(topics.hide?.includes(topic));
};

/** What a choice shows. The area picks for itself where `otherwise` has nothing, or nothing any more. */
export function contentOf({ rule }: Choice, context: TileContext): MomentContent {
  if (rule) return rule;
  const { moment, topics } = context.config;
  const { otherwise } = moment ?? {};
  const isChosen = Boolean(otherwise?.tiles?.length || otherwise?.cards?.length);
  if (otherwise && isChosen && !isGoneForGood(otherwise, context)) return otherwise;
  return { tiles: AUTOMATIC_TILES.filter((word) => !isTopicHidden(word, topics)) };
}

export function hasContent(
  { tiles = [], cards = [] }: MomentContent,
  context: TileContext,
): boolean {
  return cards.length > 0 || momentTiles(tiles, context).length > 0;
}

/** While Home Assistant starts, its integrations bring their entities one after the other. */
const STARTING = ["NOT_RUNNING", "STARTING"];

/** Whether none of the chosen tiles exists, and not just because Home Assistant is still loading. */
export function isGoneForGood(content: MomentContent, context: TileContext): boolean {
  const { hass } = context;
  const { tiles = [] } = content;
  if (tiles.length === 0 || hasContent(content, context)) return false;
  // An entity that Home Assistant knows, but that has no state yet, is still to come.
  const isLoading =
    STARTING.includes(hass.config?.state ?? "") ||
    tiles.some((item) => !isWord(item) && hass.entities[entityIdOf(item)] !== undefined);
  return !isLoading;
}

/** The entities whose change can change one of these tiles; for a lamp with a switch, one of both. */
export function watchedByTiles(items: MomentItem[], context: TileContext): string[] {
  return [
    ...new Set(
      items.flatMap((item) => (isWord(item) ? WORD_SOURCES[item](context) : [entityIdOf(item)])),
    ),
  ];
}

/** As everywhere, but the text for a lamp that does not answer is too long here; the icon says "on". */
const tileText = (hass: HomeAssistant, state: ShownState): string =>
  state.state === "on" && state.lamp?.is === "away"
    ? t(hass, "moment_lamp_not_reachable")
    : stateText(hass, state);

function entityTile(
  { hass, home, discovery, now }: TileContext,
  id: string,
): MomentTile | undefined {
  const state = shownState(hass, home, id);
  if (!state) return undefined;
  const { icon, kind } = lookOf(state);
  // The sensor for its state stands for the whole machine, as on its card and in its popup.
  const machine = machineFor(discovery, id);
  const { name, icon: machineIcon } = machine ? machineOf(hass, machine, now) : {};
  return {
    id,
    icon: machineIcon ?? icon,
    name: name ?? friendlyName(state, id),
    state: tileText(hass, state),
    // The number of a reading is neither on nor off.
    isActive: hasOnOff(id) && isActive(state),
    kind,
    tap: { automatic: id },
  };
}

const existing = (hass: HomeAssistant, ids: string[] = []): string[] =>
  ids.filter((id) => hass.states[id]);

/** Of Today, also while the topic is hidden: a rule that names them means them. */
const sourcesOfToday = ({ config, discovery }: TileContext): Layout["today"] =>
  todaySources(discovery.rated, config.topics);

const calendarsOf = (context: TileContext): string[] =>
  existing(context.hass, sourcesOfToday(context)?.calendars);

const listsOf = (context: TileContext): string[] =>
  existing(context.hass, sourcesOfToday(context)?.lists);

const todayPage = ({ hasPage }: TileContext): TileTap | undefined =>
  hasPage(TOPIC_PATHS.today) ? { page: TOPIC_PATHS.today } : undefined;

/** The next event, with its title as name; else why there is none to name. */
function eventsTile(context: TileContext): MomentTile | undefined {
  const { hass, config, events, now } = context;
  const collections = sourcesOfToday(context)?.collections;
  const hasCalendar = calendarsOf(context).length > 0;
  if (!hasCalendar && !collections) return undefined;
  // A calendar that answers later could have an earlier event.
  const state = hasCalendar ? events.state : "ready";
  const isLoading = state === "loading";
  const chosen = entityIdSet(config.topics?.show);
  const all = [...events.events, ...dueCollections(hass, collections, now)];
  const next = isLoading ? undefined : nextOne(hass, all, now, chosen);
  const quiet = {
    loading: "moment_loading",
    failed: "moment_calendar_unreadable",
    ready: "moment_no_events",
  } as const;
  return {
    id: "events",
    icon: "mdi:calendar",
    name: next?.title ?? nameOfTopic(hass, config, "today"),
    state: next ? shortWhen(hass, next, now) : t(hass, quiet[state]),
    isActive: false,
    tap: todayPage(context),
  };
}

function tasksTile(context: TileContext): MomentTile | undefined {
  const { hass, config } = context;
  const lists = listsOf(context);
  if (lists.length === 0) return undefined;
  const count = openCount(hass, lists);
  // A list that cannot be read does not say that nothing is open.
  const isUnreadable = lists.some((id) => reportedNumber(hass, id) === undefined);
  const quiet = isUnreadable ? "moment_tasks_unreadable" : "moment_no_tasks";
  const [only, ...others] = lists as [string, ...string[]];
  return {
    id: "tasks",
    icon: "mdi:checkbox-marked-outline",
    name:
      others.length > 0
        ? nameOfTopic(hass, config, "today")
        : friendlyName(hass.states[only], only),
    state: count > 0 ? t(hass, "moment_open_tasks", { count }) : t(hass, quiet),
    isActive: false,
    tap: todayPage(context),
  };
}

function weatherTile({ hass, home }: TileContext): MomentTile | undefined {
  const state = home.weather ? hass.states[home.weather] : undefined;
  if (!state) return undefined;
  return {
    id: "weather",
    icon: weatherIcon(state),
    name: t(hass, "moment_weather"),
    state: weatherText(hass, state) ?? stateText(hass, state),
    isActive: false,
    kind: "media",
    tap: { popup: { entityId: state.entity_id } },
  };
}

function lightsTile({ hass, home }: TileContext): MomentTile | undefined {
  const { lit, total } = litNow(hass, home);
  if (total === 0) return undefined;
  const count = lit.length;
  return {
    id: "lights",
    icon: LIGHTS_ICON,
    name: t(hass, "lights"),
    state: count > 0 ? t(hass, "moment_lights_on", { count }) : t(hass, "moment_lights_off"),
    isActive: count > 0,
    kind: "light",
    tap: count > 0 ? { popup: litList(hass, lit) } : undefined,
  };
}

function openingsTile({
  hass,
  config,
  home,
  discovery,
  hasPage,
}: TileContext): MomentTile | undefined {
  const { open, silent, hasContacts } = openOrUnsureNow(hass, config, home, discovery);
  if (!hasContacts) return undefined;
  // The usual name is a short word of its own, because the tile is small.
  const name = ownNameOfPage(hass, config, "security") ?? t(hass, "moment_security");
  const tile = { id: "openings", name, kind: "cover" } as const;
  // "All closed" would be a claim about what cannot be reached.
  const isSilent = open.length === 0 && silent.length > 0;
  const entities = isSilent ? silent : open;
  if (entities.length === 0)
    return {
      ...tile,
      icon: "mdi:window-closed-variant",
      state: t(hass, "all_closed"),
      isActive: false,
      tap: hasPage(TOPIC_PATHS.security) ? { page: TOPIC_PATHS.security } : undefined,
    };
  const list = openingsList(hass, entities, isSilent);
  const count = entities.length;
  return {
    ...tile,
    icon: list.icon,
    state: t(hass, isSilent ? "count_not_reachable" : "count_open", { count }),
    isActive: !isSilent,
    tap: { popup: list },
  };
}

const WORD_TILES: Record<MomentWord, (context: TileContext) => MomentTile | undefined> = {
  events: eventsTile,
  tasks: tasksTile,
  weather: weatherTile,
  lights: lightsTile,
  openings: openingsTile,
};

/** The entities that a word speaks of. */
const WORD_SOURCES: Record<MomentWord, (context: TileContext) => string[]> = {
  events: calendarsOf,
  tasks: listsOf,
  weather: ({ home }) => (home.weather ? [home.weather] : []),
  lights: ({ home }) => home.rooms.flatMap((room) => room.lights),
  openings: ({ home, discovery }) => [
    ...home.rooms.flatMap((room) => room.openings),
    ...unsureOpenings(discovery),
    ...discovery.building
      .filter(({ ability }) => ability === "opens")
      .flatMap(({ entities }) => entities),
  ],
};
