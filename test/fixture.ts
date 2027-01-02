import type { HomeAssistant } from "../src/core/types";

export interface FixtureEntity {
  id: string;
  state?: string;
  area?: string;
  device?: string;
  deviceName?: string;
  /** When its state changed last. */
  changed?: string;
  /** When it was sent last, also without another state. */
  updated?: string;
  category?: "config" | "diagnostic";
  hidden?: boolean;
  /** The key and the name the integration gives the entity. */
  key?: string;
  name?: string;
  /** The integration it comes from. */
  platform?: string;
  /** Whether its device is a service, such as a calendar account. */
  service?: boolean;
  /** The device that its device is part of. */
  via?: string;
  /** Where its device is looked after, such as the page of a repository. */
  url?: string;
  /** Whether it is missing in the registry, as entities from YAML without an id of their own are. */
  unregistered?: boolean;
  attributes?: Record<string, unknown>;
}

export function fixtureHass(
  areas: Record<string, string>,
  entities: FixtureEntity[],
  language = "en",
): HomeAssistant {
  const hass: HomeAssistant = {
    states: {},
    entities: {},
    devices: {},
    areas: {},
    locale: { language },
    callService: async () => undefined,
  };
  for (const [id, name] of Object.entries(areas)) hass.areas[id] = { area_id: id, name };
  for (const entity of entities) {
    if (entity.device)
      hass.devices[entity.device] = {
        id: entity.device,
        name: entity.deviceName,
        area_id: entity.area,
        entry_type: entity.service ? "service" : null,
        ...(entity.via !== undefined && { via_device_id: entity.via }),
        ...(entity.url !== undefined && { configuration_url: entity.url }),
      };
    if (!entity.unregistered)
      hass.entities[entity.id] = {
        entity_id: entity.id,
        device_id: entity.device ?? null,
        area_id: entity.device ? null : (entity.area ?? null),
        entity_category: entity.category ?? null,
        hidden: entity.hidden,
        translation_key: entity.key,
        name: entity.name,
        platform: entity.platform,
      };
    hass.states[entity.id] = {
      entity_id: entity.id,
      state: entity.state ?? "off",
      attributes: entity.attributes ?? {},
      last_changed: entity.changed,
      last_updated: entity.updated,
    };
  }
  return hass;
}

/** An invented lamp that gets its power from a smart switch in the wall. */
export const PAIR = { switchId: "light.wall_switch", lampId: "light.arc_lamp" };
export const LIGHT_PAIRS = { [PAIR.switchId]: PAIR.lampId };

/** Both parts of it. With the switch off, nobody reaches the lamp. */
export function lampWithSwitch(
  area?: string,
  { on = false, lamp = {} }: { on?: boolean; lamp?: Partial<FixtureEntity> } = {},
): FixtureEntity[] {
  return [
    {
      id: PAIR.switchId,
      state: on ? "on" : "off",
      area,
      device: "wall_switch",
      attributes: { friendly_name: "Wall switch", supported_color_modes: ["onoff"] },
    },
    {
      id: PAIR.lampId,
      state: on ? "on" : "unavailable",
      area,
      device: "arc_lamp",
      ...lamp,
      attributes: {
        friendly_name: "Arc lamp",
        supported_color_modes: ["color_temp", "hs"],
        min_color_temp_kelvin: 2200,
        max_color_temp_kelvin: 6500,
        ...(on && { brightness: 128, color_mode: "color_temp", color_temp_kelvin: 3000 }),
        ...lamp.attributes,
      },
    },
  ];
}
