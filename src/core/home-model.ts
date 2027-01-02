import { areaIdOf, areasAmong, assumedRooms, type AssumedAreas } from "./assumed-rooms";
import { groupMembers } from "./groups";
import {
  entityIdOf,
  entityIdSet,
  type EntityItem,
  type FullHouseConfig,
  type TopicsConfig,
} from "./config";
import { applianceOf, vehicleOf, makesSteam, type Appliance } from "./discovery/appliance";
import { BROWSERS } from "./discovery/integrations";
import { factOf } from "./discovery/inventory";
import { isDeviceOfPerson, isHiddenAlone, isOfPersonDespiteClass } from "./discovery/value-kinds";
import { languageOf } from "./i18n";
import { activePairs, partsOfLight, sharedAreas, shownId, type LightPairs } from "./light-pairs";
import type { Relation } from "./relations/types";
import { roomGroups, type DeviceGroup } from "./room-groups";
import {
  byWorth,
  entityOf,
  isMainSwitch,
  isTechnical,
  measuresAir,
  warmOf,
  type Entity,
} from "./everyday-values";
import {
  isCarried,
  isOnlySetting,
  mainValues,
  readingsBesideAir,
  readingsOfDevice,
} from "./room-readings";
import { isOfTechnology, readingsOfService } from "./service-readings";
import { domainOf, reportedState } from "./state";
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
  /**
   * What else the devices of `presence` tell in the same way, by the listed sensor. Nothing says
   * which of them is the result, so somebody is there as soon as one says so.
   */
  presenceParts?: Record<string, string[]>;
  openings: string[];
  /** The leading value of each device that none of these lists shows, such as a meter or a button. */
  readings: string[];
  temperature?: string;
  humidity?: string;
}

export interface Home {
  rooms: Room[];
  batteries: string[];
  problems: string[];
  /** As in the rooms, and also those without an area. */
  lightPairs: LightPairs;
  /** All values on the card of a device that `Room.readings` lists, by the leading one. */
  readings: Record<string, string[]>;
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
const DEVICE_DOMAINS = [
  "vacuum",
  "lawn_mower",
  "fan",
  "humidifier",
  "valve",
  "siren",
  "alarm_control_panel",
  "lock",
  "plant",
  "camera",
];
/** Kinds that heat. */
const HEATING_DOMAINS = ["climate", "water_heater"];
/** What has a player only to speak or to ring. */
export const WITH_A_SPEAKER = ["vacuum", "lawn_mower", "lock"];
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
  "water_heater",
  "valve",
  "lock",
  "camera",
];
/** Only chooses which of several that say the same in the same way gives its name to the device. */
const RAW_PRESENCE = /module|target|_pin|moving|still|zone/;
const LOW_BATTERY = 20;

/** The kinds of devices that appear in rooms and therefore have a popup. */
export const POPUP_DOMAINS = [
  "light",
  "climate",
  "cover",
  "media_player",
  "water_heater",
  ...DEVICE_DOMAINS,
  "switch",
  "binary_sensor",
];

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
    climates: HEATING_DOMAINS.flatMap((domain) => sortedOf(known, domain)),
    covers: sortedOf(known, "cover"),
    media: sortedOf(known, "media_player"),
    devices: known.filter((id) => DEVICE_DOMAINS.includes(domainOf(id))),
    // Only vehicles are led by a value there.
    readings: known.filter((id) => ["sensor", "binary_sensor"].includes(domainOf(id))),
  });
}

/** Kinds that a device can have beside what it is there for. */
const SIDE_DOMAINS = ["switch", "light", "binary_sensor"];
const isBeside = (shown: ReadonlySet<string>): boolean =>
  [...shown].every((domain) => SIDE_DOMAINS.includes(domain));
/** Kinds that say all about their device; only these need no card for its values. */
const SUFFICIENT = ["vacuum", "lawn_mower", "fan", "humidifier", "media_player", "camera", "plant"];
const saysAll = (shown: ReadonlySet<string> | undefined): boolean =>
  !!shown && SUFFICIENT.some((domain) => shown.has(domain));

