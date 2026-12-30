import type { Discovery } from "../discovery/discovery";
import type { Source } from "../discovery/fields";
import type { HomeAssistant } from "../types";

/** Whether an entity is on a device that tells about somebody's health. */
export function isOfPrivateDevice(
  hass: HomeAssistant,
  { fields: { privateThings } }: Discovery,
  entityId: string,
): boolean {
  const id = hass.entities[entityId]?.device_id ?? entityId;
  return [...privateThings].some((thing) => thing.id === id);
}

/** Else it is a device, or an entity without one. */
export const isIntegration = ({ id, platform }: Source): boolean => id === platform;

/** Whether the name of a source is that of such a device. */
export const isPrivateSource = (
  { fields: { privateThings } }: Discovery,
  source: Source,
): boolean =>
  source.isPrivate ||
  (!isIntegration(source) && source.things.some((thing) => privateThings.has(thing)));
