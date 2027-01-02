/** The rooms that are assumed for devices without one: what to say about them and how to answer. */
import {
  acceptRoom,
  allowRoom,
  askedRooms,
  assumedRooms,
  isRefused,
  refuseRoom,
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
import type { Choice, LineState } from "./choices";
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

const namedArea = (hass: HomeAssistant, config: FullHouseConfig, id: string): NamedArea => ({
  id,
  name: roomName(hass, config, id) ?? id,
});

const otherAreas = (
  hass: HomeAssistant,
  config: FullHouseConfig,
  areaIds: readonly string[],
): NamedArea[] =>
  areasInOrder(hass, config)
    .filter(({ area_id }) => !areaIds.includes(area_id))
    .map(({ area_id }) => namedArea(hass, config, area_id));

/** The past leaves several rooms open, so the user is asked which of them it is. */
function askedLine({ hass, config }: RoomContext, room: AskedRoom): FoundLine {
  const { deviceId, entityId, areaIds } = room;
  const likely = areaIds.map((id) => namedArea(hass, config, id));
  const others = otherAreas(hass, config, areaIds);
  const isLeft = isRefused(config, deviceId);
  const question = t(hass, "found_room_asked");
  return {
    ...roomLine(hass, { deviceId, choice: { likely, others } }, entityId),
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
  const { id, name } = namedArea(hass, config, answer);
  const choice = { likely: [{ id, name }], others: otherAreas(hass, config, [id]) };
  return [line({ deviceId, choice }, "rooms", t(hass, "found_room_stored", { room: name }))];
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
  /** Whether Home Assistant still has to show what this page has changed there. */
  isMoving = false,
): LineState {
  const device = hass.devices[deviceId];
  const answer = config.assumed_rooms?.[deviceId];
  const shownId = device?.area_id ?? undefined;
  // Another area than the one that was chosen here is none of this page's business.
  const isOfOthers = shownId !== undefined && !isMoving;
  if (choice) {
    if (!device || (isOfOthers && shownId !== answer)) return { is: "settled" };
    if (answer === false) return { is: "left_out" };
    if (!answer) return { is: "shown" };
    return shownId === answer
      ? { is: "accepted", option: answer }
      : { is: "shown", option: answer };
  }
  if (isMoving && answer === false) return { is: "left_out" };
  if (areaId && shownId === areaId) return { is: "accepted" };
  if (!device || (areaId && isOfOthers)) return { is: "settled" };
  if (isRefused(config, deviceId)) return { is: "left_out" };
  return { is: "shown" };
}

/**
 * Both answers stay where they are. Each also takes the other one back, in the settings of the
 * dashboard and in Home Assistant.
 */
export function roomChoicesOf(subject: RoomSubject, state: LineState): Choice[] {
  const { deviceId, areaId, choice } = subject;
  if (choice) return choicesAmong(deviceId, choice, state);
  if (!areaId) return askAgainChoices(state, (config) => allowRoom(config, deviceId));
  const isStored = state.is === "accepted";
  const fromId = isStored ? areaId : undefined;
  return [
    {
      ...storeChoice(deviceId, areaId, fromId),
      isPressed: isStored,
      isDisabled: state.is === "settled",
    },
    noneChoice("wrong_room", deviceId, state, fromId),
  ];
}

const storeChoice = (deviceId: string, areaId: string, fromId: string | undefined): Choice => ({
  label: "store_room",
  move: { deviceId, areaId, fromId },
  change: (config) => acceptRoom(config, deviceId, areaId),
});

const noneChoice = (
  label: "wrong_room" | "no_room",
  deviceId: string,
  { is }: LineState,
  fromId: string | undefined,
): Choice => ({
  label,
  isPressed: is === "left_out",
  isDisabled: is === "settled",
  move: { deviceId, areaId: null, fromId },
  change: (config) => refuseRoom(config, deviceId),
});

/** A button for each likely room, one that opens all others, and one for no room at all. */
function choicesAmong(
  deviceId: string,
  { likely, others }: NonNullable<RoomSubject["choice"]>,
  state: LineState,
): Choice[] {
  const isDisabled = state.is === "settled";
  const storedId = state.is === "accepted" ? state.option : undefined;
  const store = ({ id, name }: NamedArea): Choice => ({
    ...storeChoice(deviceId, id, storedId),
    text: name,
    isPressed: storedId === id,
    isDisabled,
  });
  return [
    ...likely.map(store),
    ...(others.length > 0
      ? [
          {
            label: "other_room",
            isPressed: others.some(({ id }) => id === storedId),
            isDisabled,
            asks: others.map(store),
            asksFor: "rooms",
            change: (config) => config,
          } satisfies Choice,
        ]
      : []),
    noneChoice("no_room", deviceId, state, storedId),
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
