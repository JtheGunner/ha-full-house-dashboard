import { entityIdOf, type EntityItem } from "./config";
import type { LocaleKey } from "./i18n";
import { domainOf, isUnavailable } from "./state";
import type { HassEntityRegistryEntry, HomeAssistant } from "./types";

/**
 * What matters among the many entities of a robot vacuum. They are recognised by the key their
 * integration gives them, which depends neither on names nor on the language. The keys come from
 * Roborock, Ecovacs, Xiaomi and Roomba in Home Assistant and from the community's Dreame
 * integration; whatever uses the same keys is recognised as well.
 */
export interface VacuumPreset {
  settings: string[];
  actions: { entity: string; label: LocaleKey; icon: string }[];
  alerts: string[];
  readings: string[];
  parts: { sensor: string; reset?: string }[];
}

const SETTINGS = [
  "cleangenius",
  "cleaning_mode",
  "work_mode",
  "mop_mode",
  "mop_pad_humidity",
  "mop_intensity",
  "water_flow",
  "water_volume",
  "water_amount",
  "cleaning_route",
];

const ACTIONS: { keys: string[]; label: LocaleKey; icon: string }[] = [
  {
    keys: ["start_auto_empty", "empty_dustbin", "station_action_empty_dustbin"],
    label: "empty_dustbin",
    icon: "mdi:delete-empty-outline",
  },
  { keys: ["self_clean", "station_action_wash_mop"], label: "wash_mop", icon: "mdi:water-sync" },
  {
    keys: ["manual_drying", "station_action_dry_mop"],
    label: "dry_mop",
    icon: "mdi:weather-windy",
  },
  {
    keys: ["base_station_cleaning", "station_action_clean_base"],
    label: "clean_station",
    icon: "mdi:shimmer",
  },
];

/** Warnings that are on or off. */
const WARNINGS = [
  "water_shortage",
  "is_water_shortage",
  "no_water",
  "clean_box_empty",
  "dirty_box_full",
  "clean_fluid_empty",
  "bin_full",
];
/** Sensors that tell why the vacuum itself is in the state `error`. */
const ERRORS = ["error", "vacuum_error"];
/** Warnings that say what is wrong, unless they are in one of the states below. */
const FAULTS = [
  ...ERRORS,
  "dock_error",
  "low_water_warning",
  "dirty_water_tank_status",
  "dust_bag_status",
  "detergent_status",
];
/** Ecovacs reports numbers; both 0 and 100 mean that there is no error. */
const FAULTLESS = [
  "",
  "0",
  "100",
  "none",
  "ok",
  "no_error",
  "no_warning",
  "installed",
  "disabled",
  "not_available",
  "unknown",
  "unavailable",
];

/** Each line is one reading; integrations call it differently. */
const READINGS = [
  ["current_room"],
  ["cleaning_progress", "clean_percent"],
  ["cleaned_area", "cleaning_area", "stats_area", "clean_area"],
  ["cleaning_time", "stats_time", "clean_time"],
  ["last_clean_end", "cleaning_history", "last_mission"],
];

/**
 * Parts that wear out or need cleaning, by what is left of them. Percentages come first, they say
 * more than hours. Sensors for the time a part has been used, such as Roborock's `filter_life`, are
 * left out: they do not tell when it is due.
 */
