/** What a value says about a person, as far as the page Activity has a place for it. */
import { wordsOfId } from "./id-words";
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

const BLOOD_PRESSURE = /(^|_)(blood|systolic|diastolic)(_|$)/;
const AIR_PRESSURE =
  /(^|_)(air|atmospher[a-z]*|baro[a-z]*|weather|station|outdoor|outside|sea_level)(_|$)/;
/** Whether it is the pressure of the blood. That of the air is in mmHg as well, and says so. */
export const isBloodPressure = (deviceClass: string, unit: string, words: string): boolean =>
  unit === "mmHg" && (BLOOD_PRESSURE.test(words) || (!deviceClass && !AIR_PRESSURE.test(words)));

/** What only a human body has, by the words of the key, the class or the unit. */
const OF_BODY: ((words: ReadonlySet<string>, fact: Fact) => boolean)[] = [
  // Breathing rate.
  (words) => ["respiratory", "respiration", "breathing"].some((word) => words.has(word)),
  // Blood pressure, blood sugar and the oxygen in the blood.
  (words, { deviceClass }) =>
    ["blood", "systolic", "diastolic"].some((word) => words.has(word)) ||
    deviceClass === "blood_glucose_concentration",
  (_, { deviceClass, unit, key, id }) =>
    isBloodPressure(deviceClass, unit, key || id.slice(id.indexOf(".") + 1)),
  (words) => ["hrv", "spo2"].some((word) => words.has(word)),
  // The temperature and the fat of a body.
  (words) => words.has("body") && (words.has("temperature") || words.has("fat")),
  (words) => words.has("skin") && words.has("temperature"),
  (words, { unit }) => words.has("steps") || unit === "steps",
];

/**
 * Whether it says how deeply somebody sleeps. A device only sleeps or is awake, and one that cleans
 * may do so lightly or deeply.
 */
function tellsPhases({ options }: Fact): boolean {
  const phases = new Set(options.map((option) => option.toLowerCase().replace(/_?sleep$/, "")));
  return phases.has("deep") && ["rem", "awake", "core"].some((phase) => phases.has(phase));
}

/** Whether a device feels people, in a room or in a bed. */
const feelsPeople = (facts: readonly Fact[]): boolean =>
  facts.some(
    ({ domain, deviceClass }) => domain === "binary_sensor" && ROOM_CLASSES.includes(deviceClass),
  );

const SLEEP =
  /(^|_)(sleep|asleep|sleeping|sleeper|awake|bedtime|wake_time|out_of_bed|restful|restless|snoring|apnea)(?=_|$)/;
/** The device goes to sleep itself, or is told when to switch something off. */
const OWN_SLEEP = /(^|_)sleep_(timer|timeout|delay|mode|interval)(_|$)/;
/** The heart and the breath, where only the id names them. */
const PULSE_OR_BREATH = /(^|_)(heart|hrv|respiratory|respiration|breathing|breath)(?=_|$)/;
/** A state in words or a length; the light in a "sleeping room" has another class. */
const SLEEP_CLASSES = ["", "enum", "duration", "timestamp"];

/** With these, an id speaks of a body, also where every id of the device begins with the same. */
const SURELY_OF_BODY =
  /^(heart_(rate|beat|rhythm)|heartrate|hrv|spo2|sleep|asleep|awake|snoring|apnea|respir[a-z]*|breath[a-z]*|systolic|diastolic|blood_(pressure|oxygen|sugar|glucose)|body_(temperature|fat)|skin_temperature)(_|$)/;

/** The same anywhere in an id, where nothing tells the name from the rest, as in `anna_body_fat`. */
const NAMES_BODY = new RegExp(SURELY_OF_BODY.source.replace("^(", "(^|_)("));

/**
 * What an id says about a body where the integration gives no key. "Steps" may be those of a house.
 * Only an id with such a word is compared with the others, because a device can have thousands.
 */
function bodyWordsOfId(fact: Fact, beside: readonly Fact[]): string {
  if (!MAY_BE_OF_BODY.test(fact.id)) return "";
  const id = fact.id.slice(fact.domain.length + 1);
  const words = wordsOfId(fact, beside, SURELY_OF_BODY) || (NAMES_BODY.test(id) ? id : "");
  return words.replace(/(^|_)steps(?=_|$)/, "");
}

/** Whether what feels people says that one of them sleeps, or how they breathe. */
function tellsSleeper(fact: Fact, beside: readonly Fact[]): boolean {
  // Few values have such a word; only for those the whole device is looked at.
  const first = fact.key || fact.id.slice(fact.domain.length + 1);
  if (!PULSE_OR_BREATH.test(first) && !SLEEP.test(first)) return false;
  if (!feelsPeople(beside)) return false;
  // Without a device of several parts, the id is all there is.
  const words = fact.key || wordsOfId(fact, beside, SURELY_OF_BODY) || first;
  if (PULSE_OR_BREATH.test(words)) return true;
  return SLEEP_CLASSES.includes(fact.deviceClass) && SLEEP.test(words) && !OWN_SLEEP.test(words);
}

