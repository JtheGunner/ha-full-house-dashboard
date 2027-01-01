/**
 * Finds machines that run a program, such as a washing machine, an oven or a 3D printer. Told by
 * kind, class, unit, options and the words of the keys.
 */
import { appliancePreset } from "./appliance-preset";
import type { Fact } from "./inventory";
import { levelOf } from "./wear";
import {
  namesComputer,
  namesConsumable,
  namesCooler,
  namesEnergyStore,
  namesHeating,
  namesWearPart,
  programState,
  startsProgram,
  TIME_UNITS,
  timeMeaning,
} from "./words";

/** The entities of a machine, by what they say about its program. */
export interface ProgramParts {
  state: string;
  /** Says only whether it runs, for a state whose words are not known. */
  running?: string;
  remaining?: string;
  end?: string;
  progress?: string;
  program?: string;
  phase?: string;
  pause?: string;
  resume?: string;
  unload?: string;
  maintenance?: string;
}

export interface ProgramFound {
  program: ProgramParts;
  /** Whether something beside the state says that it runs programs; else only the user knows. */
  isSure: boolean;
  /** Whether it is probably something else, so that it is no question either. */
  isUnlikely: boolean;
}

export const CLEANING_DOMAINS = ["vacuum", "lawn_mower"];
const DATA_CLASSES = ["data_size", "data_rate"];
/** Devices that run as long as they are on, unlike a machine that is done at some time. */
const LASTING_DOMAINS = [
  "climate",
  "water_heater",
  "fan",
  "humidifier",
  "media_player",
  "camera",
  "cover",
];

/** `washer_program`, `program_id` and `cycle_name`, but not `program_finished` or `program_type`. */
const PROGRAM_KEY = /(^|_)(program|programme|cycle|course|recipe)(_id|_name|_selection)?$/;
/** What a machine does at the moment. It goes on saying so while the machine is paused. */
const PHASE_KEY = /(^|_)(phase|stage|job_state)(_|$)/;
/** What a sensor is called that says in free words what the device does. */
const STATE_KEY = /(^|_)(state|status|phase|stage)$/;

/** Of several with the same meaning, the shortest key is that of the whole device, not of a part. */
const shortestKey = (facts: Fact[]): Fact | undefined =>
  facts.reduce<Fact | undefined>(
    (best, fact) => (best && best.key.length <= fact.key.length ? best : fact),
    undefined,
  );

const hasWord =
  (...words: string[]) =>
  ({ key }: Fact): boolean =>
    key.split("_").some((word) => words.includes(word));

const isMain = ({ category }: Fact): boolean => !category;
const isDuration = ({ deviceClass, unit }: Fact): boolean =>
  deviceClass === "duration" || (deviceClass === "" && TIME_UNITS.includes(unit));
const isTimestamp = ({ deviceClass }: Fact): boolean => deviceClass === "timestamp";
const isWord = ({ deviceClass, unit }: Fact): boolean =>
  unit === "" && ["", "enum"].includes(deviceClass);

/** Whether the device keeps food cold. Its zones are no rooms, and it never comes to an end. */
export const isCooler = (facts: Pick<Fact, "key">[]): boolean =>
  facts.some(({ key }) => namesCooler(key));

const knownWords = ({ options }: Fact): number =>
  options.filter((option) => programState(option)).length;

/** How clearly the words of a sensor are those of a program. */
function clarityOf({ domain, deviceClass, options }: Fact): "clear" | "vague" | undefined {
  if (domain !== "sensor" || deviceClass !== "enum") return undefined;
  const states = new Set(options.map(programState));
  if (!states.has("running")) return undefined;
  const hasBreak = (["finished", "paused", "waiting"] as const).some((state) => states.has(state));
  if (hasBreak && options.some(startsProgram)) return "clear";
  return hasBreak || states.has("off") ? "vague" : undefined;
}

/** The state whose values say the most. That of the phase counts only where there is no other. */
function bestState(all: Fact[]): Fact | undefined {
  const whole = all.filter(({ key }) => !PHASE_KEY.test(key));
  const candidates = whole.length > 0 ? whole : all;
  const most = Math.max(...candidates.map(knownWords));
  return shortestKey(candidates.filter((fact) => knownWords(fact) === most));
}

/**
 * Whether the integration that tells the state also measures amounts of data or data rates, so that
 * the device is a computer. A router adds what a washing machine transfers to the device of the
 * machine, which says nothing about it.
 */
const isComputer = (facts: Fact[], state: Fact): boolean =>
  facts.some(
    ({ domain, deviceClass, platform }) =>
      domain === "sensor" && DATA_CLASSES.includes(deviceClass) && platform === state.platform,
  );

/** What a machine has beside its state, whatever that is. */
function partsBeside(facts: Fact[], state: Fact): Omit<ProgramParts, "state"> {
  // What is left of a filter is no remaining time of the program.
  const sensors = facts.filter(
    (fact) => fact.domain === "sensor" && fact !== state && !levelOf(fact),
  );
  const buttons = facts.filter(({ domain }) => domain === "button");
  const find = (from: Fact[], matches: (fact: Fact) => boolean): string | undefined =>
    shortestKey(from.filter(matches))?.id;
  // The class says how the time is given, whatever the key calls it: lg_thinq has a point in time
  // under the key `remain`. How long a battery lasts is no time of a program.
  const times = sensors.filter(
    ({ key }) =>
      timeMeaning(key) && !namesWearPart(key) && !namesConsumable(key) && !namesEnergyStore(key),
  );
  return {
    remaining: find(times, isDuration),
    end: find(times, isTimestamp),
    progress: find(
      sensors.filter(({ unit }) => unit === "%"),
      hasWord("progress"),
    ),
    program: find(
      facts.filter(
        (fact) => fact !== state && ["sensor", "select"].includes(fact.domain) && isWord(fact),
      ),
      ({ key }) => PROGRAM_KEY.test(key),
    ),
    phase: find(sensors, (fact) => PHASE_KEY.test(fact.key) && isWord(fact)),
    pause: find(buttons, hasWord("pause")),
    resume: find(buttons, hasWord("resume")),
  };
}

