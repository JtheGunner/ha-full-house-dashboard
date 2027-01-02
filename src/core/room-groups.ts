import type { Room } from "./home-model";
import type { LocaleKey } from "./i18n";
import { domainOf } from "./state";

export interface DeviceGroup {
  title: LocaleKey;
  entities: string[];
}

type Listed = Pick<Room, "lights" | "climates" | "covers" | "media" | "devices"> &
  Partial<Pick<Room, "openings" | "presence" | "readings">>;

/**
 * What leads to a device that only measures is a value; a button, a remote control or a choice is a
 * device, and a contact is a sensor.
 */
function titleOfReading(id: string): "devices" | "sensors" | "readings" {
  const domain = domainOf(id);
  if (domain === "sensor") return "readings";
  return domain === "binary_sensor" ? "sensors" : "devices";
}

/**
 * The devices of a room by kind, as its page and the popup of its tile list them; those without a
 * room are listed the same way. Kinds without any are left out.
 */
export function roomGroups(room: Listed): DeviceGroup[] {
  const told = (title: LocaleKey): string[] =>
    (room.readings ?? []).filter((id) => titleOfReading(id) === title);
  const groups: DeviceGroup[] = [
    { title: "lights", entities: room.lights },
    { title: "climate", entities: room.climates },
    { title: "covers", entities: room.covers },
    { title: "media", entities: room.media },
    { title: "devices", entities: [...room.devices, ...told("devices")] },
    {
      title: "sensors",
      entities: [...(room.openings ?? []), ...(room.presence ?? []), ...told("sensors")],
    },
    { title: "readings", entities: told("readings") },
  ];
  return groups.filter(({ entities }) => entities.length > 0);
}
