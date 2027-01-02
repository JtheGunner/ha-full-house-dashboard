import { entityIdSet, type TopicsConfig } from "../config";
import { DANGER_CLASSES, LEADING_DOMAINS, OPENING_CLASSES } from "../home-model";
import type { Fact, Inventory, Thing } from "./inventory";
import { CLEANING_DOMAINS, isCooler, programIn, type ProgramParts } from "./program";
import { trackedKindOf } from "./tracked";
import { levelOf } from "./wear";

export type { ProgramParts } from "./program";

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
  | "collection"
  | "departure"
  | "person";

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
  /** Sensors beside a date that say more about it: what is fetched, or the line and where it goes. */
  about?: string[];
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

function programOf({ facts }: Thing, { leftOut, shown }: AnsweredIds): Findings {
  const result = programIn(facts);
  if (!result) return nothing();
  const { program, isSure, isUnlikely } = result;
  const { state } = program;
  if (!isSure && !shown.has(state)) {
    // What the user left out stays a doubt, so that it can be brought back.
    if (isUnlikely && !leftOut.has(state)) return nothing();
    return { found: [], doubts: [{ entity: state, question: "is_program" }] };
  }
  const entities = Object.values(program).filter((id: string | undefined) => id !== undefined);
  return {
    found: [
      { ability: "program", entities, program, ...(!isSure && { asked: "is_program" as const }) },
    ],
    doubts: [],
  };
}

function openingsOf({ facts }: Thing, { shown }: AnsweredIds): Findings {
  const main = facts.filter(({ category }) => !category);
  // The lock or window contact of a thermostat or a car is a function of that device.
  const isBuilding = !isCooler(facts) && trackedKindOf(facts) !== "vehicle";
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
  if (locksAndCovers.length > 0 && isBuilding) return opens([...locksAndCovers, ...contacts]);
  if (contacts.length === 0) return nothing();
  // On a blind or a camera, a contact is a function of the device as well. A lock that is left here
  // is a child lock and says nothing about the device.
  if (main.some(({ domain }) => domain !== "lock" && LEADING_DOMAINS.includes(domain)))
    return nothing();
  if (main.every(isOfSurroundings) && isBuilding) return opens(contacts);
  const confirmed = contacts.filter(({ id }) => shown.has(id));
  return {
    found:
      confirmed.length > 0
        ? [{ ability: "opens", entities: idsOf(confirmed), asked: "part_of_building" }]
        : [],
    // The door of a fridge is no question either.
    doubts: contacts
      .filter(({ id }) => isBuilding && !shown.has(id))
      .map(({ id }) => ({ entity: id, question: "part_of_building" })),
  };
}

/** It locks the controls of a device, not a door. */
const isChildLock = ({ key }: Fact): boolean => key.split("_").includes("child");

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
