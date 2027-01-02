/** The rooms that are assumed for devices without one: what to say about them and how to answer. */
import {
  acceptRoom,
  allowRoom,
  askedRooms,
  assumedRooms,
  isRefused,
  refuseRoom,
  storeRoom,
  type AskedRoom,
  type AssumedRoom,
} from "../assumed-rooms";
import type { FullHouseConfig } from "../config";
import { areasInOrder } from "../home-model";
import { t } from "../i18n";
import { nameOfDevice } from "../names";
import { relationsOf } from "../relations/store";
import { roomName } from "../topics/security";
import type { HomeAssistant } from "../types";
import { askAgainChoices } from "./ask-again";
import type { Choice, LineState, Leaving } from "./choices";
import type { Context, FoundGroup, FoundLine } from "./lines";
import { isWithheld } from "./private";

/** A device and its room; of a refusal whose relation is gone, only the device is known. */
export interface RoomSubject {
  deviceId: string;
  areaId?: string;
  /** As in `AssumedRoom`. */
  besideId?: string;
  isQuestion?: true;
  /** Instead of one room: the most likely ones, and all others. */
  choice?: { likely: NamedArea[]; others: NamedArea[] };
}

interface NamedArea {
  id: string;
  name: string;
}

type RoomContext = Pick<Context, "hass" | "config" | "discovery">;

export function roomLines(context: RoomContext): FoundLine[] {
  const { hass, config } = context;
  const relations = relationsOf(hass) ?? [];
  // What was found earlier can name a device that is hidden or has an owner by now.
  const isSilent = (id: string): boolean => isWithheld(context, id);
  const rooms = assumedRooms(hass, relations, config.hide, isSilent);
  const asked = askedRooms(hass, relations, rooms, isSilent);
  const open = new Set([...rooms, ...asked].map(({ deviceId }) => deviceId));
  return [
    ...rooms.map((room) => assumedLine(context, room)),
    ...asked.map((room) => askedLine(context, room)),
    ...Object.entries(config.assumed_rooms ?? {})
      .filter(([deviceId]) => !open.has(deviceId))
      .flatMap(([deviceId, answer]) => rememberedLine(context, deviceId, answer)),
  ];
}

const reasonText = (
  hass: HomeAssistant,
  config: FullHouseConfig,
  { areaId, besideId, isQuestion }: AssumedRoom,
): string =>
  t(hass, isQuestion ? "found_room_maybe" : "found_room_reason", {
    room: roomName(hass, config, areaId) ?? "",
    device: nameOfDevice(hass, besideId),
  });

function assumedLine({ hass, config }: RoomContext, room: AssumedRoom): FoundLine {
  const isLeft = isRefused(config, room.deviceId);
  const reason = reasonText(hass, config, room);
  return {
    ...roomLine(hass, room, room.entityId),
    group: isLeft ? "left_out" : "rooms",
    text: isLeft ? t(hass, "found_room_refused") : reason,
    shared: reason,
  };
}

/** The past leaves several rooms open, so the user is asked which of them it is. */
function askedLine({ hass, config }: RoomContext, room: AskedRoom): FoundLine {
  const { deviceId, entityId, areaIds } = room;
  const named = (id: string): NamedArea => ({ id, name: roomName(hass, config, id) ?? id });
  const others = areasInOrder(hass, config).flatMap(({ area_id }) =>
    areaIds.includes(area_id) ? [] : [named(area_id)],
  );
  const isLeft = isRefused(config, deviceId);
  const question = t(hass, "found_room_asked");
  return {
    ...roomLine(hass, { deviceId, choice: { likely: areaIds.map(named), others } }, entityId),
    group: isLeft ? "left_out" : "rooms",
    text: isLeft ? t(hass, "found_room_refused") : question,
    shared: question,
  };
}

/** What the settings say of a device for which nothing is assumed now. */
function rememberedLine(
  context: RoomContext,
  deviceId: string,
  answer: string | false,
): FoundLine[] {
  const { hass, config } = context;
  const device = hass.devices[deviceId];
  const entityId = Object.values(hass.entities).find(
    (entry) =>
      entry.device_id === deviceId &&
      hass.states[entry.entity_id] &&
      !isWithheld(context, entry.entity_id),
  )?.entity_id;
  if (!device || !entityId) return [];
  const line = (room: RoomSubject, group: FoundGroup, text: string): FoundLine => ({
    ...roomLine(hass, room, entityId),
    group,
    text,
    shared: text,
  });
  if (answer === false) return [line({ deviceId }, "left_out", t(hass, "found_room_refused"))];
  if (device.area_id !== answer) return [];
  const room = roomName(hass, config, answer) ?? "";
  return [line({ deviceId, areaId: answer }, "rooms", t(hass, "found_room_stored", { room }))];
}

/** What all lines about a room have. */
function roomLine(
  hass: HomeAssistant,
  room: RoomSubject,
  entityId: string,
): Omit<FoundLine, "group" | "text" | "shared"> {
  return {
    key: `room ${room.deviceId}`,
    name: nameOfDevice(hass, entityId),
    icon: "mdi:map-marker-question-outline",
    // Never together: each is a question of its own.
    kind: `room ${room.deviceId}`,
    things: "found_field_sources",
    subject: { type: "room", room, ids: [], leads: [], leave: [] },
    isPrivate: true,
  };
}

