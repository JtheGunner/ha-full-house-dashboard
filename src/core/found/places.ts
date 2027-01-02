import type { FullHouseConfig, TopicName } from "../config";
import type { Discovery } from "../discovery/discovery";
import { hasOwnPage, type FieldTopic } from "../discovery/field-topics";
import { topicOf, type Tile } from "../discovery/layout";
import { BROWSERS } from "../discovery/integrations";
import type { Thing } from "../discovery/inventory";
import type { FieldName } from "../discovery/meanings";
import type { Rated } from "../discovery/rating";
import { t } from "../i18n";
import { nameOfPage } from "../page-names";
import { fieldsOf } from "../topics/field-pages";
import type { HomeAssistant } from "../types";

/** People and fields have a heading of their own, because no topic decides about them. */
export type Place = Tile["topic"] | FieldTopic | "activity" | "today" | "people" | "fields";

/** Where to find an entity again, built once per discovery. */
export interface Index {
  rated: Map<string, Rated>;
  doubts: ReadonlySet<string>;
  /** Devices that are left out as a whole. What wears out goes with them, everything else stays. */
  leftWhole: ReadonlySet<string>;
}

const indexes = new WeakMap<Discovery, Index>();

export function indexOf(discovery: Discovery): Index {
  const known = indexes.get(discovery);
  if (known) return known;
  const index: Index = {
    rated: new Map(discovery.recognised.flatMap((item) => item.entities.map((id) => [id, item]))),
    doubts: new Set(discovery.doubts.map(({ entity }) => entity)),
    leftWhole: new Set(
      discovery.recognised
        .filter((item) => isWhole(item) && item.reasons.includes("left_out"))
        .map(({ thing }) => thing.id),
    ),
  };
  indexes.set(discovery, index);
  return index;
}

/** Whether a device is left out as a whole with it, see `rate`. */
export const isWhole = ({ ability, program }: Rated): boolean =>
  ability === "cleans" || program !== undefined;

/**
 * Small topics share a tile, so the page of a topic may have another name. On a dashboard that is
 * edited by hand, a topic may show only some of its devices, so `thing` asks for one of them.
 */
export const placeOf = (
  { layout }: Discovery,
  topic: TopicName,
  thing?: Thing,
): Place | undefined =>
  topic === "today"
    ? layout.today && "today"
    : layout.tiles.find((tile) => tile[topic].some((item) => !thing || item.thing.id === thing.id))
        ?.topic;

/** Whether it belongs to a browser that shows the dashboard. */
export const isBrowser = (hass: HomeAssistant, id: string): boolean =>
  hass.states[id] !== undefined && BROWSERS.has(hass.entities[id]?.platform ?? "");

/**
 * The list of a new installation counts, but is not enough for Today. What only its owner sees there
 * is not missing.
 */
export const isMissingInToday = ({ layout, rated }: Discovery, item: Rated): boolean =>
  topicOf(item.ability) === "today" && !layout.today && rated.includes(item);

/**
 * The page of a field, where it has one. Of a field with a page of its own, the list of what is good
 * to know still has what finds no place there, so `things` asks for those of one source. That list
 * has no sockets of energy unless the user wants them, so a source can be nowhere.
 */
export function placeOfField(
  { layout, fieldItems }: Discovery,
  name: FieldName,
  things: Thing[] = [],
): Place {
  const isOwn = hasOwnPage(fieldItems, name);
  const isNoted = (thing: Thing): boolean =>
    fieldItems.notes.some((note) => note.field === name && note.thing === thing);
  const isOnPage = ({ id }: Thing): boolean => fieldItems.onEnergyPage?.has(id) === true;
  const isOnlyNoted =
    isOwn && things.length > 0 && things.every((thing) => isNoted(thing) && !isOnPage(thing));
  const isUnlisted = name === "energy" && things.length > 0 && !things.some(isNoted);
  const has = (topic: FieldTopic): boolean =>
    fieldsOf(topic).some((field) => field === name) &&
    !(topic === "good_to_know" && isUnlisted) &&
    (!isOwn || (topic === "good_to_know") === isOnlyNoted);
  return layout.fieldTiles.find(({ topic }) => has(topic))?.topic ?? "fields";
}

export function placeName(hass: HomeAssistant, config: FullHouseConfig, place: Place): string {
  if (place === "fields") return t(hass, "found_no_page");
  if (place === "people") return t(hass, place);
  return nameOfPage(hass, config, place);
}
