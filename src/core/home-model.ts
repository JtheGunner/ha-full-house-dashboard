import { areaIdOf, areasAmong, assumedRooms, type AssumedAreas } from "./assumed-rooms";
import { groupMembers } from "./groups";
import {
  entityIdOf,
  entityIdSet,
  type EntityItem,
  type FullHouseConfig,
  type TopicsConfig,
} from "./config";
import { BROWSERS } from "./discovery/integrations";
import { factOf } from "./discovery/inventory";
import { isDeviceOfPerson, isOfPersonDespiteClass } from "./discovery/value-kinds";
import { languageOf } from "./i18n";
import { activePairs, partsOfLight, sharedAreas, shownId, type LightPairs } from "./light-pairs";
import type { Relation } from "./relations/types";
import { roomGroups, type DeviceGroup } from "./room-groups";
import { reportedState } from "./state";
import { ROOM_COLORS } from "./tokens";
import type { HassArea, HassEntityRegistryEntry, HomeAssistant } from "./types";

/** What one room shows. Every list holds entity ids, the most useful first. */
export interface Room {
  id: string;
  name: string;
  icon: string;
  color: string;
  lights: string[];
  /** Light groups of the room with the lights they contain; those are not listed in `lights`. */
  lightMembers: Record<string, string[]>;
  /** The lamps that are one light with their switch, by the id of the switch; only that is listed. */
  lightPairs: LightPairs;
  climates: string[];
  covers: string[];
  media: string[];
  devices: string[];
  presence: string[];
  openings: string[];
  temperature?: string;
  humidity?: string;
}

export interface Home {
  rooms: Room[];
  batteries: string[];
  problems: string[];
  /** As in the rooms, and also those without an area. */
  lightPairs: LightPairs;
  /**
   * The rooms of what has none in Home Assistant: assumed for a device, or taken from the other part
   * of a pair. Missing where there is none.
   */
  assumedAreas?: AssumedAreas;
  weather?: string;
}

/** What belongs to the building and can stand open. */
export const OPENING_CLASSES = ["window", "door", "garage_door", "opening"];
export const DANGER_CLASSES = ["smoke", "gas", "moisture", "carbon_monoxide"];
const PRESENCE_CLASSES = ["occupancy", "presence", "motion"];
/** Kinds that appear in a room among its devices, besides switches. */
const DEVICE_DOMAINS = ["vacuum", "lawn_mower", "fan", "humidifier", "lock", "plant", "camera"];
/** A switch or contact on a device of these domains is a setting of that device. */
export const LEADING_DOMAINS = [
  "light",
  "climate",
  "cover",
  "media_player",
  "vacuum",
  "lawn_mower",
  "fan",
  "humidifier",
  "lock",
  "camera",
];
/** Raw readings that presence sensors offer next to their result. */
const RAW_PRESENCE = /module|target|_pin|moving|still|zone/;
const LOW_BATTERY = 20;

/** The kinds of devices that appear in rooms and therefore have a popup. */
export const POPUP_DOMAINS = [
  "light",
  "climate",
  "cover",
  "media_player",
  ...DEVICE_DOMAINS,
  "switch",
  "binary_sensor",
];

const domainOf = (entityId: string): string => entityId.split(".")[0] ?? "";

/** All areas in the order of the user, then by name. */
export function areasInOrder(hass: HomeAssistant, config: FullHouseConfig): HassArea[] {
  const order = config.room_order ?? [];
  const rank = (id: string): number => {
    const index = order.indexOf(id);
    return index < 0 ? order.length : index;
  };
  return Object.values(hass.areas).sort(
    (a, b) => rank(a.area_id) - rank(b.area_id) || a.name.localeCompare(b.name, languageOf(hass)),
  );
}

/** The place of an area in that order; what has none comes last. */
export function areaRank(
  hass: HomeAssistant,
  config: FullHouseConfig,
): (areaId: string | undefined) => number {
  const areas = areasInOrder(hass, config);
  const ranks = new Map(areas.map(({ area_id }, index) => [area_id, index]));
  return (areaId) => ranks.get(areaId ?? "") ?? areas.length;
}

export const areaName = (config: FullHouseConfig, { area_id, name }: HassArea): string =>
  config.rooms?.[area_id]?.name ?? name;

