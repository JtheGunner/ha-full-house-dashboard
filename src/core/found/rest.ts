import { entityIdSet, type FullHouseConfig } from "../config";
import type { Discovery, RestOfPlatform } from "../discovery/discovery";
import { CARRIERS } from "../discovery/integrations";
import { isUnnamed } from "../discovery/personal";
import type { Thing } from "../discovery/inventory";
import { t } from "../i18n";
import { nameOfDevice } from "../names";
import type { HomeAssistant } from "../types";
import { closedTo } from "./closed";
import type { Waiting } from "./waiting";

export type RestDevice = Pick<RestSource, "id" | "name" | "count" | "waits">;

export interface RestSource {
  /** The integration, empty for what has none. */
  id: string;
  name: string;
  count: number;
  /** Has only settings and diagnostics, so no field can take it. */
  isFixed?: boolean;
  /** Which field it speaks of or what it measures, and why that is no question now. */
  waits?: string | undefined;
  /** Of an integration that only carries devices of others, those that a field can take. */
  devices?: RestDevice[];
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
  waiting?: Waiting,
  config: FullHouseConfig = { type: "" },
): Rest | undefined {
  const rest = hass.user?.is_admin ? discovery.rest : forOthers(hass, config, discovery);
  if (rest.length === 0) return undefined;
  const named = rest.filter(({ platform }) => platform !== "");
  const without = sumOf(rest) - sumOf(named);
  const values = t(hass, "further_values", { count: named.length > 0 ? sumOf(named) : without });
  const ofNamed =
    named.length > 0 ? t(hass, "of_integrations", { values, count: named.length }) : values;
  const title =
    named.length > 0 && without > 0
      ? t(hass, "and_without_integration", { values: ofNamed, count: without })
      : ofNamed;
  return {
    title,
    get sources() {
      return rest.map((item) => sourceOf(hass, item, localize, waiting));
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

/** Others do not even learn how much there is about somebody, or for a page that they cannot open. */
function forOthers(
  hass: HomeAssistant,
  config: FullHouseConfig,
  discovery: Discovery,
): RestOfPlatform[] {
  const closed = closedTo(hass, config, discovery);
  return discovery.rest
    .map(({ platform, things }) => {
      const visible = things.filter(
        ({ thing }) => !isUnnamed(hass, discovery, thing.id) && !closed.isThing(platform, thing.id),
      );
      return { platform, count: sumOf(visible), things: visible };
    })
    .filter(({ count }) => count > 0)
    .sort((a, b) => b.count - a.count);
}

function sourceOf(
  hass: HomeAssistant,
  { platform, count, things }: RestOfPlatform,
  localize: HomeAssistant["localize"],
  waiting?: Waiting,
): RestSource {
  const waits = waiting?.of(platform);
  const source = {
    id: platform,
    name: platform ? integrationName(hass, platform, localize) : t(hass, "without_integration"),
    count,
    ...(waits && { waits }),
  };
  if (!CARRIERS.has(platform)) {
    const isUsable = ({ facts }: Thing): boolean =>
      facts.some((fact) => fact.platform === platform && !fact.category);
    return things.some(({ thing }) => isUsable(thing)) ? source : { ...source, isFixed: true };
  }
  const devices = things
    .filter(({ thing }) => thing.facts.some(({ category }) => !category))
    .map(({ thing, count }): RestDevice => {
      const waits = waiting?.of(platform, thing.id);
      const name = nameOfDevice(hass, thing.facts[0]!.id);
      return { id: thing.id, name, count, ...(waits && { waits }) };
    })
    // Only the first ones are listed, and what waits must be among them.
    .sort((a, b) => Number(Boolean(b.waits)) - Number(Boolean(a.waits)) || b.count - a.count);
  return devices.length > 0 ? { ...source, devices } : { ...source, isFixed: true };
}
