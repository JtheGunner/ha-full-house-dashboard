/**
 * What the values of a room leave to others, and what they take in addition: a device of technology
 * has its place under Technology, and a service that tells of energy or of the air outside stands in
 * the room that the user gave it. Told by what they measure, never by a name.
 */
import type { TopicsConfig } from "./config";
import { CARRIERS, KNOWN_FIELDS } from "./discovery/integrations";
import { factOf, type Fact } from "./discovery/inventory";
import { meaningIn } from "./discovery/meanings";
import { technicalOf } from "./discovery/technical";
import { entityOf } from "./everyday-values";
import { leadingValues } from "./room-readings";
import type { HassEntityRegistryEntry, HomeAssistant } from "./types";

/** What people in the room can do something with; films and projects have nothing to do with it. */
const OF_THE_HOME = ["energy", "environment"];
const CLIMATE_CLASSES = ["temperature", "humidity"];

const factsOf = (hass: HomeAssistant, entries: HassEntityRegistryEntry[]): Fact[] =>
  entries.map((entry, index) => factOf(hass, entry.entity_id, entry, undefined, index));

/** Known to be about nothing that belongs to a field. */
const isOfNoField = ({ platform }: Fact): boolean =>
  Object.hasOwn(KNOWN_FIELDS, platform) && KNOWN_FIELDS[platform] === "none";

/**
 * Whether a device only keeps other technology going, such as a router. One that an integration
 * only carries is not recognised as such, so it stays in the room.
 */
export function isOfTechnology(hass: HomeAssistant, entries: HassEntityRegistryEntry[]): boolean {
  const facts = factsOf(hass, entries);
  return (
    !facts.some((fact) => CARRIERS.has(fact.platform) || isOfNoField(fact)) &&
    technicalOf({ facts, isService: false }) !== undefined
  );
}

/**
 * The values of a service that somebody gave an area, unless they left it out. It may be a question
 * whether it belongs to a field; until that is answered, it stays where it is.
 */
export function readingsOfService(
  hass: HomeAssistant,
  entries: HassEntityRegistryEntry[],
  { sources = {}, fields = {} }: TopicsConfig = {},
): string[] {
  const facts = factsOf(hass, entries);
  const isLeftOut = entries.some(
    ({ device_id, platform = "" }) =>
      (device_id && Object.hasOwn(sources, device_id)) || Object.hasOwn(sources, platform),
  );
  if (isLeftOut || facts.some((fact) => fact.domain === "weather" || isOfNoField(fact))) return [];
  if (technicalOf({ facts, isService: true })) return [];
  const meant = facts.map((fact) => meaningIn({ isService: true, facts }, fact)?.field);
  const told = entries.filter((_, index) => {
    const field = meant[index];
    return field !== undefined && OF_THE_HOME.includes(field) && fields[field] !== "leave_out";
  });
  const hasOther = meant.some((field) => field !== undefined);
  const own = hasOther
    ? told
    : entries.filter(
        (_, index) =>
          !facts[index]!.category && CLIMATE_CLASSES.includes(facts[index]!.deviceClass),
      );
  const values = leadingValues(own.map((entry) => entityOf(hass, entry)));
  return values.length > 0 ? values : own.slice(0, 1).map(({ entity_id }) => entity_id);
}