const tellsTime = ({ remaining, end, progress }: Omit<ProgramParts, "state">): boolean =>
  Boolean(remaining ?? end ?? progress);

/** Whether it can be started and stopped by buttons, and is no virtual machine or container. */
function isOperated(facts: Fact[], state: Fact): boolean {
  if (facts.some(({ key }) => namesComputer(key)) || state.options.some(namesComputer))
    return false;
  const buttons = facts.filter((fact) => fact.domain === "button" && isMain(fact));
  const has = (...words: string[]): boolean => buttons.some(hasWord(...words));
  if (has("restart", "reboot", "shutdown") || buttons.some(isRestart)) return false;
  return has("pause") || (has("start") && has("stop"));
}

const isRestart = ({ deviceClass }: Fact): boolean => deviceClass === "restart";

/** A time without a key; what it means is unknown, but what only runs on has none. */
const hasNamelessTime = (facts: Fact[], state: Fact): boolean =>
  facts.some(
    (fact) =>
      fact.domain === "sensor" &&
      fact.key === "" &&
      isMain(fact) &&
      fact.platform === state.platform &&
      (isDuration(fact) || isTimestamp(fact)),
  );

/** The machine that the entities of a device form, or nothing when they do not look like one. */
export function programIn(facts: Fact[]): ProgramFound | undefined {
  if (facts.some(({ domain }) => CLEANING_DOMAINS.includes(domain))) return undefined;
  return programByWords(facts) ?? programByRunning(facts);
}

function programByWords(facts: Fact[]): ProgramFound | undefined {
  const clear = bestState(facts.filter((fact) => clarityOf(fact) === "clear"));
  const state = clear ?? bestState(facts.filter((fact) => clarityOf(fact) === "vague"));
  if (!state) return undefined;
  const parts = partsBeside(facts, state);
  const isLasting = facts.some((fact) => LASTING_DOMAINS.includes(fact.domain) && isMain(fact));
  const hasProgram = Boolean(parts.program ?? parts.phase);
  // A hood, a fridge, a heat pump or a car is running and waiting as well.
  const isUnlikely =
    isLasting ||
    isCooler(facts) ||
    facts.some(({ key }) => namesHeating(key)) ||
    isComputer(facts, state) ||
    isRechargeable(facts, state);
  const result = (isSure: boolean): ProgramFound => ({
    program: withExtras(facts, state, parts),
    isSure,
    isUnlikely,
  });
  if (!clear) {
    const hasBreak = state.options.some((option) =>
      ["finished", "paused"].includes(programState(option) ?? ""),
    );
    const isSure = !isUnlikely && (hasProgram || (hasBreak && tellsTime(parts)));
    return isSure ? result(true) : undefined;
  }
  if (tellsTime(parts)) return result(true);
  return result(
    !isUnlikely && (hasProgram || isOperated(facts, state) || hasNamelessTime(facts, state)),
  );
}

/** A car or a robot, whose state is that of its battery. */
const isRechargeable = (facts: Fact[], { options }: Fact): boolean =>
  options.includes("charging") && facts.some(({ deviceClass }) => deviceClass === "battery");

/** A machine whose state has no fixed words: it says that it runs, and when it is done. */
function programByRunning(facts: Fact[]): ProgramFound | undefined {
  const main = facts.filter(isMain);
  if (isCooler(facts) || main.some(({ domain }) => LASTING_DOMAINS.includes(domain)))
    return undefined;
  if (facts.some(({ deviceClass }) => [...DATA_CLASSES, "battery"].includes(deviceClass)))
    return undefined;
  const running = main.filter(
    ({ domain, deviceClass }) => domain === "binary_sensor" && deviceClass === "running",
  );
  const told = shortestKey(
    main.filter(
      (fact) =>
        fact.domain === "sensor" &&
        isWord(fact) &&
        fact.options.length === 0 &&
        STATE_KEY.test(fact.key),
    ),
  );
  // Several that run are the pumps of something larger.
  if (running.length > 1) return undefined;
  const [runs] = running;
  const state = told ?? runs;
  if (!state) return undefined;
  const parts = partsBeside(facts, state);
  const isSure =
    tellsTime(parts) &&
    Boolean(runs ?? parts.pause ?? parts.program ?? parts.phase ?? (parts.progress && parts.end));
  if (!isSure) return undefined;
  const program = withExtras(facts, state, parts);
  return {
    program: told && runs ? { ...program, running: runs.id } : program,
    isSure,
    isUnlikely: false,
  };
}

const withExtras = (
  facts: Fact[],
  state: Fact,
  parts: Omit<ProgramParts, "state">,
): ProgramParts => ({ state: state.id, ...parts, ...appliancePreset({ facts }) });
