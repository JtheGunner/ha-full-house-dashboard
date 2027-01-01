/**
 * What a single sensor is about, told by class, unit and the integration's key. What no rule
 * fits has no meaning and is never guessed.
 */
import type { Fact } from "./inventory";
import { TIME_UNITS } from "./words";

export const FIELD_NAMES = [
  "activity",
  "health",
  "technology",
  "development",
  "energy",
  "media",
  "environment",
] as const;
export type FieldName = (typeof FIELD_NAMES)[number];

export interface Meaning {
  field: FieldName;
  name: string;
}

interface Rule extends Meaning {
  /** Only sensors without it: others share classes and words, but measure nothing. */
  domains?: string[];
  fits: (fact: Fact, words: ReadonlySet<string>) => boolean;
}

const MEASURING = ["sensor"];
/** Whether a build runs or failed says as much as a number. */
const WITH_STATES = ["sensor", "binary_sensor"];
const ENERGY_OF_FOOD = ["kcal", "cal", "kJ"];
const DATA_RATES = ["bit/s", "kbit/s", "Mbit/s", "Gbit/s", "B/s", "kB/s", "MB/s", "GB/s"];
/** Whether it is a speed of data, such as that of the internet. */
export const isDataRate = ({ deviceClass, unit }: Fact): boolean =>
  deviceClass === "data_rate" || DATA_RATES.includes(unit);
/** Days and weeks count a calendar, not how long someone moved. */
const ACTIVE_UNITS = TIME_UNITS.filter((unit) => unit !== "d" && unit !== "w");
const AIR_CLASSES = ["aqi", "pm1", "pm25", "pm10", "ozone", "nitrogen_dioxide", "sulphur_dioxide"];
const EVERYDAY_CLASSES = [
  "volume_storage",
  "volume",
  "volume_flow_rate",
  "water",
  "gas",
  "monetary",
  "ph",
  "precipitation",
];

/** Whoever counts films can count issues, too, but these are about a missing subtitle. */
const MEDIA = [
  "movie",
  "movies",
  "film",
  "tv",
  "episode",
  "episodes",
  "video",
  "audio",
  "subtitle",
];
export const isAboutMedia = ({ key }: Fact): boolean =>
  key.split("_").some((word) => MEDIA.includes(word));

const isFault = (fact: Fact): boolean =>
  fact.domain === "binary_sensor" && fact.deviceClass === "problem";

const hasAny = (words: ReadonlySet<string>, ...wanted: string[]): boolean =>
  wanted.some((word) => words.has(word));