/**
 * Browsers and tablets offer their screen as a light, next to their media player; it is no lamp.
 * The registry also knows a media player that is hidden.
 */
export function screenLights(hass: HomeAssistant): ReadonlySet<string> {
  const entries = Object.values(hass.entities);
  const players = new Set(
    entries
      .filter((entry) => domainOf(entry.entity_id) === "media_player")
      .flatMap((entry) => entry.device_id ?? []),
  );
  return new Set(
    entries
      .filter(({ entity_id, device_id }) => domainOf(entity_id) === "light" && device_id)
      .filter(({ device_id }) => players.has(device_id!))
      .map(({ entity_id }) => entity_id),
  );
}

/** The entities of browsers that show the dashboard, unless the user wants one of the device. */
export function browsersOf(hass: HomeAssistant, topics?: TopicsConfig): ReadonlySet<string> {
  const entries = Object.values(hass.entities).filter(({ platform }) =>
    BROWSERS.has(platform ?? ""),
  );
  const show = entityIdSet(topics?.show);
  const deviceOf = (entry: HassEntityRegistryEntry): string => entry.device_id ?? entry.entity_id;
  const wanted = new Set(entries.filter(({ entity_id }) => show.has(entity_id)).map(deviceOf));
  return new Set(
    entries.filter((entry) => !wanted.has(deviceOf(entry))).map(({ entity_id }) => entity_id),
  );
}

/**
 * A lamp and its switch become one light. Then a light group stands for those of its lights that are
 * in the same list, and comes first; it has a pair when it has one part of it.
 */
function foldLights(
  hass: HomeAssistant,
  all: string[],
  lightPairs: LightPairs,
): { lights: string[]; members: Record<string, string[]> } {
  const ids = [...new Set(all.map((id) => shownId({ lightPairs }, id)))].sort();
  const members: Record<string, string[]> = {};
  for (const id of ids) {
    const list = groupMembers(hass, id);
    if (!list) continue;
    const inside = ids.filter(
      (other) =>
        other !== id &&
        partsOfLight({ lightPairs }, other).some((part) => part && list.includes(part)),
    );
    if (inside.length > 0) members[id] = inside;
  }
  const grouped = new Set(Object.values(members).flat());
  const lights = ids
    .filter((id) => !grouped.has(id))
    .sort((a, b) => Number(b in members) - Number(a in members));
  return { lights, members };
}

const sortedOf = (ids: string[], domain: string): string[] =>
  ids.filter((id) => domainOf(id) === domain).sort();

/** The single lights that a group stands for in such a list. */
export function looseMembers(
  hass: HomeAssistant,
  home: Pick<Home, "lightPairs">,
  ids: string[],
  group: string,
): string[] {
  const lights = sortedOf(ids, "light").filter((id) => hass.states[id]);
  return foldLights(hass, lights, home.lightPairs).members[group] ?? [];
}

/** Devices that no room shows, by kind as a room lists them; without those that are gone. */
export function looseKinds(
  hass: HomeAssistant,
  home: Pick<Home, "lightPairs">,
  ids: string[],
): DeviceGroup[] {
  const known = ids.filter((id) => hass.states[id]);
  return roomGroups({
    lights: foldLights(hass, sortedOf(known, "light"), home.lightPairs).lights,
    climates: sortedOf(known, "climate"),
    covers: sortedOf(known, "cover"),
    media: sortedOf(known, "media_player"),
    devices: known.filter((id) => DEVICE_DOMAINS.includes(domainOf(id))),
  });
}

class HomeBuilder {
  private readonly hiddenIds: Set<string>;
  private readonly screens: ReadonlySet<string>;
  private readonly byDevice = new Map<string, HassEntityRegistryEntry[]>();
  /** What is known of a device by now, because every sensor of it asks the same. */
  private readonly answers = new Map<string, boolean>();

  constructor(
    private readonly hass: HomeAssistant,
    private readonly config: FullHouseConfig,
    private readonly relations: readonly Relation[],
  ) {
    this.hiddenIds = new Set((config.hide ?? []).map(entityIdOf));
    this.screens = screenLights(hass);
    for (const entry of Object.values(hass.entities)) {
      if (!entry.device_id) continue;
      const list = this.byDevice.get(entry.device_id);
      if (list) list.push(entry);
      else this.byDevice.set(entry.device_id, [entry]);
    }
  }

