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
    "pre_heat",
    "pre_heating",
    "cook",
    "cooking",
    "cooking_in_progress",
    "proofing",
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
    "building",
    "started",
    "in_progress",
    "in_operation",
    "processing",
    "wash",
    "washing",
    "rinse",
    "spin",
    "draining",
    "drain",
    "weighing",
    "brewing",
    "grinding",
    "baking",
    "roasting",
  ],
  paused: [
    "pause",
    "paused",
    "user_paused",
    "pausing",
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
    "waiting",
    "reserved",
    "scheduled",
    "delayed",
    "delayed_start",
    "delay_start",
    "scheduled_start",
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
    "end_of_cycle",
    "ended",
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
    "alarm",
    "fault",
  ],
  off: [
    "off",
    "power_off",
    "idle",
    "inactive",
    "ready",
    "ready_to_start",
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

/**
 * Running for a device that is known to have a program. Alone they say little: a heat pump heats and
 * an inverter is active as well.
 */
const VAGUE_RUNNING = [
  "active",
  "busy",
  "cooling",
  "heating",
  "heating_up",
  "warming",
  "warming_up",
  "keep_warm",
  "keeping_warm",
];
/** What a program is about, in words such as `cooking_end` or `wash_cycle_complete`. */
const ACTIVITY =
  /^(?:program|cycle|wash|washing|rinse|spin|dry|drying|cook|cooking|bake|baking|brew|brewing|print|printing|job)(?:_(?:program|cycle|job))?_(.+)$/;
/** What follows such a word and says how far it is. */
const COURSE = ["running", "paused", "finished", "stopped"] as const;

export type TimeMeaning = "remaining" | "end";

const TIMES: Record<TimeMeaning, string[]> = {
  remaining: ["remaining", "remain", "left"],
  end: ["finish", "completion", "end", "eta"],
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

/** What is used up and refilled. Its level in percent is what is left, unless the key says else. */
const CONSUMABLE =
  /(^|_)(ink|toner|cartridge|salt|rinse_?aid|detergent|softener|power_?disk|twin_dos|food_(level|container|storage|low|empty)|low_food|pellets?|rinse_agent|(coffee|milk|clean|clean_water|water)_(container|tank|box|level)|clean_fluid)(_|$)/;
/** Containers that fill up. */
const WASTE =
  /(^|_)(waste|dirty|used_water|dust)_(\w+_)?(box|bin|tank|container|tray|level)(_|$)|(^|_)(dustbin|bin|waste)(_|$)/;
/** What a printer lacks, beside its ink. */
const PAPER = /(^|_)paper(_|$)/;
/** A tank that heats or stores, whose level is no supply of a device. */
const OTHER_TANK = /(^|_)(hot|heating|rain|rainwater|fuel|oil|gas)(_|$)/;
/** Printers call each ink by its colour. */
const INK_COLORS = ["black", "cyan", "magenta", "yellow"];

const CONDITIONS = {
  fine: ["good", "ok", "normal", "off", "sufficient"],
  due: ["buy", "change", "replace", "low", "empty", "missing", "present", "problem", "dirty"],
};

const COOLER =
  /(^|_)(fridge|freezer|refrigerator|ice_?maker|super_?(cool|cooling|freeze|freezing|frost))(_|$)/;
/** A device with such a part runs as long as it is cold. */
const HEATING =
  /(^|_)(heat_?pump|compressor|dhw|defrost|defrosting|brine|legionella|heating_circuit|supply_air)(_|$)/;
const ENERGY_STORES = ["battery", "charge", "charging", "charger", "backup"];
/** Also words for the states of a container or a virtual machine. */
const COMPUTER_WORDS = [
  "cpu",
  "processor",
  "memory",
  "ram",
  "swap",
  "container",
  "disk",
  "snapshot",
  "restarting",
  "suspend",
  "suspended",
  "hibernate",
  "migrate",
  "exited",
  "dead",
  "download",
  "upload",
  "queue",
];

/** Without months: their unit `m` is also that of metres. */
export const TIME_UNITS = ["s", "min", "h", "d", "w"];

const stateOf = new Map<string, ProgramState>([
  ...VAGUE_RUNNING.map((word) => [word, "running"] as const),
  ...(Object.entries(PROGRAM_STATES) as [ProgramState, string[]][]).flatMap(([meaning, words]) =>
    words.map((word) => [word, meaning] as const),
  ),
]);

/** Some integrations write `Delayed start` or `pre-heating`. */
const plain = (word: string): string => word.toLowerCase().replace(/[^a-z0-9]+/g, "_");

export function programState(word: string): ProgramState | undefined {
  const own = plain(word);
  const known = stateOf.get(own);
  if (known) return known;
  const course = ACTIVITY.exec(own)?.[1];
  const meaning = course === undefined ? undefined : stateOf.get(course);
  return COURSE.find((state) => state === meaning) ?? (meaning === "off" ? "off" : undefined);
}

/** Whether a word for running is one that only a program has. */
export const startsProgram = (word: string): boolean =>
  programState(word) === "running" && !VAGUE_RUNNING.includes(plain(word));

/** What something does that is no work: it goes somewhere, is charged or is not ready. */
const NO_WORK =
  /(^|_)((dis|re)?charging|waiting|pausing|stopping|shutting|sleeping|returning|homing|mapping|connecting|updating|initializing|booting|downloading|seeding|setting|missing|warning)(_|$)/;
/** Runs, without a word for what it does. */
const PLAIN_RUNNING =
  /^(running|run|in_use|working|starting|ending|started|in_progress|in_operation|processing)$/;
/** What only a machine in a kitchen or a laundry does. */
const HOUSEWORK =
  /(^|_)(cook|bake|brew|roast|rinse|spin|cooking|baking|brewing|roasting|rinsing|spinning)(_|$)/;

/**
 * Whether a word says that something works. Makers name what their machine does as they like, but
 * nearly all of them with such a form: `ironing`, `self_clean_dehydrating`.
 */
const soundsActive = (word: string): boolean =>
  /(^|_)[a-z]{3,}ing(_|$)/.test(plain(word)) && !NO_WORK.test(plain(word));

/** What a word means for a machine that is known to be one; there, one that is unknown counts. */
export const machineState = (word: string): ProgramState | undefined =>
  programState(word) ?? (soundsActive(word) ? "running" : undefined);

/** Whether a word names a work that comes to an end, and not only that something is on. */
export const namesWork = (word: string): boolean =>
  programState(word) === undefined
    ? soundsActive(word)
    : startsProgram(word) && !PLAIN_RUNNING.test(plain(word));
export const namesHousework = (word: string): boolean =>
  HOUSEWORK.test(plain(word)) && machineState(word) === "running";

const hasWord = (key: string, words: string[]): boolean =>
  key.split("_").some((word) => words.includes(word));

export function timeMeaning(key: string): TimeMeaning | undefined {
  if (hasWord(key, [PAST])) return undefined;
  if (hasWord(key, TIMES.remaining)) return "remaining";
  return hasWord(key, TIMES.end) ? "end" : undefined;
}

export const namesWearPart = (key: string): boolean => hasWord(key, LEVELS.parts);

/** A supply, a container for waste, or what a printer lacks. */
export const namesConsumable = (key: string): boolean =>
  (CONSUMABLE.test(key) && !OTHER_TANK.test(key)) || WASTE.test(key) || PAPER.test(key);

export const namesCooler = (key: string): boolean => COOLER.test(key);
export const namesHeating = (key: string): boolean => HEATING.test(key);
export const namesEnergyStore = (key: string): boolean => hasWord(key, ENERGY_STORES);
export const namesComputer = (key: string): boolean => hasWord(key, COMPUTER_WORDS);

/** What a word says of a part or a supply. */
export function conditionOf(word: string): "fine" | "due" | undefined {
  const own = plain(word);
  if (CONDITIONS.fine.includes(own)) return "fine";
  return CONDITIONS.due.includes(own) ? "due" : undefined;
}

/** The part a key is about, without what it says of it: `main_brush` for `main_brush_time_left`. */
export const partNamed = (key: string): string =>
  key
    .split("_")
    .filter((word) => !NO_PART.includes(word))
    .join("_") || key;

/** `black_level`, but not `black_pages_printed`. */
const namesInk = (key: string): boolean =>
  hasWord(key, INK_COLORS) && hasWord(key, ["level", "remaining", "left"]);

/** Undefined when the key names no part that wears out. */
export function levelMeaning(key: string, unit: string): LevelMeaning | undefined {
  const isPercent = unit === "%";
  if (!isPercent && !TIME_UNITS.includes(unit)) return undefined;
  const isSupply = namesConsumable(key) || (isPercent && namesInk(key));
  if (!(namesWearPart(key) || isSupply) || hasWord(key, LEVELS.care)) return undefined;
  if (hasWord(key, LEVELS.used)) return "used";
  if (isPercent && WASTE.test(key)) return "used";
  if (hasWord(key, LEVELS.left)) return "left";
  if (isSupply) return isPercent ? "left" : undefined;
  return isPercent && hasWord(key, LEVELS.leftInPercent) ? "left" : "unclear";
}