class HomeBuilder {
  private readonly hiddenIds: Set<string>;
  private readonly screens: ReadonlySet<string>;
  private readonly byDevice = new Map<string, HassEntityRegistryEntry[]>();
  private readonly appliances = new Map<string, Appliance | undefined>();
  private readonly readingsByLead: Record<string, string[]> = {};
  /** What is known of a device by now, because every sensor of it asks the same. */
  private readonly answers = new Map<string, boolean>();
  private readonly warmOn = new Map<string, Entity[]>();
  private readonly bodyValuesOf = new Map<string, ReadonlySet<string>>();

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
    const rooms = assumedRooms(this.hass, this.relations, this.config.hide, (id) =>
      this.isOfPerson(id),
    );
    const lightPairs = activePairs(this.hass, this.config, isLamp);
    const ofDevices = areasAmong(rooms, this.config);
    const assumed = { ...ofDevices, ...sharedAreas(this.hass, lightPairs, ofDevices) };
    const leftOut = entityIdSet(this.config.topics?.leave_out);
    const shown = this.rooms(this.byArea(main, assumed), this.byArea(known, assumed), lightPairs);
    return {
      rooms: shown,
      lightPairs,
      readings: { ...this.looseVehicles(), ...this.readingsByLead },
      ...(Object.keys(assumed).length > 0 && { assumedAreas: assumed }),
      batteries: this.batteries(known),
      problems: main
        .map((entry) => entry.entity_id)
        .filter((id) => domainOf(id) === "binary_sensor")
        .filter((id) => DANGER_CLASSES.includes(this.classOf(id)) && !leftOut.has(id)),
      weather: this.weather(main),
    };
  }

  /** The values of vehicles by the leading one, also of those that no room shows. */
  private looseVehicles(): Record<string, string[]> {
    return Object.fromEntries(
      [...this.byDevice.values()].flatMap((entries) => {
        const values = vehicleOf(this.hass, this.withoutHidden(entries))?.values;
        return values ? [[values[0]!, values]] : [];
      }),
    );
  }

  private byArea(entries: HassEntityRegistryEntry[], assumed: AssumedAreas): Map<string, string[]> {
    const byArea = new Map<string, string[]>();
    for (const { entity_id: id } of entries) {
      const area = areaIdOf(this.hass, id, assumed);
      if (!area) continue;
      const list = byArea.get(area);
      if (list) list.push(id);
      else byArea.set(area, [id]);
    }
    return byArea;
  }

  /** `known` has the settings and diagnostics as well. */
  private rooms(
    main: Map<string, string[]>,
    known: Map<string, string[]>,
    lightPairs: LightPairs,
  ): Room[] {
    return areasInOrder(this.hass, this.config)
      .filter((area) => !this.config.rooms?.[area.area_id]?.hide)
      .map(({ area_id: id }) => this.room(id, main.get(id) ?? [], known.get(id) ?? [], lightPairs))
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
    all: string[],
    known: string[],
    allPairs: LightPairs,
  ): Omit<Room, "color"> | undefined {
    // The air conditioning, the doors and the lock of a vehicle are in the popup of its one card.
    const ids = all.filter((id) => this.applianceWith(id)?.kind !== "vehicle");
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
      climates: HEATING_DOMAINS.flatMap(of).filter((id) => !this.servesAppliance(id)),
      covers: of("cover"),
      media: of("media_player").filter((id) => !this.hasOther(id, WITH_A_SPEAKER)),
      devices: this.devices(ids),
      ...this.presence(of("binary_sensor")),
      openings: of("binary_sensor").filter(
        (id) =>
          OPENING_CLASSES.includes(this.classOf(id)) &&
          !this.belongsToLeadingDevice(id) &&
          // The door of a washing machine is no opening of the home.
          this.applianceWith(id)?.kind !== "machine",
      ),
      ...this.air(
        area.temperature_entity_id,
        area.humidity_entity_id,
        of("sensor"),
        of("climate").filter((id) => !this.servesAppliance(id)),
      ),
    };
    const head = [room.temperature, room.humidity].filter((id) => id !== undefined);
    const shown = [
      ...room.lights,
      ...Object.values(members).flat(),
      ...Object.values(lightPairs),
      ...room.climates,
      ...room.covers,
      ...room.media,
      ...room.devices,
      ...room.presence,
      ...room.openings,
    ];
    const readings = this.readings(known, shown, head);
    room.devices = this.withoutExtraSwitches(room.devices, readings);
    const isRoom = [room.lights, room.climates, room.covers, room.presence, room.openings].some(
      (list) => list.length > 0,
    );
    return isRoom ? { ...room, readings } : undefined;
  }

  /** One value for each device that is nowhere else in the room. */
  private readings(ids: string[], shown: string[], head: string[]): string[] {
    const deviceOf = (id: string): string => this.hass.entities[id]?.device_id ?? id;
    const kinds = new Map<string, Set<string>>();
    for (const id of shown) {
      const device = deviceOf(id);
      // A lamp that only shows that a charger is on says nothing about it.
      if (domainOf(id) === "light" && isTechnical(this.entity(id))) continue;
      kinds.set(device, (kinds.get(device) ?? new Set()).add(domainOf(id)));
    }
    const inHead = new Set(head.map(deviceOf));
    const things = new Map<string, HassEntityRegistryEntry[]>();
    for (const id of ids) {
      const device = deviceOf(id);
      const isShown = saysAll(kinds.get(device)) && !this.applianceWith(id);
      // What tells about a person has a page of its own, which only that person sees.
      if (isShown || this.isOfPerson(id) || this.isOfBodyAlone(id)) continue;
      const list = things.get(device);
      const entry = this.hass.entities[id]!;
      if (list) list.push(entry);
      else things.set(device, [entry]);
    }
    return [...things].flatMap(([device, entries]) => {
      const isService = this.hass.devices[device]?.entry_type === "service";
      if (isService && (kinds.has(device) || inHead.has(device))) return [];
      const told = this.applianceWith(entries[0]!.entity_id)?.values;
      const open = told?.filter((id) => !this.isOfBodyAlone(id));
      const appliance = open && open.length > 0 ? open : undefined;
      // A vehicle is an appliance; a phone in a room says where its owner is and what they do.
      if (!appliance && isCarried(this.hass, this.byDevice.get(device) ?? entries)) return [];
      const values = isService
        ? readingsOfService(this.hass, entries, this.config.topics)
        : (appliance ?? this.valuesBeside(entries, kinds.get(device), inHead.has(device)));
      const [lead] = values;
      if (lead === undefined) return [];
      if (!isService && !appliance && isOfTechnology(this.hass, entries)) return [];
      this.readingsByLead[lead] = values;
      return [lead];
    });
  }

  private valuesBeside(
    entries: HassEntityRegistryEntry[],
    shown: ReadonlySet<string> | undefined,
    isInHead: boolean,
  ): string[] {
    if (shown)
      return mainValues(this.hass, entries, {
        isOnlyCharge: !isBeside(shown),
        hasDetector: shown.has("binary_sensor"),
      });
    return isInHead ? readingsBesideAir(this.hass, entries) : readingsOfDevice(this.hass, entries);
  }

  /** What only sets up a device whose values stand on a card is in the popup of that card. */
  private withoutExtraSwitches(devices: string[], readings: string[]): string[] {
    const deviceOf = (id: string): string | null | undefined => this.hass.entities[id]?.device_id;
    const told = new Set(readings.map(deviceOf));
    return devices.filter(
      (id) => domainOf(id) !== "switch" || !told.has(deviceOf(id)) || isMainSwitch(this.entity(id)),
    );
  }

  private withoutHidden(entries: HassEntityRegistryEntry[]): HassEntityRegistryEntry[] {
    return entries.filter(({ entity_id: id }) => !this.hiddenIds.has(id));
  }

  /** The appliance that an entity is a part of, whose state or temperature stands for it. */
  private applianceWith(id: string): Appliance | undefined {
    const device = this.hass.entities[id]?.device_id;
    if (!device) return undefined;
    if (!this.appliances.has(device)) {
      const entries = this.withoutHidden(this.byDevice.get(device) ?? []);
      this.appliances.set(device, applianceOf(this.hass, entries));
    }
    return this.appliances.get(device);
  }

  /** Whether it sets how cold a fridge or how hot the steam of a coffee machine is, not the room. */
  private servesAppliance(id: string): boolean {
    const key = this.hass.entities[id]?.translation_key ?? "";
    return this.applianceWith(id)?.kind === "cooler" || makesSteam(key);
  }

  private devices(ids: string[]): string[] {
    const devices = ids.filter((id) => DEVICE_DOMAINS.includes(domainOf(id)));
    // The picture of a tablet or the map of a robot; one with a lamp is a camera all the same.
    const cameras = new Set(
      devices.filter(
        (id) => domainOf(id) === "camera" && this.belongsToOther(id, ["camera", "light"]),
      ),
    );
    const switches = ids.filter(
      (id) =>
        domainOf(id) === "switch" &&
        !this.belongsToLeadingDevice(id) &&
        !this.applianceWith(id) &&
        !isOnlySetting(
          this.hass,
          this.byDevice.get(this.hass.entities[id]?.device_id ?? "") ?? [],
        ) &&
        !this.siblings(id).some((other) => PRESENCE_CLASSES.includes(this.classOf(other))),
    );
    return [...devices.filter((id) => !cameras.has(id)), ...this.withoutSettings(switches)];
  }

  /** Beside a switch that does something, those for its lamp or for the picture only set it up. */
  private withoutSettings(switches: string[]): string[] {
    const isSetting = (id: string): boolean => isTechnical(this.entity(id));
    const leading = new Set(
      switches.filter((id) => !isSetting(id)).map((id) => this.hass.entities[id]?.device_id),
    );
    return switches.filter(
      (id) => !isSetting(id) || !leading.has(this.hass.entities[id]?.device_id),
    );
  }

  /**
   * One sensor per device, with those of the same class beside it. A raw reading or a zone is never
   * on without the result, so all of them together say the same as the result, whichever that is.
   */
  private presence(ids: string[]): Pick<Room, "presence" | "presenceParts"> {
    const byDevice = new Map<string, string[]>();
    for (const id of ids) {
      if (!PRESENCE_CLASSES.includes(this.classOf(id)) || this.belongsToLeadingDevice(id)) continue;
      const key = this.hass.entities[id]?.device_id ?? id;
      byDevice.set(key, [...(byDevice.get(key) ?? []), id]);
    }
    const rank = (id: string): number => PRESENCE_CLASSES.indexOf(this.classOf(id));
    const isRaw = (id: string): number => Number(RAW_PRESENCE.test(id));
    const presenceParts: Record<string, string[]> = {};
    const presence = [...byDevice.values()].map((all) => {
      const best = Math.min(...all.map(rank));
      const [lead, ...parts] = all
        .filter((id) => rank(id) === best)
        .sort((a, b) => isRaw(a) - isRaw(b));
      if (parts.length > 0) presenceParts[lead!] = parts;
      return lead!;
    });
    return { presence, presenceParts };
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
        !this.isOfService(id) &&
        !this.hasOnDevice(id, "plant", (other) => this.isPlantReading(other)) &&
        // That of a body is no temperature of the room, and nobody else's business.
        !this.isOfBody(id),
    );
    const temperatures = roomSensors
      .filter((id) => this.classOf(id) === "temperature" && this.isOfAir(id))
      .sort((a, b) => byWorth(this.entity(a), this.entity(b)));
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
      humidity:
        areaHumidity ??
        roomSensors.find((id) => this.classOf(id) === "humidity" && this.isOfAir(id)),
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
    return this.hasOther(
      id,
      LEADING_DOMAINS.filter((domain) => !except.includes(domain)),
    );
  }

  private hasOther(id: string, domains: string[]): boolean {
    return this.siblings(id).some(
      (other) => domains.includes(domainOf(other)) && !this.hass.entities[other]?.entity_category,
    );
  }

  private belongsToLeadingDevice(id: string): boolean {
    return this.belongsToOther(id, []);
  }

  private isOfService(id: string): boolean {
    const device = this.hass.entities[id]?.device_id;
    return !!device && this.hass.devices[device]?.entry_type === "service";
  }

  private entity(id: string): Entity {
    return entityOf(this.hass, this.hass.entities[id]!);
  }

  private isOfAir(id: string): boolean {
    const device = this.hass.entities[id]?.device_id ?? id;
    const warm =
      this.warmOn.get(device) ??
      warmOf(
        (this.byDevice.get(device) ?? [])
          .filter((entry) => this.hass.states[entry.entity_id])
          .map((entry) => entityOf(this.hass, entry)),
      );
    this.warmOn.set(device, warm);
    return measuresAir(this.entity(id), warm);
  }

  /** Of a body, or on a device of a person. A radar that feels a pulse still measures the room. */
  private isOfBody(id: string): boolean {
    const words = this.hass.entities[id]?.translation_key?.split("_") ?? [];
    return (
      ["body", "skin", "wrist"].some((word) => words.includes(word)) ||
      this.isOfBodyAlone(id) ||
      this.isOfPerson(id)
    );
  }

  /** A single value about a body on any other device, such as the pulse that a radar feels. */
  private isOfBodyAlone(id: string): boolean {
    const device = this.hass.entities[id]?.device_id;
    if (!device) return this.bodyValues([this.hass.entities[id]!]).has(id);
    const known = this.bodyValuesOf.get(device) ?? this.bodyValues(this.byDevice.get(device) ?? []);
    this.bodyValuesOf.set(device, known);
    return known.has(id);
  }

  private bodyValues(entries: HassEntityRegistryEntry[]): ReadonlySet<string> {
    const facts = entries
      // While a device is added or its integration loads, the registry knows more than there is.
      .filter(({ entity_id: id }) => this.hass.states[id])
      .map((entry, index) => factOf(this.hass, entry.entity_id, entry, undefined, index));
    return new Set(facts.filter((fact) => isHiddenAlone(fact, facts)).map(({ id }) => id));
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

/** The entities of the same device, without its settings and diagnostics unless all are wanted. */
export function deviceEntities(
  hass: HomeAssistant,
  entityId: string,
  hide: EntityItem[] = [],
  isWithAll = false,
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
        (isWithAll || !entry.entity_category) &&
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

/** Everything of a room that says whether somebody is there, device by device. */
export const presenceSensors = ({
  presence,
  presenceParts = {},
}: Pick<Room, "presence" | "presenceParts">): string[][] =>
  presence.map((id) => [id, ...(presenceParts[id] ?? [])]);

export function roomOf(hass: HomeAssistant, home: Home, entityId: string): Room | undefined {
  const area = areaIdOf(hass, entityId, home.assumedAreas);
  return home.rooms.find((room) => room.id === area);
}
