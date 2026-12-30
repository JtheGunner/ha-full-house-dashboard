import { entityIdSet, type FullHouseConfig } from "./config";
import { presetOf } from "./device-preset";
import type { AbilityName } from "./discovery/abilities";
import { partsOf, type Discovery } from "./discovery/discovery";
import type { Fact, Thing } from "./discovery/inventory";
import { partNamed } from "./discovery/words";
import { partLevels, sensorsOf, type DevicePart } from "./preset";
import type { HomeAssistant } from "./types";
import { mainPartKey } from "./vacuum-preset";

type Rated = Pick<Discovery, "rated">;

export interface Upkeep {
  parts: DevicePart[];
  /** Whether a part without a level gets a line as well. */
  keepsUnknownParts: boolean;
}

/**
 * Each part once, with all its sensors. Many devices tell the level of a part in percent and as a
 * time, or what is left and what is used. Such sensors have keys about the same part and differ in
 * unit or in left and used. Where two of them do not, these are several parts, and nothing says
 * which one another sensor belongs to.
 */
export function distinctParts(hass: HomeAssistant, parts: DevicePart[]): DevicePart[] {
  const groups = new Map<string, DevicePart[]>();
  for (const part of parts) {
    const entry = hass.entities[part.sensor];
    const key = entry?.translation_key;
    const name = key
      ? `${entry.device_id ?? ""} ${partNamed(mainPartKey(key))}`
      : `sensor ${part.sensor}`;
    groups.set(name, [...(groups.get(name) ?? []), part]);
  }
  const unitOf = ({ sensor }: DevicePart): unknown =>
    hass.states[sensor]?.attributes.unit_of_measurement;
  /** A percentage says most, and what is left says more than what is used. */
  const rankOf = (part: DevicePart): number =>
    (unitOf(part) === "%" ? 0 : 2) + (part.isUsed ? 1 : 0);
  return [...groups.values()].flatMap((group) => {
    const meanings = new Set(group.map((part) => `${unitOf(part)} ${part.isUsed ?? false}`));
    if (group.length === 1 || meanings.size < group.length) return group;
    const [best, ...also] = [...group].sort((a, b) => rankOf(a) - rankOf(b));
    return [{ ...best!, reset: group.find(({ reset }) => reset)?.reset, also }];
  });
}

const thingOf = ({ rated }: Rated, entityId: string): Thing | undefined =>
  rated.find(({ thing }) => thing.facts.some(({ id }) => id === entityId))?.thing;

/**
 * The parts of a device that wear out, whichever of its entities is asked for: those its preset
 * knows, and those that the topics speak of. So a popup never lacks what a line has said.
 */
export function upkeepOf(
  hass: HomeAssistant,
  config: FullHouseConfig,
  discovery: Rated,
  entityId: string,
): Upkeep | undefined {
  const preset = presetOf(hass, entityId, config.hide);
  const thing = thingOf(discovery, entityId);
  const known = preset?.parts ?? [];
  const found = thing ? partsOf(discovery, thing) : [];
  const used = entityIdSet(config.topics?.used);
  const parts = [
    ...known.map((part) => ({ ...part, isUsed: used.has(part.sensor) })),
    ...found.filter(({ sensor }) => !known.some((part) => part.sensor === sensor)),
  ];
  if (parts.length === 0) return undefined;
  return {
    parts: distinctParts(hass, parts),
    keepsUnknownParts: preset?.keepsUnknownParts ?? true,
  };
}

/**
 * Whether a line speaks of a part that is due and that the upkeep of this device lists, so without
 * those the user left out. The part can be one of its station, which has a line of its own.
 */
export function hasDuePart(
  hass: HomeAssistant,
  config: FullHouseConfig,
  discovery: Rated,
  entityId: string,
): boolean {
  const told = new Set(
    discovery.rated.flatMap(({ isShown, parts = [] }) =>
      isShown ? parts.map(({ sensor }) => sensor) : [],
    ),
  );
  const listed = upkeepOf(hass, config, discovery, entityId)?.parts ?? [];
  const parts = listed.flatMap(sensorsOf).filter(({ sensor }) => told.has(sensor));
  return partLevels(hass, { parts: distinctParts(hass, parts) }).some(({ isDue }) => isDue);
}

/** Abilities with an entity that a line opens instead of a part. */
const STANDING: AbilityName[] = ["program", "cleans", "care"];

const tellsState = ({ domain, deviceClass, category }: Fact): boolean =>
  domain === "sensor" && deviceClass === "enum" && category === undefined;

/** A device of which only its parts are known, so that one of them stands for it. */
export interface PartsOnly {
  /** The entity that tells the state of the device, if one does. */
  state?: string;
}

/** Undefined when the entity is no part, or when something else stands for its device. */
export function partsOnlyOf(discovery: Rated, entityId: string): PartsOnly | undefined {
  const thing = thingOf(discovery, entityId);
  if (!thing || !partsOf(discovery, thing).some(({ sensor }) => sensor === entityId))
    return undefined;
  const hasMain = discovery.rated.some(
    (item) => item.isShown && item.thing === thing && STANDING.includes(item.ability),
  );
  if (hasMain || thing.facts.some(({ domain }) => domain === "fan")) return undefined;
  const states = thing.facts.filter(tellsState);
  // Of several, nothing says which one is about the device.
  return { state: states.length === 1 ? states[0]!.id : undefined };
}
