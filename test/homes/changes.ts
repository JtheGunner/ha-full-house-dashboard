import type { HomeAssistant } from "../../src/core/types";
import { fixtureHass, type FixtureEntity } from "../fixture";

const mapValues = <T, R>(record: Record<string, T>, change: (value: T) => R): Record<string, R> =>
  Object.fromEntries(Object.entries(record).map(([key, value]) => [key, change(value)]));

/** Nothing can be reached. What a device is stays known, only its states are gone. */
export const offline = (hass: HomeAssistant): HomeAssistant => ({
  ...hass,
  states: mapValues(hass.states, (state) => ({ ...state, state: "unavailable" })),
});

/** The home with `entities` added at the end, as Home Assistant does it. */
export function withDevice(hass: HomeAssistant, entities: FixtureEntity[]): HomeAssistant {
  const added = fixtureHass({}, entities);
  return {
    ...hass,
    states: { ...hass.states, ...added.states },
    entities: { ...hass.entities, ...added.entities },
    devices: { ...hass.devices, ...added.devices },
  };
}

/** The home after its user has put a device, or an entity without a device, into an area. */
export function withArea(hass: HomeAssistant, thingId: string, area_id: string): HomeAssistant {
  const areas = { ...hass.areas, [area_id]: { area_id, name: "Chosen" } };
  const device = hass.devices[thingId];
  if (device)
    return { ...hass, areas, devices: { ...hass.devices, [thingId]: { ...device, area_id } } };
  const entry = { ...hass.entities[thingId], entity_id: thingId, area_id };
  return { ...hass, areas, entities: { ...hass.entities, [thingId]: entry } };
}

/** `value` with every text that is a key of `ids` replaced. */
export function mapIds<T>(value: T, ids: ReadonlyMap<string, string>): T {
  const map = (inner: unknown): unknown => {
    if (typeof inner === "string") return ids.get(inner) ?? inner;
    if (Array.isArray(inner)) return inner.map(map);
    if (inner instanceof Set) return new Set([...inner].map(map));
    if (inner instanceof Map)
      return new Map([...inner].map((pair) => pair.map(map) as [unknown, unknown]));
    return typeof inner === "object" && inner !== null ? mapValues({ ...inner }, map) : inner;
  };
  return map(value) as T;
}

/**
 * The home under other ids and names, one to one. The new ids sort the other way round, and `back`
 * leads to the old ones.
 */
export function renamed(hass: HomeAssistant): { hass: HomeAssistant; back: Map<string, string> } {
  const back = new Map<string, string>();
  // Entities, devices and areas apart from each other: an area may have the id of a device.
  const renaming = (prefixOf: (id: string) => string): ((id: string) => string) => {
    const known = new Map<string, string>();
    return (id) => {
      const next = known.get(id) ?? `${prefixOf(id)}${100_000 - known.size}`;
      known.set(id, next);
      back.set(next, id);
      return next;
    };
  };
  const entity = renaming((id) => `${id.split(".")[0]}.x`);
  const device = renaming(() => "device_");
  const area = renaming(() => "area_");
  const maybe = (rename: (id: string) => string, id?: string | null): string | null =>
    id ? rename(id) : null;
  const rekey = <T>(
    record: Record<string, T>,
    rename: (id: string) => string,
    change: (value: T, id: string) => T,
  ): Record<string, T> =>
    Object.fromEntries(
      Object.entries(record).map(([id, value]) => [rename(id), change(value, rename(id))]),
    );

  /** Helpers name their members, and people their trackers. */
  const withMembers = (attributes: Record<string, unknown>): Record<string, unknown> =>
    Object.fromEntries(
      Object.entries(attributes).map(([key, value]) => {
        if (key === "source") return [key, entity(String(value))];
        const isList = ["entity_id", "device_trackers"].includes(key) && Array.isArray(value);
        return [key, isList ? value.map(entity) : value];
      }),
    );

  return {
    back,
    hass: {
      ...hass,
      states: rekey(hass.states, entity, (state, id) => ({
        ...state,
        entity_id: id,
        attributes: { ...withMembers(state.attributes), friendly_name: `Name ${id}` },
      })),
      entities: rekey(hass.entities, entity, (entry, id) => ({
        ...entry,
        entity_id: id,
        name: `Name ${id}`,
        device_id: maybe(device, entry.device_id),
        area_id: maybe(area, entry.area_id),
      })),
      devices: rekey(hass.devices, device, (entry, id) => ({
        ...entry,
        id,
        name: `Name ${id}`,
        area_id: maybe(area, entry.area_id),
        ...(entry.via_device_id && { via_device_id: device(entry.via_device_id) }),
      })),
      areas: rekey(hass.areas, area, (_, id) => ({ area_id: id, name: `Name ${id}` })),
    },
  };
}