/** What may tell about a body: a measured value, and an event such as "snoring". */
const TELLING = [...WITH_STATES, "event"];

/** One of the words that the rules below look for. Few values have one, and a home has thousands. */
const MAY_BE_OF_BODY =
  /heart|hrv|spo2|respir|breath|blood|systolic|diastolic|body|skin|steps|sleep|awake|bedtime|wake_time|out_of_bed|restful|restless|snoring|apnea/;
const mayBeOfBody = ({ key, id, unit, deviceClass, options }: Fact): boolean =>
  MAY_BE_OF_BODY.test(key || id) ||
  ["bpm", "steps", "mmHg"].includes(unit) ||
  deviceClass === "blood_glucose_concentration" ||
  options.length > 0;

/** Whether a value or an event says by itself that it is about a human body. */
function isOfBody(fact: Fact, beside: readonly Fact[]): boolean {
  // Also as a diagnostic. A fault or a battery is that of the device, see `isOfPersonDespiteClass`.
  if (!TELLING.includes(fact.domain) || ["problem", "battery"].includes(fact.deviceClass))
    return false;
  if (!mayBeOfBody(fact)) return false;
  // What an integration names only in the id counts as well, but "steps" may be those of a house.
  const named = fact.key || bodyWordsOfId(fact, beside);
  const words = new Set(named.split("_"));
  if (fact.unit === "bpm" || words.has("heart") || tellsPhases(fact)) return true;
  // A device that reports sleep as an event follows somebody who sleeps.
  const isNight = fact.domain === "event" && SLEEP.test(fact.key) && !OWN_SLEEP.test(fact.key);
  const isTold = isNight || OF_BODY.some((fits) => fits(words, fact)) || tellsSleeper(fact, beside);
  return isTold && !hasTask(beside);
}

/** These alone prove nothing about the rest: a valve has steps, and music has beats per minute. */
const isProof = ({ id, key, unit }: Fact): boolean =>
  unit !== "steps" &&
  !key.split("_").includes("steps") &&
  (unit !== "bpm" || /(^|[_.])heart(_|$)/.test(key || id));

const COMMON_WORDS = ["average", "current", "last", "rate", "state", "status", "value"];
const subjectsOf = ({ key }: Fact): string[] =>
  key.split("_").filter((word) => word !== "" && !COMMON_WORDS.includes(word));

const followed = new WeakMap<readonly Fact[], ReadonlySet<string> | undefined>();
/**
 * What a device that is there for a body tells about it, by the words of its keys, such as "blood"
 * and "glucose"; nothing for any other. What feels a room or has a task of its own is there for
 * more than that, and a tracker on an animal or a phone has rules of its own.
 */
function subjectsOfBody(facts: readonly Fact[]): ReadonlySet<string> | undefined {
  if (followed.has(facts)) return followed.get(facts);
  const proofs = facts.filter((fact) => isOfBody(fact, facts) && isProof(fact));
  const isOther =
    feelsPeople(facts) || hasTask(facts) || facts.some(({ domain }) => domain === "device_tracker");
  const subjects = proofs.length > 0 && !isOther ? new Set(proofs.flatMap(subjectsOf)) : undefined;
  followed.set(facts, subjects);
  return subjects;
}

/** When somebody gets up, on a device that follows their sleep. */
const WAKING = /(^|_)(alarm|wake|wakeup)(_|$)/;

/**
 * Whether a value belongs to what the device tells about a body, such as where the blood sugar is
 * heading: it speaks in words, or about the same. The air that is measured beside it does not.
 */
function isBesideBody(fact: Fact, beside: readonly Fact[]): boolean {
  if (!TELLING.includes(fact.domain) || fact.category) return false;
  const subjects = subjectsOfBody(beside);
  if (!subjects) return false;
  // How far and with how much energy somebody moved stands beside their pulse.
  if (isAboutPerson(fact)) return true;
  const isInWords = fact.domain === "event" || fact.deviceClass === "enum";
  return isInWords || WAKING.test(fact.key) || subjectsOf(fact).some((word) => subjects.has(word));
}

/**
 * Whether a value is hidden although its device is not one of a person. Only evidence of a human
 * body counts: a weight can be that of flour or of a cat, oxygen that of an aquarium, and a device
 * sleeps as well, unless it feels people. `beside` is all that the device has, always the same
 * array for one device, because what it is there for is decided once.
 */
export function isHiddenAlone(fact: Fact, beside: readonly Fact[]): boolean {
  return isOfBody(fact, beside) || isBesideBody(fact, beside);
}