  build(): Home {
    const browsers = browsersOf(this.hass, this.config.topics);
    const known = Object.values(this.hass.entities).filter(
      (entry) =>
        !entry.hidden &&
        !this.hiddenIds.has(entry.entity_id) &&
        !browsers.has(entry.entity_id) &&
        this.hass.states[entry.entity_id],
    );
    const main = known.filter((entry) => !entry.entity_category);
    const lights = new Set(
      main.map((entry) => entry.entity_id).filter((id) => domainOf(id) === "light"),
    );
    const isLamp = (id: string): boolean => lights.has(id) && !this.screens.has(id);
    const rooms = assumedRooms(this.hass, this.relations, this.config.hide);
    const lightPairs = activePairs(this.hass, this.config, isLamp);
    const ofDevices = areasAmong(rooms, this.config);
    const assumed = { ...ofDevices, ...sharedAreas(this.hass, lightPairs, ofDevices) };
    const leftOut = entityIdSet(this.config.topics?.leave_out);
    const byArea = new Map<string, string[]>();
    for (const entry of main) {
      const area = areaIdOf(this.hass, entry.entity_id, assumed);
      if (!area) continue;
      const list = byArea.get(area);
      if (list) list.push(entry.entity_id);
      else byArea.set(area, [entry.entity_id]);
    }
    return {
      rooms: this.rooms(byArea, lightPairs),
      lightPairs,
      ...(Object.keys(assumed).length > 0 && { assumedAreas: assumed }),
      batteries: this.batteries(known),
      problems: main
        .map((entry) => entry.entity_id)
        .filter((id) => domainOf(id) === "binary_sensor")
        .filter((id) => DANGER_CLASSES.includes(this.classOf(id)) && !leftOut.has(id)),
      weather: this.weather(main),
    };
  }

  private rooms(byArea: Map<string, string[]>, lightPairs: LightPairs): Room[] {
    return areasInOrder(this.hass, this.config)
      .filter((area) => !this.config.rooms?.[area.area_id]?.hide)
      .map((area) => this.room(area.area_id, byArea.get(area.area_id) ?? [], lightPairs))
      .filter((room) => room !== undefined)
      .map((room, index) => ({
        ...room,
        // In YAML the colour may also be a list.
        color: String(
          this.config.rooms?.[room.id]?.color ??
            ROOM_COLORS[index % ROOM_COLORS.length] ??
            ROOM_COLORS[0]!,
        ),
      }));
  }

  /** An area without anything that belongs to a real room, such as one for online services, is none. */
  private room(
    areaId: string,
    ids: string[],
    allPairs: LightPairs,
  ): Omit<Room, "color"> | undefined {
    const area = this.hass.areas[areaId]!;
    const of = (domain: string): string[] => sortedOf(ids, domain);
    const own = this.config.rooms?.[areaId];
    const lightPairs = Object.fromEntries(
      Object.entries(allPairs).filter(([switchId]) => ids.includes(switchId)),
    );
    const { lights, members } = foldLights(
      this.hass,
      of("light").filter((id) => !this.screens.has(id)),
      lightPairs,
    );
    const room = {
      id: areaId,
      name: areaName(this.config, area),
      icon: own?.icon ?? area.icon ?? "mdi:home-outline",
      lights,
      lightMembers: members,
      lightPairs,
      climates: of("climate"),
      covers: of("cover"),
      media: of("media_player"),
      devices: this.devices(ids),
      presence: this.presence(of("binary_sensor")),
      openings: of("binary_sensor").filter(
        (id) => OPENING_CLASSES.includes(this.classOf(id)) && !this.belongsToLeadingDevice(id),
      ),
      ...this.air(area.temperature_entity_id, area.humidity_entity_id, of("sensor"), of("climate")),
    };
    const isRoom = [room.lights, room.climates, room.covers, room.presence, room.openings].some(
      (list) => list.length > 0,
    );
    return isRoom ? room : undefined;
  }

