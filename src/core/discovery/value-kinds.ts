/** What a value says about a person, as far as the page Activity has a place for it. */
import type { Fact } from "./inventory";
import { APPLIANCES, meaningOf, speaksOfHealth, WITH_STATES, type FieldName } from "./meanings";
import { TIME_UNITS } from "./words";

export type ValueKind =
  | "steps"
  | "distance"
  | "floors"
  | "calories"
  /** At rest; only without one, any pulse counts. */
  | "resting_pulse"
  | "pulse"
  | "weight"
  | "asleep"
  | "awake"
  | "deep"
  | "rem"
  | "light"
  | "sleep_start"
  | "sleep_end";

/** The kinds that start from zero every day. */
export const DAILY_KINDS = ["steps", "distance", "floors", "calories"] as const;
export type DailyKind = (typeof DAILY_KINDS)[number];

const NIGHT: readonly ValueKind[] = [
  ...(["asleep", "awake", "deep", "rem", "light", "sleep_start", "sleep_end"] as const),
];

/** Of another time than today, or a wish or a setting and no value. */
const NOT_NOW = [
  "mode",
  ...["goal", "target", "workout", "record", "lifetime", "yesterday", "weekly", "monthly"],
  ...["week", "month", "year", "average", "avg", "mean", "max", "min", "maximum", "minimum"],
];
/** Whether the key of an integration says that a value is the total of one day, whatever day that is. */
export function isOfOneDay(key: string): boolean {
  const words = key.split("_");
  return (
    words.some((word) => word === "today" || word === "daily") &&
    !words.some((word) => NOT_NOW.includes(word))
  );
}

const LENGTH_UNITS = ["km", "mi", "m", "ft", "yd"];
/** They are lengths as well. */
const OTHER_LENGTHS = ["elevation", "altitude", "height", "stride", "waist"];
const MASS_UNITS = ["kg", "lb", "st"];
/** A body has more masses than its weight, and so has food. */
const WEIGHT_WORDS = ["weight", "body", "current", "last", "latest", "today", ...MASS_UNITS];
/** What a whole night can be called besides "asleep"; any other word says that it is a part of one. */
const NIGHT_WORDS = [
  ...["sleep", "asleep", "total", "time", "duration", "minutes", "hours", "seconds"],
  ...["last", "night", "today"],
];
const SYNC_CLASSES = ["timestamp", "date"];
/** The last update of something else, such as a firmware, says nothing about the values. */
const SYNC_KEY = /(^|_)last_sync|^last_update$/;

/** Whether it tells when a device was synchronised last. */
export const isSyncTime = ({ domain, deviceClass, key }: Fact): boolean =>
  domain === "sensor" && SYNC_CLASSES.includes(deviceClass) && SYNC_KEY.test(key);

const PULSE_UNIT = /^(bpm|beats\/min|1\/min)$/i;
/** What is told of a pulse and is none: how much it varies, how good it is, or how far it goes. */
const NO_PULSE = [
  ...["sleep", "variability", "hrv", "score", "recovery"],
  ...["lowest", "highest", "low", "high", "peak"],
];
/** Without a unit, a key with any other word can be a number of whatever it says. */
const PULSE_WORDS = [
  ...["heart", "rate", "heartrate", "pulse", "bpm", "resting", "rest"],
  ...["current", "last", "latest", "today"],
];

/** The kind of a value, told by class, unit and key. What no rule fits has none. */
export function kindOf(fact: Fact): ValueKind | undefined {
  if (fact.domain !== "sensor" || fact.category) return undefined;
  const words = new Set(fact.key.split("_").filter(Boolean));
  const has = (...wanted: string[]): boolean => wanted.some((word) => words.has(word));
  const isOnly = (allowed: string[]): boolean => [...words].every((word) => allowed.includes(word));
  if (has(...NOT_NOW)) return undefined;
  const { deviceClass, unit } = fact;
  if (deviceClass === "timestamp") {
    if (!has("sleep", "asleep", "bedtime")) return undefined;
    if (has("end", "stop", "wakeup")) return "sleep_end";
    return has("start", "begin", "bedtime") ? "sleep_start" : undefined;
  }
  if (TIME_UNITS.includes(unit) && has("sleep", "asleep")) {
    if (has("deep")) return "deep";
    if (has("rem")) return "rem";
    if (has("light")) return "light";
    if (has("awake")) return "awake";
    return isOnly(NIGHT_WORDS) ? "asleep" : undefined;
  }
  switch (meaningOf(fact)?.name) {
    case "steps":
      return "steps";
    case "calories":
      return "calories";
    case "floors":
      return has("descended") ? undefined : "floors";
    case "distance":
      return has(...OTHER_LENGTHS) || !LENGTH_UNITS.includes(unit) ? undefined : "distance";
    case "weight":
      return isOnly(WEIGHT_WORDS) ? "weight" : undefined;
    case "pulse":
      if (has(...NO_PULSE)) return undefined;
      if (!PULSE_UNIT.test(unit) && (unit !== "" || !isOnly(PULSE_WORDS))) return undefined;
      return has("resting", "rest") ? "resting_pulse" : "pulse";
    default:
      return undefined;
  }
}

