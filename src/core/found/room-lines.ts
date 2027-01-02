/** The rooms that are assumed for devices without one: what to say about them and how to answer. */
import {
  allowRoom,
  assumedRooms,
  isRefused,
  refuseRoom,
  storeRoom,
  type AssumedRoom,
} from "../assumed-rooms";
import type { FullHouseConfig } from "../config";
import { isHiddenValue } from "../discovery/personal";
import { t } from "../i18n";
import { nameOfDevice } from "../names";
import { relationsOf } from "../relations/store";
import { roomName } from "../topics/security";
import type { HomeAssistant } from "../types";
import type { Choice, LineState } from "./choices";
import type { Context, FoundLine } from "./lines";

export function roomLines({
  hass,
  config,
  discovery,
}: Pick<Context, "hass" | "config" | "discovery">): FoundLine[] {
  const rooms = assumedRooms(hass, relationsOf(hass)).filter(
    // What was found earlier can name a device that has an owner by now.
    ({ entityId, besideId }) =>
      ![entityId, besideId].some((id) => isHiddenValue(hass, discovery, id)),
  );
  return rooms.map((room): FoundLine => {
    const isLeft = isRefused(config, room.deviceId);
    const place = roomName(hass, config, room.areaId) ?? "";
    const text = t(hass, "found_room_reason", {
      room: place,
      device: nameOfDevice(hass, room.besideId),
    });
    return {
      key: `room ${room.deviceId}`,
      group: isLeft ? "left_out" : "rooms",
      name: nameOfDevice(hass, room.entityId),
      text: isLeft ? t(hass, "found_room_refused") : text,
      icon: "mdi:map-marker-question-outline",
      // Never together: each is a question of its own.
      kind: `room ${room.deviceId}`,
      things: "found_field_sources",
      shared: text,
      subject: { type: "room", room, ids: [], leads: [], leave: [] },
      isPrivate: true,
    };
  });
}

export function roomStateOf(
  hass: HomeAssistant,
  config: FullHouseConfig,
  { deviceId, areaId }: AssumedRoom,
): LineState {
  const device = hass.devices[deviceId];
  if (device?.area_id === areaId) return { is: "accepted" };
  if (!device || device.area_id) return { is: "settled" };
  return { is: isRefused(config, deviceId) ? "left_out" : "shown" };
}

/**
 * Both answers stay where they are. Each also takes the other one back, in the settings of the
 * dashboard and in Home Assistant.
 */
export function roomChoicesOf({ deviceId, areaId }: AssumedRoom, { is }: LineState): Choice[] {
  const isDisabled = is === "settled";
  const isStored = is === "accepted";
  return [
    {
      label: "store_room",
      isPressed: isStored,
      isDisabled,
      apply: (hass) => storeRoom(hass, deviceId, areaId),
      change: (config) => allowRoom(config, deviceId),
    },
    {
      label: "wrong_room",
      isPressed: is === "left_out",
      isDisabled,
      ...(isStored && { apply: (hass: HomeAssistant) => storeRoom(hass, deviceId, null) }),
      change: (config) => refuseRoom(config, deviceId),
    },
  ];
}

/** What to say after an answer. */
export function roomText(
  hass: HomeAssistant,
  config: FullHouseConfig,
  { areaId }: AssumedRoom,
  { is }: LineState,
): string {
  if (is === "settled") return t(hass, "found_settled");
  if (is === "left_out") return t(hass, "found_room_refused");
  const room = roomName(hass, config, areaId) ?? "";
  return t(hass, is === "accepted" ? "found_room_stored" : "found_room_assumed", { room });
}
