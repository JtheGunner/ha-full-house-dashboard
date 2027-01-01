import type { Room } from "./home-model";
import type { LocaleKey } from "./i18n";

export interface DeviceGroup {
  title: LocaleKey;
  entities: string[];
}

type Listed = Pick<Room, "lights" | "climates" | "covers" | "media" | "devices"> &
  Partial<Pick<Room, "openings" | "presence" | "readings">>;

/**
 * The devices of a room by kind, as its page and the popup of its tile list them; those without a
 * room are listed the same way. Kinds without any are left out.
 */
export function roomGroups(room: Listed): DeviceGroup[] {
  const groups: DeviceGroup[] = [
    { title: "lights", entities: room.lights },
    { title: "climate", entities: room.climates },
    { title: "covers", entities: room.covers },
    { title: "media", entities: room.media },
    { title: "devices", entities: room.devices },
    { title: "sensors", entities: [...(room.openings ?? []), ...(room.presence ?? [])] },
    { title: "readings", entities: room.readings ?? [] },
  ];
  return groups.filter(({ entities }) => entities.length > 0);
}
