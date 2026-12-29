import type { HassEntityState, HomeAssistant } from "./types";

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function friendlyName(state: HassEntityState | undefined, entityId: string): string {
  const name = state?.attributes.friendly_name;
  return typeof name === "string" && name.trim() !== "" ? name.trim() : entityId;
}

/** The name without its room: "Ceiling light Kitchen" in the room "Kitchen" becomes "Ceiling light". */
export function nameInRoom(name: string, roomName: string | undefined): string {
  if (!roomName) return name;
  const room = new RegExp(`(^|[\\s_-])${escapeRegExp(roomName)}(?=$|[\\s_-])`, "giu");
  const short = name
    .replace(room, "$1")
    .replace(/\s{2,}/g, " ")
    .replace(/^[\s_-]+|[\s_-]+$/g, "");
  return short === "" ? name : short.charAt(0).toUpperCase() + short.slice(1);
}

/** The name of the device an entity stands for; that of a sensor also says what it measures. */
export function nameOfDevice(hass: HomeAssistant, entityId: string): string {
  const id = hass.entities[entityId]?.device_id;
  const device = id ? hass.devices[id] : undefined;
  return device?.name_by_user || device?.name || friendlyName(hass.states[entityId], entityId);
}

/** The name of an entity beside others of its device, whose name would only repeat itself. */
export function nameOnDevice(hass: HomeAssistant, entityId: string): string {
  return hass.entities[entityId]?.name || friendlyName(hass.states[entityId], entityId);
}
