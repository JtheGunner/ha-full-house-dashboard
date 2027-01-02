import type { Room } from "./home-model";
import type { LocaleKey } from "./i18n";
import { domainOf } from "./state";

export interface DeviceGroup {
  title: LocaleKey;
  entities: string[];
}

type Listed = Pick<Room, "lights" | "climates" | "covers" | "media" | "devices"> &
  Partial<Pick<Room, "lightMembers" | "openings" | "presence" | "readings">>;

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
 * Each group of lights with its own lights behind it, then the groups within it. What several groups
 * have stands behind the first one only, and the order never depends on a state.
 */
function withMembers(lights: string[], members: Room["lightMembers"]): string[] {
  const listed = new Set<string>();
  const add = (id: string): void => {
    if (listed.has(id)) return;
    listed.add(id);
    const inside = members[id] ?? [];
    inside.filter((member) => !(member in members)).forEach(add);
    inside.filter((member) => member in members).forEach(add);
  };
  lights.forEach(add);
  return [...listed];
}

/** How many lights follow each group directly in such a list; a group within it is none itself. */
export function lightsAfterGroups(
  rooms: Pick<Room, "lightMembers">[],
  ids: string[],
): ReadonlyMap<string, number> {
  const members: Room["lightMembers"] = Object.assign(
    {},
    ...rooms.map((room) => room.lightMembers),
  );
  const counts = new Map<string, number>();
  ids.forEach((group, index) => {
    if (!(group in members)) return;
    const inside = new Set(withMembers([group], members));
    const others = ids.slice(index + 1);
    const end = others.findIndex((id) => !inside.has(id));
    const following = end < 0 ? others : others.slice(0, end);
    const count = following.filter((id) => !(id in members)).length;
    if (count > 0) counts.set(group, count);
  });
  return counts;
}

/**
 * The devices of a room by kind, as its page and the popup of its tile list them; those without a
 * room are listed the same way, only that a group stands for its lights there. Kinds without any are
 * left out.
 */
export function roomGroups(room: Listed): DeviceGroup[] {
  const told = (title: LocaleKey): string[] =>
    (room.readings ?? []).filter((id) => titleOfReading(id) === title);
  const groups: DeviceGroup[] = [
    { title: "lights", entities: withMembers(room.lights, room.lightMembers ?? {}) },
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