const PARTS: { sensors: string[]; resets: string[] }[] = [
  {
    sensors: ["main_brush_left", "main_brush_time_left"],
    resets: ["reset_main_brush", "reset_main_brush_consumable", "reset_vacuum_main_brush"],
  },
  {
    sensors: ["side_brush_left", "side_brush_time_left"],
    resets: ["reset_side_brush", "reset_side_brush_consumable", "reset_vacuum_side_brush"],
  },
  {
    sensors: ["filter_left", "filter_time_left"],
    resets: ["reset_filter", "reset_air_filter_consumable", "reset_vacuum_filter"],
  },
  {
    sensors: ["sensor_dirty_left", "sensor_time_left"],
    resets: ["reset_sensor", "reset_sensor_consumable", "reset_vacuum_sensor_dirty"],
  },
  { sensors: ["mop_pad_left", "mop_life_time_left"], resets: ["reset_mop_pad"] },
  { sensors: ["strainer_time_left"], resets: ["reset_dock_strainer_consumable"] },
  { sensors: ["cleaning_brush_time_left"], resets: ["reset_dock_cleaning_brush_consumable"] },
  { sensors: ["wheel_dirty_left"], resets: ["reset_wheel"] },
  { sensors: ["washboard_cleaning_left"], resets: ["reset_washboard_cleaning"] },
  ...["fluffing_roller", "roller_mop_filter", "water_outlet_filter", "dirty_water_channel"].map(
    (part) => ({
      sensors: [`${part}_dirty_left`],
      resets: [`reset_${part}`],
    }),
  ),
  ...[
    "tank_filter",
    "silver_ion",
    "detergent",
    "squeegee",
    "scale_inhibitor",
    "deodorizer",
    "onboard_dirty_water_tank",
  ].map((part) => ({ sensors: [`${part}_left`], resets: [`reset_${part}`] })),
];
/** Ecovacs names every part and its button alike. */
const LIFESPAN = "lifespan_";

/** The device of an entity, and its station where the integration makes that a device of its own. */
function devicesOf(hass: HomeAssistant, entityId: string): Set<string> {
  const own = hass.entities[entityId]?.device_id;
  if (!own) return new Set();
  const stations = (hass.devices[own]?.identifiers ?? []).map(
    ([domain, id]) => `${domain}:${id}_dock`,
  );
  const linked = Object.values(hass.devices).filter((device) =>
    device.identifiers?.some(([domain, id]) => stations.includes(`${domain}:${id}`)),
  );
  return new Set([own, ...linked.map((device) => device.id)]);
}

/** What the preset recognises on a vacuum, or nothing when it knows none of its entities. */
export function vacuumPreset(
  hass: HomeAssistant,
  entityId: string,
  hide: EntityItem[] = [],
): VacuumPreset | undefined {
  if (domainOf(entityId) !== "vacuum") return undefined;
  const devices = devicesOf(hass, entityId);
  const hiddenIds = new Set(hide.map(entityIdOf));
  const byKey = new Map<string, string>();
  for (const entry of Object.values(hass.entities)) {
    if (!isRecognisable(hass, entry, devices) || isOfOneRoom(entry, entityId)) continue;
    const key = `${domainOf(entry.entity_id)}.${entry.translation_key}`;
    const known = byKey.get(key);
    // Where a user has renamed the settings of rooms, the shortest id is that of the whole vacuum.
    if (known === undefined || entry.entity_id.length < known.length)
      byKey.set(key, entry.entity_id);
  }
  const isShown = (id: string): boolean => !hiddenIds.has(id) && !hass.entities[id]?.hidden;
  const existing = (domain: string, keys: string[]): string[] =>
    keys.map((key) => byKey.get(`${domain}.${key}`)).filter((id) => id !== undefined);
  const all = (domain: string, keys: string[]): string[] => existing(domain, keys).filter(isShown);
  /** The best of several; when the user has hidden it, no other takes its place. */
  const best = (domain: string, keys: string[]): string[] =>
    existing(domain, keys).slice(0, 1).filter(isShown);

  const lifespans = [...byKey.keys()]
    .filter((key) => key.startsWith(`sensor.${LIFESPAN}`))
    .map((key) => key.slice("sensor.".length))
    .map((key) => ({ sensors: [key], resets: [`reset_${key}`] }));
  const preset: VacuumPreset = {
    settings: all("select", SETTINGS),
    actions: ACTIONS.flatMap(({ keys, label, icon }) =>
      best("button", keys).map((entity) => ({ entity, label, icon })),
    ),
    alerts: [...all("binary_sensor", WARNINGS), ...all("sensor", FAULTS)],
    readings: READINGS.flatMap((keys) => best("sensor", keys)),
    parts: [...PARTS, ...lifespans].flatMap(({ sensors, resets }) =>
      best("sensor", sensors).map((sensor) => ({ sensor, reset: all("button", resets)[0] })),
    ),
  };
  return Object.values(preset).some((list: unknown[]) => list.length > 0) ? preset : undefined;
}