/** The first rule that fits counts. */
const RULES: Rule[] = [
  // First, because the key of a problem names what is affected.
  { field: "technology", name: "fault", domains: ["binary_sensor"], fits: isFault },
  {
    field: "activity",
    name: "steps",
    fits: (fact, words) => fact.unit === "steps" || words.has("steps"),
  },
  { field: "activity", name: "floors", fits: (_, words) => hasAny(words, "floors", "flights") },
  {
    field: "activity",
    name: "calories",
    fits: (fact, words) =>
      words.has("active") && (ENERGY_OF_FOOD.includes(fact.unit) || words.has("calories")),
  },
  {
    field: "activity",
    name: "minutes",
    fits: (fact, words) => hasAny(words, "active", "activity") && ACTIVE_UNITS.includes(fact.unit),
  },
  {
    field: "activity",
    name: "distance",
    fits: (fact, words) =>
      fact.deviceClass === "distance" ||
      (["km", "mi", "m", "ft"].includes(fact.unit) && words.has("distance")),
  },
  {
    field: "health",
    name: "weight",
    fits: (fact) => fact.deviceClass === "weight" && ["kg", "lb", "st"].includes(fact.unit),
  },
  {
    field: "health",
    name: "glucose",
    fits: (fact) => fact.deviceClass === "blood_glucose_concentration",
  },
  {
    field: "health",
    name: "pulse",
    fits: (fact, words) => fact.unit === "bpm" || words.has("heart"),
  },
  {
    field: "health",
    name: "sleep",
    // The timer of an appliance or a radio runs, whether or not anybody sleeps.
    fits: (_, words) => words.has("sleep") && !words.has("timer"),
  },
  { field: "health", name: "body", fits: (_, words) => hasAny(words, "body", "bmi") },
  { field: "health", name: "breath", fits: (_, words) => hasAny(words, "respiratory", "oxygen") },
  {
    field: "health",
    name: "pressure",
    fits: (_, words) => words.has("blood") && words.has("pressure"),
  },
  { field: "technology", name: "storage", fits: (fact) => fact.deviceClass === "data_size" },
  {
    field: "technology",
    name: "traffic",
    fits: isDataRate,
  },
  {
    field: "technology",
    name: "load",
    fits: (fact, words) =>
      fact.unit === "%" && hasAny(words, "cpu", "memory", "ram", "disk", "load", "swap"),
  },
  { field: "technology", name: "latency", fits: (fact) => fact.unit === "ms" },
  {
    field: "energy",
    name: "grid",
    fits: (fact, words) =>
      ["energy", "power"].includes(fact.deviceClass) &&
      !ENERGY_OF_FOOD.includes(fact.unit) &&
      hasAny(words, "grid", "import", "export", "solar", "production", "tariff"),
  },
  { field: "energy", name: "power", fits: (fact) => fact.deviceClass === "power" },
  {
    field: "energy",
    name: "energy",
    fits: (fact) =>
      fact.deviceClass === "energy" && ["Wh", "kWh", "MWh", "GWh"].includes(fact.unit),
  },
  { field: "environment", name: "air", fits: (fact) => AIR_CLASSES.includes(fact.deviceClass) },
  { field: "environment", name: "pollen", fits: (_, words) => words.has("pollen") },
  { field: "environment", name: "uv", fits: (_, words) => words.has("uv") },
  {
    field: "environment",
    name: "carbon",
    fits: (fact, words) =>
      fact.unit === "gCO2eq/kWh" || (words.has("carbon") && words.has("intensity")),
  },
  {
    field: "development",
    name: "repositories",
    domains: WITH_STATES,
    fits: (_, words) => hasAny(words, "repository", "repositories"),
  },
  {
    field: "development",
    name: "changes",
    domains: WITH_STATES,
    fits: (_, words) => hasAny(words, "commit", "commits", "branch", "branches"),
  },
  {
    field: "development",
    name: "reviews",
    domains: WITH_STATES,
    fits: (_, words) => words.has("pull"),
  },
  {
    field: "development",
    name: "tickets",
    domains: WITH_STATES,
    fits: (_, words) => hasAny(words, "issue", "issues", "ticket", "tickets"),
  },
  {
    field: "development",
    name: "releases",
    domains: WITH_STATES,
    fits: (_, words) => hasAny(words, "release", "releases"),
  },
  {
    field: "development",
    name: "builds",
    domains: WITH_STATES,
    fits: (_, words) => hasAny(words, "build", "builds", "pipeline", "ci"),
  },
  {
    field: "development",
    name: "popularity",
    domains: WITH_STATES,
    fits: (_, words) => hasAny(words, "stars", "forks"),
  },
  { field: "media", name: "player", domains: ["media_player"], fits: () => true },
];

export function meaningOf(fact: Fact): Meaning | undefined {
  // Settings and diagnostics say nothing about the home, except that something is wrong.
  if (fact.category && !isFault(fact)) return undefined;
  const words = new Set(fact.key.split("_"));
  const rule = RULES.find(
    ({ domains = MEASURING, fits }) => domains.includes(fact.domain) && fits(fact, words),
  );
  return rule && { field: rule.field, name: rule.name };
}

/** What a diagnostic says about a device of technology, for integrations that tell all of it so. */
export const isTechnical = (fact: Fact): boolean =>
  fact.category === "diagnostic" &&
  fact.domain === "sensor" &&
  (fact.unit === "%" || fact.deviceClass === "data_size") &&
  meaningOf({ ...fact, category: undefined })?.field === "technology";

const HEALTH_RULES = RULES.filter(({ field }) => field === "health");

/** What changes the air of a room by itself, and has modes of its own. */
export const APPLIANCES = ["climate", "fan", "humidifier"];

/**
 * Whether an entity tells something about somebody's health. Unlike for a meaning, a state such as
 * "asleep" is enough, and it does not matter whether another field takes the value. `beside` is
 * what else its device has: the sleep mode of an air conditioner is its own.
 */
export function speaksOfHealth(fact: Fact, beside: readonly Fact[] = []): boolean {
  if (!WITH_STATES.includes(fact.domain) || fact.category || isFault(fact)) return false;
  const words = new Set(fact.key.split("_"));
  if (words.has("mode") && beside.some(({ domain }) => APPLIANCES.includes(domain))) return false;
  return HEALTH_RULES.some(({ fits }) => fits(fact, words));
}

/** Whether people read such a value in everyday life; for sources without a field. */
export const isEveryday = (fact: Fact): boolean => EVERYDAY_CLASSES.includes(fact.deviceClass);
