/**
 * The meaning of states and keys. Integrations choose them in English, and they are the same in
 * every language. What is missing here is unknown and never guessed.
 */
export type ProgramState = "running" | "paused" | "waiting" | "finished" | "stopped" | "off";

const PROGRAM_STATES: Record<ProgramState, string[]> = {
  running: [
    "running",
    "run",
    "in_use",
    "working",
    "starting",
    "ending",
    "running_maincycle",
    "running_postcycle",
    "smart_grid_run",
    "autocleaning",
    "cycle_filling",
    "cycle_rinsing",
    "cycle_sensing",
    "cycle_soaking",
    "cycle_spinning",
    "cycle_washing",
    "add_drain",
    "detecting",
    "checking_turbidity",
    "dispensing",
    "prewash",
    "soaking",
    "rinsing",
    "softening",
    "spinning",
    "drying",
    "end_cooling",
    "night_dry",
    "shoes_module",
    "cleaning",
    "refreshing",
    "stay",
    "steam",
    "steam_softening",
    "sterilize",
    // The program is over, but the drum still turns.
    "anti_wrinkle",
    "wrinkle_care",
    "preheat",
    "preheating",
    "cook",
    "cooking",
    "cooking_in_progress",
    "proofing",
    "cooling",
    "cool_down",
    "temperature_stabilization",
    "melting",
    "extracting_capsule",
    "carbonation",
    "prepareing_fermentation", // sic, from lg_thinq
    "during_fermentation",
    "during_aging",
    "prepare",
    "printing",
  ],
  paused: [
    "pause",
    "paused",
    "user_paused",
    "delay_paused",
    "smart_grid_pause",
    "rinse_hold",
    "actionrequired",
    "attention",
  ],
  waiting: [
    "delay_wait",
    "delay_countdown",
    "delayedstart",
    "smart_delay",
    "waiting_to_start",
    "reserved",
  ],
  finished: [
    "finished",
    "finish",
    "complete",
    "completed",
    "done",
    "end",
    "program_ended",
    "running_end",
    "cook_complete",
    "cleaning_is_done",
    "clean",
  ],
  stopped: [
    "interrupted",
    "program_interrupted",
    "force_stopped",
    "aborting",
    "aborted",
    "cancel",
    "cancelled",
    "failure",
    "failed",
    "error",
    "exception",
    "hard_stop_or_error",
    "as_pop_up",
    "power_failure",
    "power_fail",
  ],
  off: [
    "off",
    "power_off",
    "idle",
    "inactive",
    "ready",
    "standby",
    "sleep",
    "initial",
    "initializing",
    "system_initialize",
    "setting",
    "programmed",
    // Machines of smartthings rest in this state; it is no fault.
    "stop",
    "stopped",
  ],
};

export type TimeMeaning = "remaining" | "end";

const TIMES: Record<TimeMeaning, string[]> = {
  remaining: ["remaining", "remain", "left"],
  end: ["finish", "completion", "end"],
};
/** Such a time is over: `last_cycle_end`. */
const PAST = "last";

export type LevelMeaning = "left" | "used" | "unclear";

const LEVELS = {
  parts: [
    "filter",
    "brush",
    "ink",
    "toner",
    "cartridge",
    "marker",
    "drum",
    "belt",
    "fuser",
    "blade",
    "bag",
    "strainer",
    "mop",
    "roller",
  ],
  /** What happens to a part, such as `mop_drying_remaining_time`, is no wear. */
  care: ["drying"],
  left: ["left", "remaining", "remain", "marker"],
  /** Only a percentage of life is what is left; in hours, some count up. */
  leftInPercent: ["life"],
  used: ["used", "usage", "saturation"],
  /** Say how a level is measured, not of what. */
  measure: [
    "life",
    "lifetime",
    "lifespan",
    "time",
    "hour",
    "hours",
    "day",
    "days",
    "minutes",
    "percent",
    "percentage",
    "level",
  ],
};
const NO_PART = [...LEVELS.left, ...LEVELS.used, ...LEVELS.measure].filter(
  (word) => !LEVELS.parts.includes(word),
);

/** Without months: their unit `m` is also that of metres. */
export const TIME_UNITS = ["s", "min", "h", "d", "w"];

const stateOf = new Map(
  (Object.entries(PROGRAM_STATES) as [ProgramState, string[]][]).flatMap(([meaning, words]) =>
    words.map((word) => [word, meaning] as const),
  ),
);

export const programState = (word: string): ProgramState | undefined => stateOf.get(word);

const hasWord = (key: string, words: string[]): boolean =>
  key.split("_").some((word) => words.includes(word));

export function timeMeaning(key: string): TimeMeaning | undefined {
  if (hasWord(key, [PAST])) return undefined;
  if (hasWord(key, TIMES.remaining)) return "remaining";
  return hasWord(key, TIMES.end) ? "end" : undefined;
}

export const namesWearPart = (key: string): boolean => hasWord(key, LEVELS.parts);

/** The part a key is about, without what it says of it: `main_brush` for `main_brush_time_left`. */
export const partNamed = (key: string): string =>
  key
    .split("_")
    .filter((word) => !NO_PART.includes(word))
    .join("_") || key;

/** Undefined when the key names no part that wears out. */
export function levelMeaning(key: string, unit: string): LevelMeaning | undefined {
  const isPercent = unit === "%";
  if (!isPercent && !TIME_UNITS.includes(unit)) return undefined;
  if (!namesWearPart(key) || hasWord(key, LEVELS.care)) return undefined;
  if (hasWord(key, LEVELS.left)) return "left";
  if (hasWord(key, LEVELS.used)) return "used";
  return isPercent && hasWord(key, LEVELS.leftInPercent) ? "left" : "unclear";
}
