import type { TopicName } from "../config";
import type { Discovery } from "../discovery/discovery";
import { topicOf, type Tile } from "../discovery/layout";
import { BROWSERS } from "../discovery/integrations";
import type { Thing } from "../discovery/inventory";
import type { Rated } from "../discovery/rating";
import type { LocaleKey } from "../i18n";
import { TOPIC_LOOKS } from "../topics/summary";
import type { HomeAssistant } from "../types";

/** People and fields have a heading of their own, because no topic decides about them. */
export type Place = Tile["topic"] | "today" | "people" | "fields";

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
    rated: new Map(discovery.rated.flatMap((item) => item.entities.map((id) => [id, item]))),
    doubts: new Set(discovery.doubts.map(({ entity }) => entity)),
    leftWhole: new Set(
      discovery.rated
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

/** The list of a new installation counts, but is not enough for Today. */
export const isMissingInToday = ({ layout }: Discovery, { ability }: Rated): boolean =>
  topicOf(ability) === "today" && !layout.today;

export const placeName = (place: Place): LocaleKey => {
  if (place === "fields") return "found_no_page";
  return place === "today" || place === "people" ? place : TOPIC_LOOKS[place].name;
};
