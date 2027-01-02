/**
 * Rooms for devices without one, as the past of the home tells them. Home Assistant learns of such a
 * room only when somebody accepts it; until then the dashboard alone assumes it.
 */
import { answerOf, isRefusal, messageOf, Refusal } from "./answer";
import { entityIdSet, type EntityItem, type FullHouseConfig } from "./config";
import { t } from "./i18n";
import { kindOfClass } from "./relations/senses";
import type { Relation } from "./relations/types";
import { changeSettings } from "./settings-edit";
import { domainOf } from "./state";
import type { HassDevice, HomeAssistant } from "./types";

/** Areas by the id of the device, or of a single entity that is one light with another. */
export type AssumedAreas = Readonly<Record<string, string>>;

export interface AssumedRoom {
  /**
   * Only asked about, because it is not sure enough, or because the device has several parts,
   * which can be in several rooms, or goes with such a part that has no area of
   * its own.
   */
  isQuestion?: true;
  deviceId: string;
  areaId: string;
  /** The entity of the device that told it, and the one in that room that it goes with. */
  entityId: string;
  besideId: string;
}

/** The area of an entity: its own, else that of its device, else the one that is assumed. */
export function areaIdOf(
  hass: HomeAssistant,
  entityId: string,
  assumed: AssumedAreas = {},
): string | undefined {
  const entry = hass.entities[entityId];
  const deviceId = entry?.device_id ?? "";
  return (
    entry?.area_id ?? hass.devices[deviceId]?.area_id ?? assumed[entityId] ?? assumed[deviceId]
  );
}

/**
 * What is assumed for every device without a room, also where the user has said no. A device that
 * seems to be in two rooms has none. What is hidden or `isPrivate` tells nothing and is told nothing,
 * also when it became so after the calculation.
 */
export function assumedRooms(
  hass: HomeAssistant,
  relations: readonly Relation[] = [],
  hide: EntityItem[] = [],
  isPrivate: (entityId: string) => boolean = () => false,
): AssumedRoom[] {
  const hidden = entityIdSet(hide);
  const isSilent = (id: string): boolean =>
    hidden.has(id) || hass.entities[id]?.hidden === true || isPrivate(id);
  const together = relations.filter(
    ({ relation, a, b, shown }) =>
      relation === "same_room" && shown && !isSilent(a) && !isSilent(b),
  );
  if (together.length === 0) return [];
  const placed = new Set<string>();
  for (const { device_id, area_id } of Object.values(hass.entities))
    if (device_id && area_id) placed.add(device_id);
  const several = devicesWithSeveral(hass);
  /** Whether the area is only that of a device whose parts can be elsewhere. */
  const isVague = (entityId: string): boolean => {
    const { area_id, device_id } = hass.entities[entityId] ?? {};
    return !area_id && device_id !== undefined && device_id !== null && several.has(device_id);
  };
  const rooms = new Map<string, AssumedRoom | undefined>();
  const assume = (entityId: string, besideId: string, isSure = false): void => {
    const deviceId = hass.entities[entityId]?.device_id;
    const device = deviceId ? hass.devices[deviceId] : undefined;
    const areaId = areaIdOf(hass, besideId);
    if (!deviceId || !device || device.area_id || placed.has(deviceId)) return;
    if (!areaId || !hass.areas[areaId]) return;
    const known = rooms.get(deviceId);
    const isQuestion = !isSure || several.has(deviceId) || isVague(besideId);
    if (rooms.has(deviceId) && known?.areaId !== areaId) rooms.set(deviceId, undefined);
    else if (!known || (known.isQuestion && !isQuestion))
      rooms.set(deviceId, {
        ...{ deviceId, areaId, entityId, besideId },
        ...(isQuestion && { isQuestion }),
      });
  };
  for (const { a, b, isSure } of together) {
    assume(a, b, isSure);
    assume(b, a, isSure);
  }
  return [...rooms.values()].filter((room) => room !== undefined);
}

/** A device without a room, and the areas among which its past cannot tell. */
export interface AskedRoom {
  deviceId: string;
  entityId: string;
  /** The most likely first. */
  areaIds: string[];
}

/**
 * The devices whose room only the user can tell, except those of `assumed`. What `isWithheld` names
 * tells nothing and is not asked about.
 */
export function askedRooms(
  hass: HomeAssistant,
  relations: readonly Relation[],
  assumed: readonly AssumedRoom[],
  isWithheld: (entityId: string) => boolean,
): AskedRoom[] {
  const known = new Set(assumed.map(({ deviceId }) => deviceId));
  const asked: AskedRoom[] = [];
  for (const { relation, a: entityId, shown, candidates } of relations) {
    if (relation !== "same_room" || shown || !candidates || isWithheld(entityId)) continue;
    const deviceId = hass.entities[entityId]?.device_id;
    if (!deviceId || known.has(deviceId) || !isWithoutArea(hass, deviceId)) continue;
    const areas = candidates
      .filter((id) => !isWithheld(id))
      .flatMap((id) => areaIdOf(hass, id) ?? [])
      .filter((areaId) => hass.areas[areaId]);
    const areaIds = [...new Set(areas)];
    // With a single one left, nothing tells it apart from the others.
    if (areaIds.length < 2) continue;
    known.add(deviceId);
    asked.push({ deviceId, entityId, areaIds });
  }
  return asked;
}

