import { nameInRoom, nameOnDevice } from "./names";
import { domainOf } from "./state";
import type { HomeAssistant } from "./types";

/** From so many on, the buttons of a device are keys, which belong side by side. */
const MIN_KEYS = 3;

const isButton = (id: string): boolean => domainOf(id) === "button";

/**
 * The buttons of the same device, which are pressed like the keys of a remote control, in the order
 * of the integration. Empty where a device has only a few, or only settings such as a restart.
 */
export function keysOf(hass: HomeAssistant, entityId: string, hidden: string[] = []): string[] {
  const device = hass.entities[entityId]?.device_id;
  if (!device) return [];
  const keys = Object.values(hass.entities)
    .filter(
      ({ entity_id: id, device_id, entity_category, hidden: isHidden }) =>
        device_id === device &&
        isButton(id) &&
        !entity_category &&
        !isHidden &&
        !hidden.includes(id) &&
        hass.states[id] !== undefined,
    )
    .map(({ entity_id }) => entity_id);
  return keys.length < MIN_KEYS ? [] : keys;
}

/** The name on a key, without that of the device, which the popup says already. */
export function nameOfKey(hass: HomeAssistant, id: string): string {
  const device = hass.devices[hass.entities[id]?.device_id ?? ""];
  return nameInRoom(nameOnDevice(hass, id), device?.name_by_user || device?.name || undefined);
}

/** The key that was pressed last; of some never pressed, the first. */
export const lastPressed = (hass: HomeAssistant, keys: string[]): string | undefined =>
  keys.reduce<string | undefined>((last, id) => {
    const time = (key: string): number => Date.parse(hass.states[key]?.state ?? "") || 0;
    return last === undefined || time(id) > time(last) ? id : last;
  }, undefined);
