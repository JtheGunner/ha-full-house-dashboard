/**
 * Which values of a device matter in everyday life, told by class, unit and the words of its keys,
 * never by its name or by the integration.
 */
import { domainOf } from "./state";
import type { HassEntityRegistryEntry, HomeAssistant } from "./types";

export interface Entity {
  id: string;
  domain: string;
  deviceClass: string;
  unit: string;
  /** What the integration calls it, or else the id without the name of its device. */
  words: string;
  /** Whether `words` may have the name that somebody gave the device. */
  isNamed: boolean;
  category: "config" | "diagnostic" | "";
}

const textOf = (value: unknown): string => (typeof value === "string" ? value : "");

const idPart = (text: string): string =>
  text
    .normalize("NFD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

/** The key of the integration, or what the id says besides the name of the device. */
function wordsOf(
  hass: HomeAssistant,
  { entity_id, device_id, translation_key }: HassEntityRegistryEntry,
): Pick<Entity, "words" | "isNamed"> {
  if (translation_key) return { words: translation_key, isNamed: false };
  const objectId = entity_id.slice(entity_id.indexOf(".") + 1);
  const device = device_id ? hass.devices[device_id] : undefined;
  for (const name of [device?.name, device?.name_by_user]) {
    const start = name && `${idPart(name)}_`;
    if (start && objectId.startsWith(start))
      return { words: objectId.slice(start.length), isNamed: false };
  }
  return { words: objectId, isNamed: true };
}

export function entityOf(hass: HomeAssistant, entry: HassEntityRegistryEntry): Entity {
  const { device_class, unit_of_measurement } = hass.states[entry.entity_id]!.attributes;
  return {
    id: entry.entity_id,
    domain: domainOf(entry.entity_id),
    deviceClass: textOf(device_class),
    unit: textOf(unit_of_measurement),
    ...wordsOf(hass, entry),
    category: entry.entity_category ?? "",
  };
}

const anyWord = (words: string): RegExp => new RegExp(`(^|_)(${words})(?=_|$)`);

/** What only a technician wants to know, and limits and settings that look like readings. */
const TECHNICAL = anyWord(
  "internal|controller|cpu|gpu|chip|processor|camera_sensor|device_temp(erature)?|" +
    "system_temp(erature)?|rated|nominal|max|min|maximum|minimum|limit|alarm|threshold|offset|" +
    "setpoint|target|preset_temperature|wi_?fi|wlan|rssi|signal|uptime|firmware|version|" +
    "language|led|indicator|display|throughput|cloud|remote_control|headphones|calibration|" +
    "standby|interval|hook|flip|mirror|package|core|cell|ct|tds|power_status|power_supply",
);
/** Those among them that are no part of a name: Max has a room, and a cell may be a cellar. */
const SURELY_TECHNICAL = anyWord(
  "cpu|gpu|chip|processor|device_temp(erature)?|system_temp(erature)?|wi_?fi|wlan|rssi|uptime|" +
    "firmware|throughput|calibration",
);
/** Inside a roast is where a probe belongs. */
const INSIDE = /internal(?=_temperature)/;
export const isTechnical = ({ words, id, isNamed }: Entity): boolean =>
  (isNamed ? SURELY_TECHNICAL : TECHNICAL).test(
    /probe/.test(id) ? words.replace(INSIDE, "") : words,
  );

/**
 * One thing to know about a device: a device class, or a word of our own for what has none, such as
 * "charge", "level", "status", "pollutant", "position", "usage", "flow", "supply" or "report".
 */
type Value = string;

/** What people want to know at home, the most wanted first; each line is one thing to know. */
const WANTED: Value[][] = [
  ["charge"],
  ["level"],
  ["volume_storage", "volume"],
  ["status"],
  ["air_quality", "aqi"],
  ["temperature"],
  ["humidity"],
  ["carbon_dioxide"],
  ["pm25"],
  ["volatile_organic_compounds", "volatile_organic_compounds_parts"],
  ["pollutant"],
  ["moisture"],
  ["ph"],
  ["position"],
  ["energy_storage"],
  ["power"],
  ["energy"],
  ["mode"],
  ["water", "usage"],
  ["gas"],
  ["wind_speed"],
  ["precipitation"],
  ["volume_flow_rate", "flow"],
  ["precipitation_intensity"],
  ["pm10"],
  ["pm1", "pm4"],
  ["illuminance"],
  ["irradiance"],
  ["uv"],
  ["conductivity"],
  ["sound_pressure"],
  ["atmospheric_pressure"],
  ["pressure"],
  ["distance"],
  ["carbon_monoxide"],
  ["nitrogen_dioxide"],
  ["nitrogen_monoxide"],
  ["nitrous_oxide"],
  ["sulphur_dioxide"],
  ["ozone"],
  ["supply"],
  ["wind_direction"],
  ["current"],
  ["price"],
  ["report"],
];
const rankOf = new Map(WANTED.flatMap((line, rank) => line.map((name) => [name, rank] as const)));
/** What stands on a card only where a device has nothing better to say. */
const STAND_INS: Value[] = ["supply", "wind_direction", "current", "price", "report"];
export const isStandIn = (value: Value): boolean => STAND_INS.includes(value);

/**
 * What a device is there for, even where it has a switch or a lamp as well: those set something up,
 * and this is the main thing.
 */
const MAIN_VALUES: Value[] = [
  "charge",
  "level",
  "volume_storage",
  "status",
  "mode",
  "air_quality",
  "aqi",
  "carbon_dioxide",
  "pm25",
  "pollutant",
  "ph",
];
export const isMainValue = (value: Value): boolean => MAIN_VALUES.includes(value);

/** What is known of another day is not how things are. */
const OTHER_DAY = anyWord("tomorrow|yesterday");
const STATUS = anyWord("status|state|phase|activity|advice");
const MODE = anyWord("mode|program|operation");
const AIR_QUALITY = anyWord("air_quality|air_quality_index|aqi|iaq|caqi");
const POSITION = anyWord("position|opening|tilt");
/** How full something is, and how much is left of what is used up or wears out. */
const LEVEL = anyWord("level|content|fuel|tank|salt");
export const SUPPLY = anyWord(
  "remaining|life|left|toner|ink|drum|cartridge|filter|brush|paper|rinse_aid|detergent|level|salt|tank",
);
const WEARING = anyWord(
  "life|toner|ink|drum|cartridge|filter|brush|paper|belt|rinse_aid|detergent",
);
const NO_LEVEL = anyWord("brightness|volume|noise|sound|fan|light|speed|load|battery");
const USAGE_UNITS = ["m³", "ft³", "CCF", "L", "gal"];
const FLOW_UNIT = /^(m?l|m³|m3|ft³|ft3|gal)\/(s|sec|min|h|hr|d)$/i;
const FLOW = anyWord("flow|flow_rate|airflow|air_flow|water_flow");
/** Of gases and particles for which Home Assistant has no class, such as radon. */
const POLLUTANT_UNITS = [
  ...["Bq/m³", "pCi/L", "mg/m³", "µg/m³", "μg/m³", "ug/m³", "ng/m³", "mg/m3", "µg/m3", "ug/m3"],
  ...["ppb", "ppm", "ppt", "p/m³", "#/cm³", "1/cm³", "particles", "µSv/h", "nSv/h", "CPM"],
];
/** What is in the air, where its unit says nothing, such as an index without one. */
const POLLUTANT = anyWord(
  "voc|tvoc|vocs|nox|co2|radon|dust|particles?|particulate|pm1|pm2_5|pm25|pm4|pm10|hcho|" +
    "formaldehyde|allergens?|radiation",
);

/** What a meter counts or measures. */
const METERED: Value[] = ["power", "energy", "water", "gas", "volume_flow_rate"];
/** Not what is used, but how much it could be, was at most, or may become. */
const NO_READING = anyWord(
  "demand|average|forecast|capacity|available_(dis)?charg(e|ing)_(power|energy)",
);
/** The highest power or flow so far. For energy, the word is the name of a tariff. */
const PEAK = anyWord("peak");
const isNoReading = ({ deviceClass, words, id }: Entity): boolean =>
  METERED.includes(deviceClass) &&
  (NO_READING.test(words) ||
    (["power", "volume_flow_rate"].includes(deviceClass) && PEAK.test(`${words}_${id}`)));
/** How the battery does is told by its charge. */
const OF_BATTERY = anyWord("battery|pack|pin");

const UV = anyWord("uv_index");
const PH = anyWord("ph");

/** What a sensor without a class measures, by its unit and its words. */
function valueByUnit({ unit, words }: Entity): Value | undefined {
  if (USAGE_UNITS.includes(unit)) return "usage";
  if (FLOW_UNIT.test(unit)) return "flow";
  if (unit === "Ah") return "energy_storage";
  if (POLLUTANT_UNITS.includes(unit)) return "pollutant";
  if (/\/\s?[kM]?Wh$/.test(unit) && !/^k?g/.test(unit)) return "price";
  if (/^uv/i.test(unit) || UV.test(words)) return "uv";
  if (unit === "pH" || (!unit && PH.test(words))) return "ph";
  if (AIR_QUALITY.test(words)) return "air_quality";
  // Not how long the filter against it lasts, nor how much of it a kilowatt hour causes.
  if (POLLUTANT.test(words) && !WEARING.test(words) && !/Wh|^[dhs]$|min/.test(unit))
    return "pollutant";
  // A flow in percent or without a unit says how strong it is, unless it is a temperature of it.
  if (FLOW.test(words) && (unit === "" || unit === "%")) return "flow";
  if (unit === "%") {
    if (POSITION.test(words)) return "position";
    if (WEARING.test(words)) return "supply";
    if (NO_LEVEL.test(words)) return undefined;
    if (LEVEL.test(words)) return "level";
    return SUPPLY.test(words) ? "supply" : undefined;
  }
  if (!unit) return STATUS.test(words) ? "status" : "report";
  return undefined;
}

/** What a sensor tells people at home, or nothing when it is technical or something else. */
export function valueOf(entity: Entity): Value | undefined {
  const { domain, deviceClass, words } = entity;
  if (domain !== "sensor" || entity.category === "config" || isTechnical(entity)) return undefined;
  if (deviceClass === "enum") {
    if (AIR_QUALITY.test(words)) return "air_quality";
    if (OF_BATTERY.test(words) && !/charg/.test(words)) return undefined;
    if (STATUS.test(words) && !OTHER_DAY.test(words)) return "status";
    return MODE.test(words) ? "mode" : "report";
  }
  if (deviceClass === "battery") return "charge";
  // Air or water that went through, not what is in a tank.
  if (deviceClass === "volume" && entity.unit.endsWith("³")) return "usage";
  if (isNoReading(entity)) return undefined;
  if (rankOf.has(deviceClass)) return deviceClass;
  // A class that few know, such as a newer one, still has a unit.
  return entity.unit || !deviceClass ? valueByUnit(entity) : undefined;
}

/** How much people want to know such a value; the lowest number is the most wanted. */
export const rankOfValue = (value: Value): number => rankOf.get(value) ?? WANTED.length;

/** Of several entities of one kind, which one a device is there for; the lowest sum wins. */
const WORTH: [RegExp, number][] = [
  [anyWord("machine_state|appliance_state|operating_state|charging_state|charging_status"), -2],
  [anyWord("charge_status|plant|heat_pump|device_state|content|internal"), -2],
  [anyWord("today|daily|day|24h|24_hrs|sum_rain_24"), -2],
  [anyWord("current|instant|total|power|remaining|available"), -1],
  [anyWord("toggle|ring|start|preset|mode|room|grid|filtration"), -1],
  [anyWord("stop|second|gust|ambient|light|load_percentage|high|low|lull"), 2],
  [anyWord("phase|l[123]|[abc]|(pv|input|channel)_?\\d+|string_?[a-z\\d]+|\\d+|zone_?\\d+"), 2],
  [anyWord("burner|net|last|yesterday|tomorrow|off_peak"), 2],
  [anyWord("sleep|shift|driving|cooling|ac_in"), 2],
  [anyWord("pause|end|clear|reset|restart|identify|resume"), 2],
  [anyWord("export|exported|feed|returned|self|absolute"), 3],
];
/**
 * What counts at a meter: the whole before a phase or a tariff, now and today before a longer time,
 * and what is used or comes from the sun before what is stored or given away.
 */
const METER_WORTH: [RegExp, number][] = [
  [/^charge_power$/, -2],
  [anyWord("session"), -2],
  [anyWord("instantaneous|real|all"), -1],
  [
    anyWord(
      "load|house|home|building|consumption|consumed|usage|used|import|imported|solar|pv|" +
        "photovoltaics|production|yield|generation|energy",
    ),
    -1,
  ],
  [anyWord("battery_(dis)?charge|charging|(dis)?charged|discharging|discharge|meter|ac|dc"), 1],
  [anyWord("grid"), 2],
  [anyWord("month|monthly|week|weekly|year|yearly|hour|minute|lifetime|bill|quarter"), 1],
  [anyWord("tariff|t\\d+|peak|power_energy|difference|saved|off_grid|grid_off|bypass"), 2],
  [anyWord("reverse|supplied|injection"), 3],
];
/** The first thing one presses. */
const SWITCHING = anyWord("power|toggle_power|on");
const sumOf = (rules: [RegExp, number][], words: string): number =>
  rules.reduce((sum, [named, by]) => sum + (named.test(words) ? by : 0), 0);

/** Sorting asks for the same one again and again. */
const weights = new WeakMap<Entity, number>();
function weightOf(entity: Entity): number {
  const known = weights.get(entity);
  if (known !== undefined) return known;
  const weight = worthOf(entity);
  weights.set(entity, weight);
  return weight;
}

function worthOf({ words, domain, deviceClass }: Entity): number {
  const worth = sumOf(WORTH, words);
  if (domain === "button") return worth - (SWITCHING.test(words) ? 1 : 0);
  if (!METERED.includes(deviceClass)) return worth;
  // Nothing but "power" is that of the whole device.
  return worth + sumOf(METER_WORTH, words) - (words === deviceClass ? 2 : 0);
}

/** The best of several that say the same; the shortest key is that of the whole device. */
export const byWorth = (a: Entity, b: Entity): number =>
  Number(a.category !== "") - Number(b.category !== "") ||
  weightOf(a) - weightOf(b) ||
  a.words.length - b.words.length ||
  a.id.length - b.id.length ||
  a.id.localeCompare(b.id);

/** A temperature of something other than the air of a room. */
const NOT_AIR = anyWord(
  "water|tank|probe|outdoor|outside|exterior|supply|return|flow|inlet|outlet|brine|oven|cavity|" +
    "dew|dew_?point|heat_index|wind_chill|apparent|feels|battery|motor|coil|freezer|fridge|" +
    "refrigerator|cabin|grill|food|boiler|dhw|pool|spa|cpu|soil|floor|exhaust|extract",
);
/** What else a device measures whose own warmth, or that of water, its thermometer tells. */
const WARM_THINGS = ["power", "energy", "energy_storage", "apparent_power", "ph", "current"];
/** What a computer or a router measures, whose own warmth its thermometer tells. */
export const COMPUTER_CLASSES = ["data_size", "data_rate"];
const COMPUTER = anyWord("uptime|wan|lan|modem|cpu|memory|ports?|operator");
const WARM_DOMAINS = ["light", "switch", "water_heater", "vacuum", "lawn_mower", "media_player"];

/** Whether something makes its device warm, so that a thermometer in it says little about the air. */
const isWarm = ({ domain, deviceClass, category, words }: Entity): boolean =>
  COMPUTER.test(words) ||
  [...WARM_THINGS, ...COMPUTER_CLASSES].includes(deviceClass) ||
  (WARM_DOMAINS.includes(domain) && !category);

/**
 * What of a device decides whether its thermometers measure the air. What also measures the humidity
 * is made for the air, whatever it runs on.
 */
export const warmOf = (entities: Entity[]): Entity[] =>
  entities.some(({ deviceClass }) => deviceClass === "humidity") ? [] : entities.filter(isWarm);

/** Whether a thermometer measures the air around its device, of which `warmOf` is known. */
export const measuresAir = (entity: Entity, warm: Entity[]): boolean =>
  !isTechnical(entity) && !NOT_AIR.test(entity.words) && !warm.some(({ id }) => id !== entity.id);

const NAMED_PLACE = anyWord(
  "room|water|tank|tip|live|probe|boiler|cabin|indoor|outdoor|outside|target|pool|dhw|ambient",
);
/** Whether a thermometer only tells how warm the electronics of a meter or a battery are. */
export const isOwnWarmth = (entity: Entity, others: Entity[]): boolean =>
  entity.deviceClass === "temperature" &&
  !NAMED_PLACE.test(entity.words) &&
  others.some(({ deviceClass }) => ["power", "current", "energy_storage"].includes(deviceClass));

const MAIN_SWITCH = anyWord("power|switch|relay|outlet|socket|plug|load|filtration|pump|camera_on");
/** Whether a switch is that of the whole device, or of what it drives, and not one of its options. */
export const isMainSwitch = ({ words, id }: Entity): boolean =>
  MAIN_SWITCH.test(words) || words === id.slice(id.indexOf(".") + 1);

/** Kinds that one operates, the most telling first. */
const OPERATED = [
  "lock",
  "valve",
  "cover",
  "climate",
  "water_heater",
  "fan",
  "humidifier",
  "light",
  "media_player",
  "switch",
  "select",
  "number",
  "button",
  "siren",
  "camera",
  "time",
  "text",
];
/** A control that only an installer touches says so in its key. */
const EVERYDAY_SETTING = anyWord(
  "power|target_temp(erature)?|fan|fan_mode|speed|preset|mode|program|child_lock|guest|shutter|" +
    "boost|eco|alarms_enabled",
);

/** Whether people set this in everyday life, such as the temperature of the water. */
export const isEverydaySetting = ({ words }: Entity): boolean => EVERYDAY_SETTING.test(words);

/** What stands open, is locked or is there. */
const TELLING_CLASSES = [
  "door",
  "window",
  "opening",
  "garage_door",
  "lock",
  "occupancy",
  "presence",
];
const PROBLEM = anyWord("leak|fault|error|problem");
const LOAD = anyWord("load|usage|used|error|app");

/**
 * How near an entity is to everyday life, in the list of all that a device offers; less is nearer.
 * It never depends on the state, so that no row moves while somebody reads.
 */
function everydayRank(entity: Entity): number | undefined {
  const { domain, deviceClass, category, words } = entity;
  const isMain = category === "";
  if (domain === "binary_sensor") {
    if (deviceClass === "battery") return undefined;
    if (["problem", "moisture"].includes(deviceClass) || PROBLEM.test(words)) return 4;
    if (isMain) return TELLING_CLASSES.includes(deviceClass) ? 9 : 22;
    return deviceClass === "connectivity" ? 60 : undefined;
  }
  if (domain === "sensor") {
    const value = valueOf(entity);
    if (value === "charge") return 1;
    if (value === "status") return isMain ? 2 : 3;
    if (value === "report") return isMain ? 14 : undefined;
    if (value !== undefined) return (isMain ? 4 : 20) + rankOfValue(value) / 4;
    // How much it is used and what is wrong are the reports people look up.
    if (LOAD.test(words)) return isMain ? 8 : 19;
    return isMain ? (isTechnical(entity) ? 50 : 24) : undefined;
  }
  if (domain === "device_tracker") return 21;
  if (domain === "event") return isMain ? 26 : undefined;
  const place = OPERATED.indexOf(domain);
  if (category === "diagnostic") return undefined;
  if (category === "config")
    return place >= 0 && isEverydaySetting(entity) ? 32 + place / 20 : undefined;
  const isSetUp = isTechnical(entity) && !isEverydaySetting(entity);
  return (isSetUp ? 40 : 10) + (place < 0 ? OPERATED.length : place) / 4;
}

/** More would make the list of a device longer than anyone reads. */
const MAX_LISTED = 16;
/** How far each further one of a kind goes back, so that ten temperatures leave room for others. */
const REPEATED = 2;

/** Kinds of settings that one can change in a popup, besides those one operates. */
const SET_DOMAINS = [...OPERATED, "date", "datetime", "update", "scene", "remote"];

/** Settings of an installer and reports about the device itself, for those who look for them. */
const isForSeekers = (entity: Entity): boolean =>
  entity.category === "config"
    ? SET_DOMAINS.includes(entity.domain)
    : entity.domain === "sensor" && valueOf(entity) !== undefined;

export interface Offered {
  /** The most useful in everyday life first. */
  listed: string[];
  /** What else one can operate or read, in the same order. */
  rest: string[];
}

/** What a device offers besides what is shown already. */
export function everydayEntities(hass: HomeAssistant, entries: HassEntityRegistryEntry[]): Offered {
  const entities = entries.map((entry) => entityOf(hass, entry));
  const ranked = entities
    .flatMap((entity) => {
      const rank = everydayRank(entity);
      return rank === undefined ? [] : [{ entity, rank }];
    })
    .sort((a, b) => a.rank - b.rank || byWorth(a.entity, b.entity));
  const counts = new Map<number, number>();
  const ids = ranked
    .map(({ entity, rank }) => {
      const before = counts.get(rank) ?? 0;
      counts.set(rank, before + 1);
      return { id: entity.id, rank: rank + before * REPEATED };
    })
    .sort((a, b) => a.rank - b.rank)
    .map(({ id }) => id);
  const seldom = entities
    .filter((entity) => everydayRank(entity) === undefined && isForSeekers(entity))
    .sort(byWorth)
    .map(({ id }) => id);
  return { listed: ids.slice(0, MAX_LISTED), rest: [...ids.slice(MAX_LISTED), ...seldom] };
}
