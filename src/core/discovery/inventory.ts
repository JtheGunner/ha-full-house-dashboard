import type { AssumedAreas } from "../assumed-rooms";
import { entityIdSet, type EntityItem } from "../config";
import { domainOf } from "../state";
import type { HassEntityRegistryEntry, HomeAssistant } from "../types";

/** What is known about an entity without its state, its name or its id. */
export interface Fact {
  id: string;
  domain: string;
  deviceClass: string;
  unit: string;
  /** How its values run over time: `total_increasing` for a counter that only grows. */
  stateClass: string;
  options: string[];
  features: number;
  /** The integration's own key for what the entity is, the same in every language. */
  key: string;
  platform: string;
  category?: "config" | "diagnostic";
  /** Its own area, else that of its device. */
  areaId?: string;
  /** The place in the registry of Home Assistant, where new entities come last. */
  position: number;
}

/** A device with its entities, or an entity that has no device. */
export interface Thing {
  id: string;
  facts: Fact[];
  /** The area of the device, else that of its first entity with one. */
  areaId?: string;
  isService: boolean;
  /** Whether it is a device in Home Assistant, also a service, and not an entity without one. */
  isDevice: boolean;
  /** The id of the device it is part of, such as that of the server of a virtual machine. */
  via?: string;
}

export interface Inventory {
  things: Thing[];
  /** The things that have something hidden, with it. Only for decisions about safety and privacy. */
  withHidden: Thing[];
  /** The areas with a device one could touch, unlike one for online services. */
  realAreas: ReadonlySet<string>;
}

export function takeInventory(
  hass: HomeAssistant,
  hide: EntityItem[] = [],
  assumed: AssumedAreas = {},
): Inventory {
  const hiddenIds = entityIdSet(hide);
  const things = new Map<string, Thing>();
  const complete = new Map<string, Thing>();
  const partlyHidden = new Set<string>();
  const realAreas = new Set<string>();
  let position = 0;

  const add = (id: string, entry?: HassEntityRegistryEntry): void => {
    if (!hass.states[id]) return;
    const device = entry?.device_id ? hass.devices[entry.device_id] : undefined;
    const deviceArea = device?.area_id ?? assumed[device?.id ?? ""];
    const fact = factOf(hass, id, entry, device?.area_id ?? assumed[id] ?? deviceArea, position++);
    const thingId = entry?.device_id ?? id;
    const isService = device?.entry_type === "service";
    const isDevice = Boolean(entry?.device_id);
    const addTo = (all: Map<string, Thing>): void => {
      const known = all.get(thingId);
      const areaId = deviceArea;
      const via = device?.via_device_id ?? undefined;
      const thing = known ?? { id: thingId, facts: [], areaId, isService, isDevice, via };
      if (!known) all.set(thingId, thing);
      thing.facts.push(fact);
      thing.areaId ??= fact.areaId;
    };
    addTo(complete);
    if (entry?.hidden || hiddenIds.has(id)) {
      partlyHidden.add(thingId);
      return;
    }
    addTo(things);
    if (device && !isService && fact.areaId) realAreas.add(fact.areaId);
  };

  for (const entry of Object.values(hass.entities)) add(entry.entity_id, entry);
  // Entities from YAML without an id of their own are missing in the registry.
  for (const id of Object.keys(hass.states)) if (!hass.entities[id]) add(id);
  return {
    things: [...things.values()],
    withHidden: [...partlyHidden].map((id) => complete.get(id)!),
    realAreas,
  };
}

/**
 * Every thing with all that it has, also what is hidden, and those of which everything is. Whatever
 * keeps something from others is decided on them: hiding may never show more.
 */
export function wholeThings({ things, withHidden }: Inventory): Thing[] {
  if (withHidden.length === 0) return things;
  const partly = new Set(withHidden.map(({ id }) => id));
  return [...things.filter(({ id }) => !partly.has(id)), ...withHidden];
}

export function factOf(
  hass: HomeAssistant,
  id: string,
  entry: HassEntityRegistryEntry | undefined,
  deviceArea: string | undefined,
  position: number,
): Fact {
  const { device_class, unit_of_measurement, state_class, supported_features, event_types } =
    hass.states[id]!.attributes;
  const options = hass.states[id]!.attributes.options ?? event_types;
  return {
    id,
    domain: domainOf(id),
    deviceClass: textOf(device_class),
    unit: textOf(unit_of_measurement),
    stateClass: textOf(state_class),
    options: Array.isArray(options) ? options.filter((option) => typeof option === "string") : [],
    features: typeof supported_features === "number" ? supported_features : 0,
    key: entry?.translation_key ?? "",
    platform: entry?.platform ?? "",
    category: entry?.entity_category ?? undefined,
    areaId: entry?.area_id ?? deviceArea ?? undefined,
    position,
  };
}

const textOf = (value: unknown): string => (typeof value === "string" ? value : "");
