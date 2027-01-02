/**
 * Rooms for devices without one, as the past of the home tells them. Home Assistant learns of such a
 * room only when somebody accepts it; until then the dashboard alone assumes it.
 */
import { answerOf } from "./answer";
import type { FullHouseConfig } from "./config";
import type { Relation } from "./relations/types";
import { changeSettings } from "./settings-edit";
import type { HomeAssistant } from "./types";

/** Areas by the id of the device. */
export type AssumedAreas = Readonly<Record<string, string>>;

export interface AssumedRoom {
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
  return entry?.area_id ?? hass.devices[deviceId]?.area_id ?? assumed[deviceId];
}

/**
 * What is assumed for every device without a room, also where the user has said no. A device that
 * seems to be in two rooms has none.
 */
export function assumedRooms(
  hass: HomeAssistant,
  relations: readonly Relation[] = [],
): AssumedRoom[] {
  const placed = new Set<string>();
  for (const { device_id, area_id } of Object.values(hass.entities))
    if (device_id && area_id) placed.add(device_id);
  const rooms = new Map<string, AssumedRoom | undefined>();
  const assume = (entityId: string, besideId: string): void => {
    const deviceId = hass.entities[entityId]?.device_id;
    const device = deviceId ? hass.devices[deviceId] : undefined;
    const areaId = areaIdOf(hass, besideId);
    if (!deviceId || !device || device.area_id || placed.has(deviceId)) return;
    if (!areaId || !hass.areas[areaId]) return;
    const known = rooms.get(deviceId);
    if (!rooms.has(deviceId)) rooms.set(deviceId, { deviceId, areaId, entityId, besideId });
    else if (known?.areaId !== areaId) rooms.set(deviceId, undefined);
  };
  for (const { relation, a, b, shown } of relations) {
    if (relation !== "same_room" || !shown) continue;
    assume(a, b);
    assume(b, a);
  }
  return [...rooms.values()].filter((room) => room !== undefined);
}

/** The assumed areas that count: all but those the user has refused. */
export const areasAmong = (rooms: AssumedRoom[], config: FullHouseConfig): AssumedAreas =>
  Object.fromEntries(
    rooms
      .filter(({ deviceId }) => !isRefused(config, deviceId))
      .map(({ deviceId, areaId }) => [deviceId, areaId]),
  );

export const isRefused = ({ assumed_rooms }: FullHouseConfig, deviceId: string): boolean =>
  assumed_rooms?.[deviceId] === false;

/** Assumes no room for this device any more, whatever its past tells later. */
export const refuseRoom = (config: FullHouseConfig, deviceId: string): FullHouseConfig =>
  changeSettings(config, { assumed_rooms: { ...config.assumed_rooms, [deviceId]: false } });

/** Takes the refusal back. */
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
  if (!hass.callWS) throw new Error("no connection");
  const question = {
    type: "config/device_registry/update",
    device_id: deviceId,
    area_id: areaId,
  };
  await answerOf(hass.callWS<unknown>(question), () => new Error("no answer"));
}
