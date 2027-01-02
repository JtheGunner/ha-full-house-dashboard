import type { HomeAssistant } from "./types";

/**
 * What a group contains, or nothing when it is no group. Groups of Home Assistant say so in
 * `entity_id`; those that an integration takes over from elsewhere, such as Zigbee2MQTT, in
 * `group_entities`.
 */
export function groupMembers(hass: HomeAssistant, id: string): string[] | undefined {
  const { entity_id: own, group_entities: takenOver } = hass.states[id]?.attributes ?? {};
  const list = [own, takenOver].find(Array.isArray) as unknown[] | undefined;
  return list?.filter((member): member is string => typeof member === "string" && member !== id);
}