  private devices(ids: string[]): string[] {
    const devices = ids.filter((id) => DEVICE_DOMAINS.includes(domainOf(id)));
    const cameras = new Set(
      devices.filter((id) => domainOf(id) === "camera" && this.belongsToOther(id, ["camera"])),
    );
    const switches = ids.filter(
      (id) =>
        domainOf(id) === "switch" &&
        !this.belongsToLeadingDevice(id) &&
        !this.siblings(id).some((other) => PRESENCE_CLASSES.includes(this.classOf(other))),
    );
    return [...devices.filter((id) => !cameras.has(id)), ...switches];
  }

  /** One sensor per device: its result, not the raw readings next to it. */
  private presence(ids: string[]): string[] {
    const best = new Map<string, string>();
    const score = (id: string): number =>
      (RAW_PRESENCE.test(id) ? 100 : 0) + PRESENCE_CLASSES.indexOf(this.classOf(id));
    for (const id of ids) {
      if (!PRESENCE_CLASSES.includes(this.classOf(id)) || this.belongsToLeadingDevice(id)) continue;
      const key = this.hass.entities[id]?.device_id ?? id;
      const current = best.get(key);
      if (current === undefined || score(id) < score(current)) best.set(key, id);
    }
    return [...best.values()];
  }

  private air(
    areaTemperature: string | null | undefined,
    areaHumidity: string | null | undefined,
    sensors: string[],
    climates: string[],
  ): Pick<Room, "temperature" | "humidity"> {
    const roomSensors = sensors.filter(
      (id) =>
        ["temperature", "humidity"].includes(this.classOf(id)) &&
        !this.hasOnDevice(id, "plant", (other) => this.isPlantReading(other)) &&
        // That of a body is no temperature of the room, and nobody else's business.
        !this.isOfBody(id),
    );
    const temperatures = roomSensors.filter((id) => this.classOf(id) === "temperature");
    const withHumidity = temperatures.find((id) =>
      this.hasOnDevice(id, "humidity", (other) => this.classOf(other) === "humidity"),
    );
    return {
      temperature:
        areaTemperature ??
        withHumidity ??
        climates.find(
          (id) => typeof this.hass.states[id]?.attributes.current_temperature === "number",
        ) ??
        temperatures[0],
      humidity: areaHumidity ?? roomSensors.find((id) => this.classOf(id) === "humidity"),
    };
  }

  private batteries(known: HassEntityRegistryEntry[]): string[] {
    const perDevice = new Map<string, string>();
    for (const entry of known) {
      const { entity_id: id, device_id: device } = entry;
      if (this.classOf(id) !== "battery") continue;
      // The energy of a body is no battery that anybody could charge, and nobody else's business.
      if (isOfPersonDespiteClass(factOf(this.hass, id, entry, undefined, 0))) continue;
      const key = device ?? id;
      if (!perDevice.has(key) || domainOf(id) === "sensor") perDevice.set(key, id);
    }
    return [...perDevice.values()];
  }

  private weather(main: HassEntityRegistryEntry[]): string | undefined {
    if (this.config.weather) return this.config.weather;
    return main.map((entry) => entry.entity_id).find((id) => domainOf(id) === "weather");
  }

  private classOf(id: string): string {
    const value = this.hass.states[id]?.attributes.device_class;
    return typeof value === "string" ? value : "";
  }

  private siblings(id: string): string[] {
    const device = this.hass.entities[id]?.device_id;
    if (!device) return [];
    return (this.byDevice.get(device) ?? [])
      .map((entry) => entry.entity_id)
      .filter((other) => other !== id);
  }

  /** Whether the device of a sensor has something, which is the same for each of its sensors. */
  private hasOnDevice(id: string, what: string, is: (other: string) => boolean): boolean {
    const device = this.hass.entities[id]?.device_id;
    if (!device) return false;
    return this.remembered(`${what} ${device}`, () =>
      (this.byDevice.get(device) ?? []).some((entry) => is(entry.entity_id)),
    );
  }

  private remembered(question: string, answer: () => boolean): boolean {
    const known = this.answers.get(question) ?? answer();
    this.answers.set(question, known);
    return known;
  }

  /** The settings and reports of a device, such as the child lock of a plug, do not lead it. */
  private belongsToOther(id: string, except: string[]): boolean {
    return this.siblings(id).some(
      (other) =>
        LEADING_DOMAINS.includes(domainOf(other)) &&
        !except.includes(domainOf(other)) &&
        !this.hass.entities[other]?.entity_category,
    );
  }