/** Neither the device nor any of its entities has one. */
const isWithoutArea = (hass: HomeAssistant, deviceId: string): boolean =>
  hass.devices[deviceId] !== undefined &&
  !hass.devices[deviceId].area_id &&
  !Object.values(hass.entities).some(
    ({ device_id, area_id }) => device_id === deviceId && Boolean(area_id),
  );

/**
 * Everything that the past can place counts, each kind apart: a sensor often tells motion, presence
 * and brightness of one place.
 */
function partOf(hass: HomeAssistant, entityId: string): string | undefined {
  const kind = kindOfClass(domainOf(entityId), hass.states[entityId]?.attributes.device_class);
  return kind === "light" || kind === "switch" ? "switched" : kind;
}

/**
 * Devices whose parts can be in several rooms, such as a relay with two channels or an alarm panel
 * with its detectors. What is a setting does not count.
 */
function devicesWithSeveral(hass: HomeAssistant): Set<string> {
  const seen = new Set<string>();
  const several = new Set<string>();
  for (const { entity_id, device_id, entity_category, hidden } of Object.values(hass.entities)) {
    const part = partOf(hass, entity_id);
    if (!device_id || entity_category || hidden || !part) continue;
    const key = `${part} ${device_id}`;
    if (seen.has(key)) several.add(device_id);
    seen.add(key);
  }
  return several;
}

/** The assumed areas that count: neither those the user has refused nor those in question. */
export const areasAmong = (rooms: AssumedRoom[], config: FullHouseConfig): AssumedAreas =>
  Object.fromEntries(
    rooms
      .filter(({ deviceId, isQuestion }) => !isQuestion && !isRefused(config, deviceId))
      .map(({ deviceId, areaId }) => [deviceId, areaId]),
  );

export const isRefused = ({ assumed_rooms }: FullHouseConfig, deviceId: string): boolean =>
  assumed_rooms?.[deviceId] === false;

const remember = (
  config: FullHouseConfig,
  deviceId: string,
  answer: string | false,
): FullHouseConfig =>
  changeSettings(config, { assumed_rooms: { ...config.assumed_rooms, [deviceId]: answer } });

/** Keeps that this page has written the room into Home Assistant, so that it can be taken back. */
export const acceptRoom = (
  config: FullHouseConfig,
  deviceId: string,
  areaId: string,
): FullHouseConfig => remember(config, deviceId, areaId);

/** Assumes no room for this device any more, whatever its past tells later. */
export const refuseRoom = (config: FullHouseConfig, deviceId: string): FullHouseConfig =>
  remember(config, deviceId, false);

/** Says about the room again what was said before. */
export const answerAgain = (
  config: FullHouseConfig,
  deviceId: string,
  answer: string | false | undefined,
): FullHouseConfig =>
  answer === undefined ? allowRoom(config, deviceId) : remember(config, deviceId, answer);

/** Forgets what was said about the room, so that it may be assumed again. */
export function allowRoom(config: FullHouseConfig, deviceId: string): FullHouseConfig {
  const assumed_rooms = { ...config.assumed_rooms };
  delete assumed_rooms[deviceId];
  return changeSettings(config, { assumed_rooms });
}

/**
 * Writes the room of a device into Home Assistant, or with `null` takes it out again. Only
 * administrators may; Home Assistant refuses it for others.
 */
export async function storeRoom(
  hass: HomeAssistant,
  deviceId: string,
  areaId: string | null,
): Promise<void> {
  await askRegistry(hass, {
    type: "config/device_registry/update",
    device_id: deviceId,
    area_id: areaId,
  });
}

/** The area that a device has in Home Assistant at this moment, which the page may not know yet. */
export async function storedRoom(hass: HomeAssistant, deviceId: string): Promise<string | null> {
  const devices = await askRegistry(hass, { type: "config/device_registry/list" });
  if (!Array.isArray(devices)) throw new Error(t(hass, "no_answer"));
  const device = (devices as HassDevice[]).find(({ id }) => id === deviceId);
  return device?.area_id ?? null;
}

async function askRegistry(
  hass: HomeAssistant,
  question: Record<string, unknown> & { type: string },
): Promise<unknown> {
  if (!hass.callWS) throw new Error(t(hass, "no_connection"));
  try {
    return await answerOf(hass.callWS<unknown>(question), () => new Error(t(hass, "no_answer")));
  } catch (error) {
    if (isRefusal(error)) throw new Refusal(messageOf(error), { cause: error });
    if (error instanceof Error) throw error;
    throw new Error(t(hass, "no_connection"), { cause: error });
  }
}
