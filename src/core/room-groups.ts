import type { Room } from "./home-model";
import type { LocaleKey } from "./i18n";

/** The devices of a room by kind, as its page and the popup of its tile list them. */
export function roomGroups(room: Room): { title: LocaleKey; entities: string[] }[] {
  const groups: { title: LocaleKey; entities: string[] }[] = [
    { title: "lights", entities: room.lights },
    { title: "climate", entities: room.climates },
    { title: "covers", entities: room.covers },
    { title: "media", entities: room.media },
    { title: "devices", entities: room.devices },
    { title: "sensors", entities: [...room.openings, ...room.presence] },
  ];
  return groups.filter(({ entities }) => entities.length > 0);
}