  private belongsToLeadingDevice(id: string): boolean {
    return this.belongsToOther(id, []);
  }

  /** Of a body, or on a device of a person. A radar that feels a pulse still measures the room. */
  private isOfBody(id: string): boolean {
    const words = this.hass.entities[id]?.translation_key?.split("_") ?? [];
    return ["body", "skin", "wrist"].some((word) => words.includes(word)) || this.isOfPerson(id);
  }

  /** By the same rule as the discovery, or because the user says so. */
  private isOfPerson(id: string): boolean {
    const device = this.hass.entities[id]?.device_id ?? id;
    return this.remembered(`person ${device}`, () => this.isDeviceOfPerson(device));
  }

  private isDeviceOfPerson(device: string): boolean {
    const { owners, sources = {} } = this.config.topics ?? {};
    const entry = this.hass.entities[device];
    const entries = this.byDevice.get(device) ?? (entry ? [entry] : []);
    // As everywhere, the choice about a device wins over the one about its integration.
    const choices = Object.hasOwn(sources, device)
      ? [sources[device]]
      : entries.map(({ platform, entity_category }) =>
          entity_category ? undefined : sources[platform ?? ""],
        );
    if (owners?.[device] || choices.some((choice) => choice === "activity" || choice === "health"))
      return true;
    return isDeviceOfPerson(
      entries
        .filter((entry) => this.hass.states[entry.entity_id])
        .map((entry, index) => factOf(this.hass, entry.entity_id, entry, undefined, index)),
    );
  }

  private isPlantReading(id: string): boolean {
    return domainOf(id) === "plant" || this.classOf(id) === "moisture";
  }
}

/** `relations` tell the rooms of devices that have none; without them, such devices are in no room. */
export function buildHome(
  hass: HomeAssistant,
  config: FullHouseConfig,
  relations: readonly Relation[] = [],
): Home {
  return new HomeBuilder(hass, config, relations).build();
}

/** Batteries that need attention, by level or by the device's own warning. */
export function lowBatteries(hass: HomeAssistant, home: Home): string[] {
  return home.batteries.filter((id) => isBatteryLow(hass, id));
}

/** Undefined while that is not known. */
export function isBatteryLow(hass: HomeAssistant, id: string): boolean | undefined {
  const state = reportedState(hass, id);
  if (state === undefined) return undefined;
  if (domainOf(id) === "binary_sensor") return state === "on";
  const level = Number(state);
  return Number.isFinite(level) ? level <= LOW_BATTERY : undefined;
}

/** The main entities of the same device, without its settings and diagnostics. */
export function deviceEntities(
  hass: HomeAssistant,
  entityId: string,
  hide: EntityItem[] = [],
): string[] {
  const device = hass.entities[entityId]?.device_id;
  if (!device) return [];
  const hiddenIds = hide.map(entityIdOf);
  return Object.values(hass.entities)
    .filter(
      (entry) =>
        entry.device_id === device &&
        entry.entity_id !== entityId &&
        !hiddenIds.includes(entry.entity_id) &&
        !entry.hidden &&
        !entry.entity_category &&
        hass.states[entry.entity_id] !== undefined,
    )
    .map((entry) => entry.entity_id);
}

/** The battery level of the device an entity belongs to, if it reports one in percent. */
export function batteryOf(hass: HomeAssistant, entityId: string): number | undefined {
  const device = hass.entities[entityId]?.device_id;
  const own = hass.states[entityId]?.attributes.battery_level;
  const sensor =
    device &&
    Object.values(hass.entities).find(
      (entry) =>
        entry.device_id === device &&
        domainOf(entry.entity_id) === "sensor" &&
        hass.states[entry.entity_id]?.attributes.device_class === "battery",
    );
  const raw = sensor ? hass.states[sensor.entity_id]?.state : own;
  const level = raw === undefined || raw === null || raw === "" ? NaN : Number(raw);
  return Number.isFinite(level) ? Math.round(level) : undefined;
}

export function roomOf(hass: HomeAssistant, home: Home, entityId: string): Room | undefined {
  const area = areaIdOf(hass, entityId, home.assumedAreas);
  return home.rooms.find((room) => room.id === area);
}
