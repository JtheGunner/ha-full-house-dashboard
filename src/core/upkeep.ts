import { purifierPartSensors } from "./air-purifier-preset";
import { entityIdSet, type FullHouseConfig } from "./config";
import { presetOf } from "./device-preset";
import { partsOf, type Discovery } from "./discovery/discovery";
import type { DevicePart } from "./preset";
import type { HomeAssistant } from "./types";
import { vacuumPartSensors } from "./vacuum-preset";

export interface Upkeep {
  parts: DevicePart[];
  /** Whether a part without a level gets a line as well. */
  keepsUnknownParts: boolean;
}

/**
 * Each part once. Some robots and purifiers tell the level of a part in percent and as a time; the
 * percentage says more. `keyOf` gives the key of the integration.
 */
export function distinctParts<T extends { sensor: string }>(
  parts: T[],
  keyOf: (sensor: string) => string | undefined,
): T[] {
  const keys = new Set(parts.map(({ sensor }) => keyOf(sensor)));
  return parts.filter(({ sensor }) => {
    const key = keyOf(sensor);
    if (key === undefined) return true;
    const same = vacuumPartSensors(key) ?? purifierPartSensors(key) ?? [key];
    return !same.slice(0, same.indexOf(key)).some((better) => keys.has(better));
  });
}

/**
 * The parts of a device that wear out, whichever of its entities is asked for: those its preset
 * knows, and those that the topics speak of. So a popup never lacks what a line has said.
 */
export function upkeepOf(
  hass: HomeAssistant,
  config: FullHouseConfig,
  discovery: Pick<Discovery, "rated">,
  entityId: string,
): Upkeep | undefined {
  const preset = presetOf(hass, entityId, config.hide);
  const thing = discovery.rated.find(({ thing }) =>
    thing.facts.some(({ id }) => id === entityId),
  )?.thing;
  const known = preset?.parts ?? [];
  const found = thing ? partsOf(discovery, thing) : [];
  const used = entityIdSet(config.topics?.used);
  const parts = [
    ...known.map((part) => ({ ...part, isUsed: used.has(part.sensor) })),
    ...found.filter(({ sensor }) => !known.some((part) => part.sensor === sensor)),
  ];
  if (parts.length === 0) return undefined;
  return {
    parts: distinctParts(parts, (sensor) => hass.entities[sensor]?.translation_key ?? undefined),
    keepsUnknownParts: preset?.keepsUnknownParts ?? true,
  };
}
