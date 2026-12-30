import { entityIdSet, type FullHouseConfig } from "../config";
import type { Discovery, RestOfPlatform } from "../discovery/discovery";
import { CARRIERS } from "../discovery/integrations";
import type { Thing } from "../discovery/inventory";
import { t, type LocaleKey } from "../i18n";
import { nameOfDevice } from "../names";
import type { HomeAssistant } from "../types";

export interface RestSource {
  /** The integration, empty for what has none. */
  id: string;
  name: string;
  count: number;
  /** Has only settings and diagnostics, so no field can take it. */
  isFixed?: boolean;
  /** Of an integration that only carries devices of others, those that a field can take. */
  devices?: { id: string; name: string; count: number }[];
}

export interface Rest {
  title: string;
  /** The most first. Worked out when it is read, because a home can have thousands. */
  readonly sources: RestSource[];
}

/** As Home Assistant calls it, once it has loaded the names. */
export const integrationName = (
  hass: HomeAssistant,
  platform: string,
  localize = hass.localize,
): string => localize?.(`component.${platform}.title`) || platform;

/** What the topics do not use. It is counted only, and holds the devices of the rooms as well. */
export function restOf(
  hass: HomeAssistant,
  discovery: Discovery,
  localize = hass.localize,
): Rest | undefined {
  const rest = hass.user?.is_admin ? discovery.rest : withoutPrivate(discovery);
  if (rest.length === 0) return undefined;
  const filled = (key: LocaleKey, count: number): string =>
    t(hass, key).replace("{count}", String(count));
  const named = rest.filter(({ platform }) => platform !== "");
  const without = sumOf(rest) - sumOf(named);
  const count = named.length > 0 ? sumOf(named) : without;
  const words = [`${count} ${t(hass, count === 1 ? "further_value" : "further_values")}`];
  if (named.length > 0)
    words.push(filled(named.length === 1 ? "of_integration" : "of_integrations", named.length));
  if (named.length > 0 && without > 0) words.push(filled("and_without_integration", without));
  return {
    title: words.join(" "),
    get sources() {
      return rest.map((item) => sourceOf(hass, item, localize));
    },
  };
}

/**
 * The integrations that a choice would still change something for: the choice for a device wins over
 * the one for its integration.
 */
export function addableIn(hass: HomeAssistant, { hide, topics }: FullHouseConfig): Set<string> {
  const hidden = entityIdSet(hide);
  const decided = new Set(Object.keys(topics?.sources ?? {}));
  return new Set(
    Object.values(hass.entities)
      .filter(
        (entry) =>
          !entry.hidden &&
          !entry.entity_category &&
          !hidden.has(entry.entity_id) &&
          !decided.has(entry.device_id ?? entry.entity_id) &&
          hass.states[entry.entity_id] !== undefined,
      )
      .map(({ platform }) => platform ?? ""),
  );
}

const sumOf = (list: { count: number }[]): number =>
  list.reduce((total, { count }) => total + count, 0);

/** Others do not even learn how much there is of somebody's health. */
const withoutPrivate = ({ rest, fields: { privateThings } }: Discovery): RestOfPlatform[] =>
  privateThings.size === 0
    ? rest
    : rest
        .map(({ platform, things }) => {
          const visible = things.filter(({ thing }) => !privateThings.has(thing));
          return { platform, count: sumOf(visible), things: visible };
        })
        .filter(({ count }) => count > 0)
        .sort((a, b) => b.count - a.count);

function sourceOf(
  hass: HomeAssistant,
  { platform, count, things }: RestOfPlatform,
  localize: HomeAssistant["localize"],
): RestSource {
  const source = {
    id: platform,
    name: platform ? integrationName(hass, platform, localize) : t(hass, "without_integration"),
    count,
  };
  if (!CARRIERS.has(platform)) {
    const isUsable = ({ facts }: Thing): boolean =>
      facts.some((fact) => fact.platform === platform && !fact.category);
    return things.some(({ thing }) => isUsable(thing)) ? source : { ...source, isFixed: true };
  }
  const devices = things
    .filter(({ thing }) => thing.facts.some(({ category }) => !category))
    .map((item) => ({
      id: item.thing.id,
      name: nameOfDevice(hass, item.thing.facts[0]!.id),
      count: item.count,
    }))
    .sort((a, b) => b.count - a.count);
  return devices.length > 0 ? { ...source, devices } : { ...source, isFixed: true };
}
