import { entityIdSet, type FullHouseConfig, type TopicName, type TopicsConfig } from "../config";
import { WITH_A_SPEAKER, type Home, type Room } from "../home-model";
import type { AbilityName } from "./abilities";
import type { FieldTile } from "./field-topics";
import { makesSteam, vehicleIn } from "./appliance";
import type { Fact, Inventory, Thing } from "./inventory";
import { isCooler } from "./program";
import type { Rated } from "./rating";

/** The devices that count for the topics, without those the user hid or left out. */
export interface TopicItems {
  household: Rated[];
  security: Rated[];
}

/** A topic on the home view. What another topic has too little of is a section on its page. */
export interface Tile extends TopicItems {
  topic: "household" | "security" | "home";
}

/** Sensors that tell days or times of one thing. */
export type DatedSource = Pick<Rated, "entities" | "about">;

export interface Layout {
  today?: {
    calendars: string[];
    lists: string[];
    /** Collections of waste that no calendar of the same device tells. */
    collections?: DatedSource[];
    /** Departures, by stop or connection. */
    departures?: DatedSource[];
  };
  /** The dashboard is edited by hand and has no card for today any more. */
  isTodayGone?: boolean;
  /** The tiles are those of a dashboard that is edited by hand, not what the home would get. */
  isByHand?: boolean;
  /** The most important first. */
  tiles: Tile[];
  /** The pages of fields of life, after those. */
  fieldTiles: FieldTile[];
  /** Whether there is a page about activity and health, which only those see whom it is about. */
  hasActivity: boolean;
  /** The user wants no such page, so nothing about it is a question. */
  isActivityHidden?: boolean;
  /** Everybody whom the user did not leave out, whatever topics there are. */
  people: string[];
  /** Vehicles, animals and others with a tracker, which stand with the people but are none. */
  companions: string[];
  /**
   * Devices of the kinds that belong into rooms, but that no room shows: without an area, or in one
   * that is no room. Services do not count. `isMost` when fewer than half of all such devices have
   * an area.
   */
  unassigned: { entities: string[]; isMost: boolean };
}

interface Context {
  inventory: Inventory;
  home: Home;
  /** Lights that are the screen of a media player. */
  screens: ReadonlySet<string>;
  topics?: TopicsConfig;
  rooms?: FullHouseConfig["rooms"];
}

const HOUSEHOLD: AbilityName[] = ["program", "cleans", "wears", "care"];
const SECURITY: AbilityName[] = ["opens", "guards", "danger"];
/** One device with such an ability is enough for a topic. */
const ENOUGH_ALONE: AbilityName[] = ["guards", "danger"];
const TODAY: AbilityName[] = ["events", "tasks", "collection", "departure"];
const LARGE_FROM = 2;
/** How many devices say how important a topic is; more of them do not make it more important. */
const BEST_COUNT = 5;
/** The list that Home Assistant sets up in every new installation. */
const DEFAULT_LIST = "shopping_list";
const ROOM_DOMAINS = ["light", "climate", "cover", "media_player", "fan", "lock", "vacuum"];

/** The topic that takes what has an ability. Security lists people, too, but they do not depend on it. */
export function topicOf(ability: AbilityName): TopicName {
  if (TODAY.includes(ability)) return "today";
  return HOUSEHOLD.includes(ability) ? "household" : "security";
}

/** What a topic has of everything that was found; nothing when the user hid it. */
const itemsIn = (
  rated: Rated[],
  topics: TopicsConfig,
  topic: TopicName,
  abilities: AbilityName[],
): Rated[] =>
  topics.hide?.includes(topic)
    ? []
    : rated.filter(({ isShown, ability }) => isShown && abilities.includes(ability));

/** Also there without a tile, such as for a single lock in a room. */
export const topicItems = (rated: Rated[], topics: TopicsConfig = {}): TopicItems => ({
  household: itemsIn(rated, topics, "household", HOUSEHOLD),
  security: itemsIn(rated, topics, "security", SECURITY),
});

/** Decides what the home view shows of everything that was found. */
export function decide(
  rated: Rated[],
  context: Context,
): Omit<Layout, "fieldTiles" | "companions" | "hasActivity"> {
  const { inventory, home, screens, topics = {}, rooms } = context;
  const { household, security } = topicItems(rated, topics);
  const tiles = tilesOf(household, security, home);
  return {
    today: topics.hide?.includes("today") ? undefined : todaySources(rated, topics),
    tiles,
    people: peopleOf(inventory, topics),
    unassigned: unassignedOf(inventory, home, screens, rooms),
  };
}

function tilesOf(household: Rated[], security: Rated[], home: Home): Tile[] {
  const isHouseholdLarge = isLarge(household);
  const isSecurityLarge = isLarge(security);
  if (isHouseholdLarge && isSecurityLarge) {
    const tiles: Tile[] = [
      { topic: "security", household: [], security },
      { topic: "household", household, security: [] },
    ];
    // On a tie, the order above stays.
    return weightOf(household) > weightOf(security) ? tiles.reverse() : tiles;
  }
  if (isSecurityLarge) return [{ topic: "security", household, security }];
  if (isHouseholdLarge) return [{ topic: "household", household, security }];
  const things = thingsOf([...household, ...security]);
  if (things.length === 0 || (things.length === 1 && isInRoom(things[0]!, home))) return [];
  return [{ topic: "home", household, security }];
}

