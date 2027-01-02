import { entityIdSet, type FullHouseConfig } from "../config";
import type { Discovery } from "../discovery/discovery";
import type { Source } from "../discovery/fields";
import { isUnnamed } from "../discovery/personal";
import type { HomeAssistant } from "../types";

/** Whether an entity is on a device that is not even named to the user. */
export const isOnUnnamed = (hass: HomeAssistant, discovery: Discovery, entityId: string): boolean =>
  isUnnamed(hass, discovery, hass.entities[entityId]?.device_id ?? entityId);

/** Else it is a device, or an entity without one. */
export const isIntegration = ({ id, platform }: Source): boolean => id === platform;

/** Whether the name of a source is that of a device that tells about a person. */
export const isPrivateSource = ({ privateOwners: { all } }: Discovery, source: Source): boolean =>
  source.isPrivate || (!isIntegration(source) && source.things.some(({ id }) => all.has(id)));

/** Hidden here or in Home Assistant, or of a person: nothing about such a thing is said, not even to its owner. */
export function isWithheld(
  {
    hass,
    config,
    discovery: { privateOwners },
  }: { hass: HomeAssistant; config: FullHouseConfig; discovery: Discovery },
  entityId: string,
): boolean {
  const entry = hass.entities[entityId];
  const device = entry?.device_id ?? entityId;
  return (
    entry?.hidden === true ||
    entityIdSet(config.hide).has(entityId) ||
    privateOwners.all.has(entityId) ||
    privateOwners.all.has(device)
  );
}