/**
 * Whether it is a weight in grams that can be that of a body. Only on a device that is one of a
 * person anyway: grams alone are rather those of flour.
 */
export const isBodyWeightInGrams = (fact: Fact): boolean =>
  fact.unit === "g" && kindOf({ ...fact, unit: "kg" }) === "weight";

export const isDailyKind = (kind: ValueKind): kind is DailyKind =>
  DAILY_KINDS.some((other) => other === kind);

/** Whether a value tells about a night, also only about a part of it. */
export const isOfNight = (kind: ValueKind | undefined): boolean =>
  kind !== undefined && NIGHT.includes(kind);

/** Whether a value is about a person, whatever field its device was put into. */
export const isAboutPerson = (fact: Fact): boolean =>
  kindOf(fact) !== undefined ||
  ["activity", "health"].includes(meaningOf(fact)?.field ?? "") ||
  speaksOfHealth(fact);

/** The body is what is charged. Any other word of it, as in `heart_rate_monitor_battery`, is a device. */
const BODY_BATTERY = /(^|_)body_battery(_|$)/i;

/**
 * Whether a fault or a battery, as its class calls it, is one of a person: a warning about the heart,
 * or the energy that a watch counts for a body. Only the key says so.
 */
export const isOfPersonDespiteClass = (fact: Fact): boolean =>
  fact.deviceClass === "battery"
    ? BODY_BATTERY.test(fact.key)
    : fact.deviceClass === "problem" &&
      isAboutPerson({ ...fact, domain: "sensor", deviceClass: "", category: undefined });

/** Whether it is what another field is about, such as the storage of a phone, also as a diagnostic. */
export const isOfFieldOnly = (fact: Fact, name: FieldName): boolean =>
  !isAboutPerson(fact) && meaningOf({ ...fact, category: undefined })?.field === name;

/** Somebody is in a room, whoever it is. */
const ROOM_CLASSES = ["occupancy", "presence", "motion"];

/**
 * Whether a device is there for a room: it feels whether somebody is in it, or changes its air.
 * Whether somebody lies in a bed is about that person.
 */
export const isOfRoom = (facts: readonly Fact[]): boolean =>
  facts.some(
    ({ domain, deviceClass, key }) =>
      APPLIANCES.includes(domain) ||
      (domain === "binary_sensor" &&
        ROOM_CLASSES.includes(deviceClass) &&
        !key.split("_").includes("bed")),
  );

/** Devices with a task of their own. They have a body, steps and a breath, too, but no heart. */
const WITH_TASK = [...APPLIANCES, "vacuum", "lawn_mower", "water_heater"];
const hasTask = (facts: readonly Fact[]): boolean =>
  facts.some(({ domain }) => WITH_TASK.includes(domain));

/**
 * Whether a device tells about one person: steps or two values of a night do. The steps of a device
 * with a task can be those of a valve, so it needs a pulse as well. Two values
 * about health can also come from a radar that feels who is in a room. One alone proves nothing.
 * `beside` is all that the device has, also what is hidden.
 */
export function isDeviceOfPerson(told: readonly Fact[], beside: readonly Fact[] = told): boolean {
  const meanings = told.map(meaningOf);
  const says = (name: string): boolean => meanings.some((meaning) => meaning?.name === name);
  if (says("steps") && (!hasTask(beside) || says("pulse"))) return true;
  if (new Set(told.map(kindOf).filter(isOfNight)).size >= 2) return true;
  const health = meanings.flatMap((meaning) => (meaning?.field === "health" ? meaning.name : []));
  return new Set(health).size >= 2 && !isOfRoom(beside);
}

/** What only a human body has, by the words of the key, the class or the unit. */
const OF_BODY: ((words: ReadonlySet<string>, fact: Fact) => boolean)[] = [
  // Breathing rate.
  (words) => ["respiratory", "respiration", "breathing"].some((word) => words.has(word)),
  // Blood pressure, blood sugar and the oxygen in the blood.
  (words, { deviceClass }) => words.has("blood") || deviceClass === "blood_glucose_concentration",
  // The temperature and the fat of a body.
  (words) => words.has("body") && (words.has("temperature") || words.has("fat")),
  (words) => words.has("skin") && words.has("temperature"),
  (words, { unit }) => words.has("steps") || unit === "steps",
];

/**
 * Whether a value is hidden although its device is not one of a person. Only evidence of a human
 * body counts: a weight can be that of flour or of a cat, oxygen that of an aquarium, and a device
 * sleeps as well. `beside` is all that the device has.
 */
export function isHiddenAlone(fact: Fact, beside: readonly Fact[]): boolean {
  if (!WITH_STATES.includes(fact.domain) || fact.category || fact.deviceClass === "problem")
    return false;
  const words = new Set(fact.key.split("_"));
  if (fact.unit === "bpm" || words.has("heart")) return true;
  return !hasTask(beside) && OF_BODY.some((fits) => fits(words, fact));
}