const thingsOf = (items: Rated[]): Thing[] => [...new Set(items.map(({ thing }) => thing))];

const isLarge = (items: Rated[]): boolean =>
  thingsOf(items).length >= LARGE_FROM ||
  items.some(({ ability }) => ENOUGH_ALONE.includes(ability));

/** The sum of the best devices, each with the best of its abilities. */
function weightOf(items: Rated[]): number {
  const best = new Map<Thing, number>();
  for (const { thing, points } of items)
    best.set(thing, Math.max(points, best.get(thing) ?? points));
  return [...best.values()]
    .sort((a, b) => b - a)
    .slice(0, BEST_COUNT)
    .reduce((sum, points) => sum + points, 0);
}

function isInRoom({ facts }: Thing, home: Home): boolean {
  const ids = idsInRooms(home);
  const isListed = (id: string): boolean =>
    ids.has(id) || home.rooms.some(({ readings }) => readings?.includes(id));
  return facts.some(({ id }) => isListed(id));
}

export const idsInRooms = ({ rooms }: Home): ReadonlySet<string> =>
  new Set(rooms.flatMap(devicesIn));

const devicesIn = (room: Room): string[] => [
  ...room.lights,
  ...Object.values(room.lightMembers).flat(),
  ...Object.values(room.lightPairs),
  ...room.climates,
  ...room.covers,
  ...room.media,
  ...room.devices,
  ...room.presence,
  ...room.openings,
];

/** What Today shows, or would show if the topic was not hidden. */
export function todaySources(rated: Rated[], topics: TopicsConfig = {}): Layout["today"] {
  const of = (ability: AbilityName): Rated[] =>
    itemsIn(rated, { ...topics, hide: [] }, "today", [ability]);
  const events = of("events");
  const withCalendar = new Set(events.map(({ thing }) => thing));
  const dates = {
    collections: of("collection").filter(({ thing }) => !withCalendar.has(thing)),
    departures: of("departure"),
  };
  return todayOf(events, of("tasks"), dates, topics);
}

function todayOf(
  events: Rated[],
  tasks: Rated[],
  { collections, departures }: { collections: Rated[]; departures: Rated[] },
  topics: TopicsConfig,
): Layout["today"] {
  const chosen = entityIdSet(topics.show);
  const isOwn = ({ thing, entities }: Rated): boolean =>
    thing.facts.some(
      ({ id, platform }) => entities.includes(id) && (platform !== DEFAULT_LIST || chosen.has(id)),
    );
  const dated = collections.length + departures.length;
  if (events.length === 0 && dated === 0 && !tasks.some(isOwn)) return undefined;
  const idsOf = (items: Rated[]): string[] => items.flatMap(({ entities }) => entities);
  const sourcesOf = (items: Rated[]): DatedSource[] =>
    items.map(({ entities, about }) => ({ entities, ...(about && { about }) }));
  return {
    calendars: idsOf(events),
    lists: idsOf(tasks),
    ...(collections.length > 0 && { collections: sourcesOf(collections) }),
    ...(departures.length > 0 && { departures: sourcesOf(departures) }),
  };
}

function peopleOf({ things }: Inventory, topics: TopicsConfig): string[] {
  const leftOut = entityIdSet(topics.leave_out);
  return things
    .flatMap(({ facts }) => facts)
    .filter(({ id, domain }) => domain === "person" && !leftOut.has(id))
    .map(({ id }) => id);
}

function unassignedOf(
  { things }: Inventory,
  home: Home,
  screens: ReadonlySet<string>,
  rooms: FullHouseConfig["rooms"],
): Layout["unassigned"] {
  const inRooms = new Set([
    ...idsInRooms(home),
    ...home.rooms.flatMap(({ readings = [] }) => readings),
  ]);
  // A lamp that is one light with its switch is no device of its own.
  const lamps = new Set(Object.values(home.lightPairs));
  const devices = things
    .flatMap(roomDevicesOf)
    .filter(({ id }) => !screens.has(id) && !lamps.has(id));
  const isHidden = ({ areaId }: Fact): boolean => Boolean(areaId && rooms?.[areaId]?.hide);
  return {
    entities: devices
      .filter((fact) => !inRooms.has(fact.id) && !isHidden(fact))
      .map(({ id }) => id),
    isMost: devices.filter(({ areaId }) => !areaId).length > devices.length / 2,
  };
}

/**
 * What a room could show of a thing. A service, such as an internet radio, is nothing one could put
 * into a room.
 */
function roomDevicesOf({ facts, isService, isDevice }: Thing): Fact[] {
  if (isService) return [];
  const vehicle = isDevice ? vehicleIn(facts) : undefined;
  // A vehicle is one card, whatever one can open or switch in it.
  if (vehicle) return facts.filter(({ id }) => id === vehicle.values[0]);
  // The zones of a fridge and the steam of a coffee machine heat or cool no room.
  const isOfAppliance = ({ domain, key }: Fact): boolean =>
    ["climate", "water_heater"].includes(domain) && (isCooler(facts) || makesSteam(key));
  const devices = facts.filter(
    (fact) => !fact.category && ROOM_DOMAINS.includes(fact.domain) && !isOfAppliance(fact),
  );
  // As in a room, the speaker of a robot is no player.
  const speaks = devices.some(({ domain }) => WITH_A_SPEAKER.includes(domain));
  return speaks ? devices.filter(({ domain }) => domain !== "media_player") : devices;
}