const objectIdOf = (entityId: string): string => entityId.slice(entityId.indexOf(".") + 1);

/**
 * Dreame offers settings per room under the key of the whole vacuum, with ids such as
 * `select.<vacuum>_room_1_cleaning_mode`. The vacuum itself may be called "Living Room 2".
 */
function isOfOneRoom(entry: HassEntityRegistryEntry, vacuum: string): boolean {
  if (domainOf(entry.entity_id) !== "select") return false;
  const id = objectIdOf(entry.entity_id);
  const name = `${objectIdOf(vacuum)}_`;
  const rest = id.startsWith(name) ? id.slice(name.length) : id;
  return new RegExp(`(^|_)room_\\d+_${entry.translation_key}(_\\d+)?$`).test(rest);
}

function isRecognisable(
  hass: HomeAssistant,
  entry: HassEntityRegistryEntry,
  devices: Set<string>,
): boolean {
  return (
    !!entry.translation_key &&
    !!entry.device_id &&
    devices.has(entry.device_id) &&
    hass.states[entry.entity_id] !== undefined
  );
}

export function isAlerting(hass: HomeAssistant, entityId: string): boolean {
  const state = hass.states[entityId]?.state ?? "";
  return domainOf(entityId) === "binary_sensor" ? state === "on" : !FAULTLESS.includes(state);
}

/** Whether the entity tells why the vacuum is in the state `error`, unlike a full dust bag or a fault of the station. */
export const reportsError = (hass: HomeAssistant, entityId: string): boolean =>
  ERRORS.includes(hass.entities[entityId]?.translation_key ?? "");

export interface PartLevel {
  sensor: string;
  reset?: string;
  value: number;
  /** Whether the value is a percentage; otherwise it is a time. */
  isPercent: boolean;
  isDue: boolean;
}

const DUE_PERCENT = 10;

/** The parts with a known level, the most urgent first. */
export function partLevels(hass: HomeAssistant, preset: VacuumPreset): PartLevel[] {
  return preset.parts
    .flatMap(({ sensor, reset }) => {
      const state = hass.states[sensor];
      const value =
        state && !isUnavailable(state) && state.state !== "" ? Number(state.state) : NaN;
      if (!Number.isFinite(value)) return [];
      const isPercent = state?.attributes.unit_of_measurement === "%";
      return [{ sensor, reset, value, isPercent, isDue: value <= (isPercent ? DUE_PERCENT : 0) }];
    })
    .sort(
      (a, b) =>
        Number(b.isDue) - Number(a.isDue) ||
        Number(b.isPercent) - Number(a.isPercent) ||
        a.value - b.value,
    );
}

/**
 * The readings that can stand for the whole device, or nothing when the preset knows it only in
 * part. A vacuum of another make may share a few keys, and what else it offers must not disappear.
 */
export const readingsOf = (preset: VacuumPreset | undefined): string[] | undefined =>
  preset && preset.parts.length > 0 && preset.readings.length > 0 ? preset.readings : undefined;

/** What the controls show of the preset. */
export const inControls = ({ settings, actions, alerts }: VacuumPreset): string[] => [
  ...settings,
  ...actions.map(({ entity }) => entity),
  ...alerts,
];

/** What the upkeep shows of the preset. */
export const inUpkeep = ({ parts }: VacuumPreset): string[] =>
  parts.flatMap(({ sensor, reset }) => (reset ? [sensor, reset] : [sensor]));
