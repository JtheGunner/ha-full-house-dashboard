/**
 * What a single sensor is about, told by class, unit and the integration's key. What no rule
 * fits has no meaning and is never guessed.
 */
import type { Fact, Thing } from "./inventory";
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
export const WITH_STATES = ["sensor", "binary_sensor"];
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
const MEDIA = new Set([
  "movie",
  "movies",
  "film",
  "tv",
  "episode",
  "episodes",
  "video",
  "audio",
  "subtitle",
]);
export const isAboutMedia = ({ key }: Fact): boolean =>
  key.split("_").some((word) => MEDIA.has(word));

const isFault = (fact: Fact): boolean =>
  fact.domain === "binary_sensor" && fact.deviceClass === "problem";

/** A price for energy: the currency is any, but the carbon of a unit is no price. */
const isPriceOfEnergy = ({ unit }: Fact): boolean => /^(?!g|kg)[^\s/]+\/[kM]?Wh$/.test(unit);

/** What nobody has measured yet. */
export const EXPECTED = [
  ...["forecast", "forecasted", "estimate", "estimated", "expected", "predicted", "tomorrow"],
];
/** What says that a value is not that of now: of another time, expected, or of several times. */
export const OTHER_TIMES = [
  ...EXPECTED,
  ...["next", "remaining", "yesterday", "last", "previous", "prev"],
  ...["average", "avg", "mean", "median", "min", "max", "minimum", "maximum", "lowest", "highest"],
];
const OTHER_PRICES = [
  ...OTHER_TIMES,
  ...["low", "high", "off", "peak"],
  ...["feed", "export", "production", "returned", "sold", "selling"],
];
/** One reads the price of now before that of another hour or of what one sells. */
export const OTHER_PRICE = new RegExp(`(^|_)(${OTHER_PRICES.join("|")})(_|$)`);

export const SUN = ["solar", "pv", "photovoltaic", "photovoltaics"];
/** Mostly of the sun, but a meter says it of what it gives, and a heat pump of its heat. */
export const PRODUCTION = "production";
const SOLAR = [...SUN, PRODUCTION];
/** Whether it tells what the sun gives, which no socket or lamp does of itself. */
export const isOfSolar = ({ deviceClass, key, category }: Fact): boolean =>
  !category &&
  ["energy", "power"].includes(deviceClass) &&
  key.split("_").some((word) => SOLAR.includes(word));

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
  {
    field: "activity",
    name: "floors",
    fits: (fact, words) => fact.unit === "floors" || hasAny(words, "floors", "flights"),
  },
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
    // The timer and the sleep mode of a device are its own, whether or not anybody sleeps.
    fits: (_, words) => words.has("sleep") && !hasAny(words, "timer", "mode"),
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
      hasAny(words, "grid", "import", "export", "tariff", ...SOLAR),
  },
  { field: "energy", name: "price", fits: isPriceOfEnergy },
  { field: "energy", name: "power", fits: (fact) => fact.deviceClass === "power" },
  {
    field: "energy",
    name: "energy",
    fits: (fact) =>
      fact.deviceClass === "energy" && ["Wh", "kWh", "MWh", "GWh"].includes(fact.unit),
  },
  {
    field: "environment",
    name: "air",
    fits: (fact, words) =>
      AIR_CLASSES.includes(fact.deviceClass) ||
      words.has("aqi") ||
      (words.has("air") && words.has("quality")),
  },
  { field: "environment", name: "pollen", fits: (_, words) => words.has("pollen") },
  { field: "environment", name: "uv", fits: (_, words) => words.has("uv") },
  {
    field: "energy",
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

interface ServiceRule extends Meaning {
  domains?: string[];
  /** `all` is what the service tells besides, which says what a shared word is about. */
  fits: (fact: Fact, words: ReadonlySet<string>, all: readonly Fact[]) => boolean;
}

const LENGTHS = ["m", "cm", "mm", "ft", "in"];
const isAboutWeather = ({ key, deviceClass }: Fact): boolean =>
  ["precipitation", "precipitation_intensity", "wind_speed"].includes(deviceClass) ||
  hasAny(new Set(key.split("_")), "precipitation", "thunder");

/**
 * What only a service can mean, because a device in the home has the same classes and words for
 * itself: a detector warns of its own room, and a tank has a level of water.
 */
const SERVICE_RULES: ServiceRule[] = [
  {
    field: "environment",
    name: "warning",
    domains: ["binary_sensor"],
    fits: ({ deviceClass }) => deviceClass === "safety",
  },
  {
    field: "environment",
    name: "warning",
    fits: ({ deviceClass, unit, options }, words) =>
      hasAny(words, "warning", "warnings") && !deviceClass && !unit && options.length === 0,
  },
  {
    field: "environment",
    name: "water_level",
    fits: ({ unit }, words) =>
      ((words.has("water") && words.has("level")) || words.has("clearance")) &&
      LENGTHS.includes(unit),
  },
  {
    field: "environment",
    name: "weather",
    // A temperature alone can be that of a heating in the cloud.
    fits: (fact, _, all) =>
      isAboutWeather(fact) || (fact.deviceClass === "temperature" && all.some(isAboutWeather)),
  },
  {
    field: "energy",
    name: "consumption",
    fits: ({ deviceClass }) => ["gas", "water"].includes(deviceClass),
  },
  {
    field: "media",
    name: "library",
    // A tracker of code has issues as well, but none about a film.
    fits: (_, words, all) =>
      hasAny(words, "requests", "issues") && all.filter(isAboutMedia).length >= 2,
  },
];

function meaningOfService(fact: Fact, all: readonly Fact[]): Meaning | undefined {
  if (fact.category) return undefined;
  const words = new Set(fact.key.split("_"));
  const rule = SERVICE_RULES.find(
    ({ domains = MEASURING, fits }) => domains.includes(fact.domain) && fits(fact, words, all),
  );
  return rule && { field: rule.field, name: rule.name };
}

/** The meaning of what a device or a service tells; a service can mean more by the same words. */
export const meaningIn = (
  { isService, facts }: Pick<Thing, "isService" | "facts">,
  fact: Fact,
): Meaning | undefined =>
  (isService ? meaningOfService(fact, facts) : undefined) ?? meaningOf(fact);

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
 * "asleep" is enough, and it does not matter whether another field takes the value.
 */
export function speaksOfHealth(fact: Fact): boolean {
  if (!WITH_STATES.includes(fact.domain) || fact.category || isFault(fact)) return false;
  const words = new Set(fact.key.split("_"));
  return HEALTH_RULES.some(({ fits }) => fits(fact, words));
}

/** Whether people read such a value in everyday life; for sources without a field. */
export const isEveryday = (fact: Fact): boolean => EVERYDAY_CLASSES.includes(fact.deviceClass);
