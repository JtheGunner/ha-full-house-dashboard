import { purifierPartResets } from "../air-purifier-preset";
import { entityIdSet, type TopicsConfig } from "../config";
import { DANGER_CLASSES, LEADING_DOMAINS, OPENING_CLASSES } from "../home-model";
import { vacuumPartResets } from "../vacuum-preset";
import { appliancePreset } from "./appliance-preset";
import type { Fact, Inventory, Thing } from "./inventory";
import {
  levelMeaning,
  namesWearPart,
  programState,
  TIME_UNITS,
  timeMeaning,
  type LevelMeaning,
} from "./words";

/** What something can do for the people in the home. */
export type AbilityName =
  | "program"
  | "cleans"
  | "wears"
  | "opens"
  | "guards"
  | "danger"
  | "care"
  | "events"
  | "tasks"
  | "person";

/** The entities of a machine, by what they say about its program. */
export interface ProgramParts {
  state: string;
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

export interface WearPart {
  sensor: string;
  /** Whether the value is what is used up, not what is left. A used time does not tell when it is due. */
  isUsed: boolean;
  /** Whether only the user could tell how to read the value. */
  isAnswered?: boolean;
  reset?: string;
}

export interface Found {
  ability: AbilityName;
  thing: Thing;
  entities: string[];
  program?: ProgramParts;
  parts?: WearPart[];
  /** What the user had to answer for this; each part that wears out says so itself. */
  asked?: Question;
}

export type Question = "left_or_used" | "part_of_building" | "is_program";

/** An ability that was found only in part, with the question that would settle it. */
export interface Doubt {
  thing: Thing;
  entity: string;
  question: Question;
}

/**
 * What the user said about doubts: `show` settles one, `used` also says how to read a level.
 * `leave_out` wins over `show`, so such a doubt stays one.
 */
export type Answers = Pick<TopicsConfig, "show" | "used" | "leave_out">;

interface AnsweredIds {
  leftOut: ReadonlySet<string>;
  shown: ReadonlySet<string>;
  used: ReadonlySet<string>;
}

interface Findings {
  found: Omit<Found, "thing">[];
  doubts: Omit<Doubt, "thing">[];
}

const CLEANING_DOMAINS = ["vacuum", "lawn_mower"];
const DATA_CLASSES = ["data_size", "data_rate"];
/** Abilities that the kind of an entity says alone. */
const DOMAIN_ABILITIES: { ability: AbilityName; domains: string[] }[] = [
  { ability: "cleans", domains: CLEANING_DOMAINS },
  { ability: "guards", domains: ["alarm_control_panel"] },
  { ability: "care", domains: ["plant"] },
  { ability: "events", domains: ["calendar"] },
  { ability: "tasks", domains: ["todo"] },
  { ability: "person", domains: ["person"] },
];
/** Leading kinds that a door can have itself, such as a lock with a camera or a gate with a light. */
const DOOR_DOMAINS = ["lock", "cover", "light", "camera", "media_player"];
/** Covers that close the building; a blind or an awning does not. */
const BUILDING_COVERS = ["garage", "gate", "door", "window"];
/** What a contact may report besides, without being part of something larger. */
const SURROUNDINGS = [
  ...OPENING_CLASSES,
  ...DANGER_CLASSES,
  "battery",
  "temperature",
  "humidity",
  "absolute_humidity",
  "illuminance",
  "light",
  "atmospheric_pressure",
  "carbon_dioxide",
  "motion",
  "occupancy",
  "presence",
  "vibration",
  "tamper",
  "connectivity",
  "signal_strength",
];

/** `washer_program` and `program_id`, but not `program_finished` or `program_type`. */
const PROGRAM_KEY = /(^|_)program(_id|_name)?$/;
/** What a machine does at the moment. It goes on saying so while the machine is paused. */
const PHASE_KEY = /(^|_)(phase|stage|job_state)(_|$)/;

export function understand(
  inventory: Inventory,
  answers: Answers = {},
): { found: Found[]; doubts: Doubt[] } {
  const leftOut = entityIdSet(answers.leave_out);
  const ids = {
    leftOut,
    shown: new Set([...entityIdSet(answers.show)].filter((id) => !leftOut.has(id))),
    used: entityIdSet(answers.used),
  };
  const found: Found[] = [];
  const doubts: Doubt[] = [];
  for (const thing of inventory.things) {
    const program = programOf(thing, ids);
    const isMachine = program.found.length > 0;
    for (const findings of [
      program,
      simpleAbilities(thing),
      ...(isMachine ? [] : [openingsOf(thing, ids)]),
      wearOf(thing, ids),
    ]) {
      found.push(...findings.found.map((entry) => ({ ...entry, thing })));
      doubts.push(...findings.doubts.map((entry) => ({ ...entry, thing })));
    }
  }
  return { found, doubts };
}

const nothing = (): Findings => ({ found: [], doubts: [] });
const idsOf = (facts: Fact[]): string[] => facts.map(({ id }) => id);

function simpleAbilities({ facts }: Thing): Findings {
  const main = facts.filter(({ category }) => !category);
  const danger = main.filter(
    ({ domain, deviceClass }) => domain === "binary_sensor" && DANGER_CLASSES.includes(deviceClass),
  );
  const found = DOMAIN_ABILITIES.map(({ ability, domains }) => ({
    ability,
    entities: idsOf(main.filter(({ domain }) => domains.includes(domain))),
  }));
  return {
    found: [...found, { ability: "danger" as const, entities: idsOf(danger) }].filter(
      ({ entities }) => entities.length > 0,
    ),
    doubts: [],
  };
}

/** Of several with the same meaning, the shortest key is that of the whole device, not of a part. */
const shortestKey = (facts: Fact[]): Fact | undefined =>
  facts.reduce<Fact | undefined>(
    (best, fact) => (best && best.key.length <= fact.key.length ? best : fact),
    undefined,
  );

const hasWord =
  (word: string) =>
  ({ key }: Fact): boolean =>
    key.split("_").includes(word);

const knownWords = ({ options }: Fact): number =>
  options.filter((option) => programState(option)).length;

function tellsProgram({ domain, deviceClass, options }: Fact): boolean {
  if (domain !== "sensor" || deviceClass !== "enum") return false;
  const states = new Set(options.map(programState));
  return (
    states.has("running") &&
    (states.has("finished") || states.has("paused") || states.has("waiting"))
  );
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

/** The state whose values say the most. That of the phase counts only where there is no other. */
function programStateOf(facts: Fact[]): Fact | undefined {
  const all = facts.filter(tellsProgram);
  const whole = all.filter(({ key }) => !PHASE_KEY.test(key));
  const candidates = whole.length > 0 ? whole : all;
  const most = Math.max(...candidates.map(knownWords));
  return shortestKey(candidates.filter((fact) => knownWords(fact) === most));
}

function programOf(thing: Thing, { leftOut, shown }: AnsweredIds): Findings {
  const { facts } = thing;
  if (facts.some(({ domain }) => CLEANING_DOMAINS.includes(domain))) return nothing();
  const state = programStateOf(facts);
  if (!state) return nothing();

  // What is left of a filter is no remaining time of the program.
  const sensors = facts.filter(
    (fact) => fact.domain === "sensor" && fact !== state && !levelOf(fact),
  );
  const buttons = facts.filter(({ domain }) => domain === "button");
  const find = (from: Fact[], matches: (fact: Fact) => boolean): string | undefined =>
    shortestKey(from.filter(matches))?.id;

  // The class says how the time is given, whatever the key calls it: lg_thinq has a point in time
  // under the key `remain`.
  const times = sensors.filter(({ key }) => timeMeaning(key) && !namesWearPart(key));
  const remaining = find(times, isDuration);
  const end = find(times, ({ deviceClass }) => deviceClass === "timestamp");
  const progress = find(
    sensors.filter(({ unit }) => unit === "%"),
    hasWord("progress"),
  );
  const isAsked = !remaining && !end && !progress;
  // What the user left out stays a doubt, so that it can be brought back.
  if (isAsked && !shown.has(state.id) && !leftOut.has(state.id) && isComputer(facts, state))
    return nothing();
  if (isAsked && !shown.has(state.id))
    return { found: [], doubts: [{ entity: state.id, question: "is_program" }] };

  const program: ProgramParts = {
    state: state.id,
    remaining,
    end,
    progress,
    program: find(
      facts.filter((fact) => fact !== state && ["sensor", "select"].includes(fact.domain)),
      ({ key }) => PROGRAM_KEY.test(key),
    ),
    phase: find(
      sensors,
      ({ key, deviceClass, unit }) =>
        PHASE_KEY.test(key) && unit === "" && ["", "enum"].includes(deviceClass),
    ),
    pause: find(buttons, hasWord("pause")),
    resume: find(buttons, hasWord("resume")),
    ...appliancePreset(thing),
  };
  const entities = Object.values(program).filter((id: string | undefined) => id !== undefined);
  return {
    found: [
      { ability: "program", entities, program, ...(isAsked && { asked: "is_program" as const }) },
    ],
    doubts: [],
  };
}

const isDuration = ({ deviceClass, unit }: Fact): boolean =>
  deviceClass === "duration" || (deviceClass === "" && TIME_UNITS.includes(unit));

function openingsOf({ facts }: Thing, { shown }: AnsweredIds): Findings {
  const main = facts.filter(({ category }) => !category);
  // The lock or window contact of a thermostat or a car is a function of that device.
  if (main.some(({ domain }) => LEADING_DOMAINS.includes(domain) && !DOOR_DOMAINS.includes(domain)))
    return nothing();
  const contacts = main.filter(
    ({ domain, deviceClass }) =>
      domain === "binary_sensor" && OPENING_CLASSES.includes(deviceClass),
  );
  const locksAndCovers = main.filter(
    (fact) =>
      (fact.domain === "lock" && !isChildLock(fact)) ||
      (fact.domain === "cover" && BUILDING_COVERS.includes(fact.deviceClass)),
  );
  const opens = (entities: Fact[]): Findings => ({
    found: [{ ability: "opens", entities: idsOf(entities) }],
    doubts: [],
  });
  // A door that stands open with its bolt out must not count as closed, so both stay together.
  if (locksAndCovers.length > 0) return opens([...locksAndCovers, ...contacts]);
  if (contacts.length === 0) return nothing();
  // On a blind or a camera, a contact is a function of the device as well. A lock that is left here
  // is a child lock and says nothing about the device.
  if (main.some(({ domain }) => domain !== "lock" && LEADING_DOMAINS.includes(domain)))
    return nothing();
  if (main.every(isOfSurroundings)) return opens(contacts);
  const confirmed = contacts.filter(({ id }) => shown.has(id));
  return {
    found:
      confirmed.length > 0
        ? [{ ability: "opens", entities: idsOf(confirmed), asked: "part_of_building" }]
        : [],
    doubts: contacts
      .filter(({ id }) => !shown.has(id))
      .map(({ id }) => ({ entity: id, question: "part_of_building" })),
  };
}

/** It locks the controls of a device, not a door. */
const isChildLock = hasWord("child");

const isOfSurroundings = ({ domain, deviceClass }: Fact): boolean =>
  (domain === "sensor" || domain === "binary_sensor") && SURROUNDINGS.includes(deviceClass);

function wearOf({ facts }: Thing, { shown, used }: AnsweredIds): Findings {
  const parts: WearPart[] = [];
  const doubts: Findings["doubts"] = [];
  for (const fact of facts) {
    const level = levelOf(fact);
    if (!level) continue;
    const { meaning, resets } = level;
    const isUsed = meaning === "used" || used.has(fact.id);
    if (meaning === "unclear" && !isUsed && !shown.has(fact.id)) {
      doubts.push({ entity: fact.id, question: "left_or_used" });
      continue;
    }
    const reset = facts.find(({ domain, key }) => domain === "button" && resets?.includes(key))?.id;
    parts.push({
      sensor: fact.id,
      isUsed,
      reset,
      ...(meaning === "unclear" && { isAnswered: true }),
    });
  }
  if (parts.length === 0) return { found: [], doubts };
  return {
    found: [{ ability: "wears", entities: parts.map(({ sensor }) => sensor), parts }],
    doubts,
  };
}

/** What a sensor says about a part that wears out, or nothing when it names none. */
function levelOf(fact: Fact): { meaning: LevelMeaning; resets?: string[] } | undefined {
  if (!isLevel(fact)) return undefined;
  const resets = vacuumPartResets(fact.key) ?? purifierPartResets(fact.key);
  // The presets know only sensors for what is left.
  const meaning = resets ? "left" : levelMeaning(fact.key, fact.unit);
  return meaning && { meaning, resets };
}

/** Other classes, such as the battery of a brush, are no level of a part. */
const isLevel = ({ domain, deviceClass, unit }: Fact): boolean =>
  domain === "sensor" &&
  (deviceClass === "" || deviceClass === "duration") &&
  (unit === "%" || TIME_UNITS.includes(unit));