export function roomStateOf(
  hass: HomeAssistant,
  config: FullHouseConfig,
  { deviceId, areaId, choice }: RoomSubject,
  /** The area that the last answer on this page takes the device out of. */
  leaving?: string,
): LineState {
  const device = hass.devices[deviceId];
  const answer = config.assumed_rooms?.[deviceId];
  if (choice) {
    // Another area than the one that was chosen here is none of this page's business.
    const isAnswered = device?.area_id === answer;
    const isLeaving = leaving !== undefined && device?.area_id === leaving;
    if (!device || (device.area_id && !isAnswered && !isLeaving)) return { is: "settled" };
    if (answer === false) return { is: "left_out" };
    if (!answer) return { is: "shown" };
    return isAnswered
      ? { is: "accepted", option: answer }
      : { is: "shown", option: answer, isWritten: true };
  }
  if (areaId && device?.area_id === areaId) return { is: "accepted" };
  if (!device || (areaId && device.area_id)) return { is: "settled" };
  if (isRefused(config, deviceId)) return { is: "left_out" };
  const isWritten = areaId !== undefined && answer === areaId;
  return { is: "shown", ...(isWritten && { isWritten }) };
}

/**
 * Both answers stay where they are. Each also takes the other one back, in the settings of the
 * dashboard and in Home Assistant.
 */
export function roomChoicesOf(subject: RoomSubject, state: LineState): Choice[] {
  const { deviceId, areaId, choice } = subject;
  if (choice) return choicesAmong(deviceId, choice, state);
  if (!areaId) return askAgainChoices(state, (config) => allowRoom(config, deviceId));
  const { is, isWritten } = state;
  const isDisabled = is === "settled";
  const isStored = is === "accepted";
  return [
    {
      label: "store_room",
      isPressed: isStored,
      isDisabled,
      apply: (hass) => storeRoom(hass, deviceId, areaId),
      undo: (config) =>
        is === "left_out" ? refuseRoom(config, deviceId) : allowRoom(config, deviceId),
      change: (config) => acceptRoom(config, deviceId, areaId),
    },
    {
      label: "wrong_room",
      isPressed: is === "left_out",
      isDisabled,
      ...((isStored || isWritten) && {
        apply: (hass: HomeAssistant) => storeRoom(hass, deviceId, null),
      }),
      change: (config) => refuseRoom(config, deviceId),
    },
  ];
}

/** A button for each likely room, one that opens all others, and one for no room at all. */
function choicesAmong(
  deviceId: string,
  { likely, others }: NonNullable<RoomSubject["choice"]>,
  { is, option, isWritten }: LineState,
): Choice[] {
  const isDisabled = is === "settled";
  const isStored = is === "accepted";
  // What applied before, in case Home Assistant refuses the new answer.
  const before = (config: FullHouseConfig): FullHouseConfig => {
    if (is === "left_out") return refuseRoom(config, deviceId);
    return option ? acceptRoom(config, deviceId, option) : allowRoom(config, deviceId);
  };
  const first: Leaving | undefined =
    option === undefined
      ? undefined
      : {
          areaId: option,
          apply: (hass) => storeRoom(hass, deviceId, null),
          ...(isStored && {
            undo: (hass: HomeAssistant) => storeRoom(hass, deviceId, option),
          }),
        };
  const store = ({ id, name }: NamedArea): Choice => ({
    label: "store_room",
    text: name,
    isPressed: isStored && option === id,
    isDisabled,
    ...(first && option !== id && { first }),
    apply: (hass) => storeRoom(hass, deviceId, id),
    undo: before,
    change: (config) => acceptRoom(config, deviceId, id),
  });
  return [
    ...likely.map(store),
    ...(others.length > 0
      ? [
          {
            label: "other_room",
            isPressed: isStored && others.some(({ id }) => id === option),
            isDisabled,
            asks: others.map(store),
            asksFor: "rooms",
            change: (config) => config,
          } satisfies Choice,
        ]
      : []),
    {
      label: "no_room",
      isPressed: is === "left_out",
      isDisabled,
      ...((isStored || isWritten) && {
        apply: (hass: HomeAssistant) => storeRoom(hass, deviceId, null),
      }),
      change: (config) => refuseRoom(config, deviceId),
    },
  ];
}

/** What to say after an answer. */
export function roomText(
  hass: HomeAssistant,
  config: FullHouseConfig,
  subject: RoomSubject,
  { is, option }: LineState,
  isFile = false,
): string {
  if (is === "settled") return t(hass, "found_settled");
  if (is === "left_out") return t(hass, "found_room_refused");
  const { besideId, isQuestion, choice } = subject;
  const areaId = subject.areaId ?? option;
  if (!areaId) return t(hass, choice ? "found_room_asked" : "found_asks_again");
  const room = roomName(hass, config, areaId) ?? "";
  // Nothing is assumed of a room in question, also while Home Assistant does not show it yet.
  if (is !== "accepted" && isQuestion && besideId)
    return t(hass, "found_room_maybe", { room, device: nameOfDevice(hass, besideId) });
  // Without what it goes with, the line is from the settings alone and knows of no assumption.
  if (is !== "accepted")
    return t(hass, besideId ? "found_room_assumed" : "found_room_pending", { room });
  return t(hass, isFile ? "found_room_stored_file" : "found_room_stored", { room });
}
