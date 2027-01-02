import { entityIdSet, type TopicsConfig } from "../config";
import { VACUUM } from "../features";
import { LEADING_DOMAINS } from "../home-model";
import type { AbilityName, Found } from "./abilities";
import type { Fact, Inventory } from "./inventory";

export type Reason =
  | "in_room"
  | "can_act"
  | "service"
  | "mirror"
  | "only_counts"
  | "device_schedule"
  | "too_many"
  | "chosen"
  | "left_out";

export interface Rated extends Found {
  points: number;
  reasons: Reason[];
  isShown: boolean;
}

export const SHOWN_FROM = 2;
/** The limit for calendars and lists, which services create in any number. */
export const MAX_PER_INTEGRATION = 20;

/** Reasons that count. The others say why something is shown or not in spite of its points. */
type PointReason = Exclude<Reason, "too_many" | "chosen" | "left_out">;

/** The numbers are a start; the decisions in `homes.test.ts` show what a change of them does. */
const POINTS: {
  use: Partial<Record<AbilityName, number>>;
  reasons: Record<PointReason, number>;
} = {
  /** The use in everyday life. Danger is not rated but always shown, and every home has a person. */
  use: {
    program: 3,
    opens: 3,
    guards: 3,
    events: 3,
    collection: 3,
    departure: 3,
    cleans: 2,
    care: 2,
    wears: 2,
    tasks: 2,
  },
  reasons: {
    can_act: 1,
    in_room: 1,
    service: -1,
    mirror: -2,
    only_counts: -3,
    device_schedule: -3,
  },
};

/** Every calendar and list counts for itself, also when an account has several. */
const ONE_BY_ONE: AbilityName[] = ["events", "tasks", "collection"];
/** Such a device is left out as a whole, and its worn parts with it. */
const WHOLE_DEVICE: AbilityName[] = ["program", "cleans"];
const COUNTING_PLATFORMS = ["workday"];
/** What a device with a schedule switches by it. */
const SCHEDULED_DOMAINS = [...LEADING_DOMAINS, "switch", "valve"];
/** Creating and deleting items of a to-do list. */
const EDIT_LIST = 1 + 2;

/**
 * Gives everything that was found its points, and decides whether it is shown. A finding of which
 * the user left out only a part becomes two: what remains, and what was left out.
 */
export function rate(found: Found[], inventory: Inventory, topics: TopicsConfig = {}): Rated[] {
  const chosen = entityIdSet(topics.show);
  const candidates = splitLeftOut(
    found.filter(({ ability }) => ability !== "person").flatMap(oneByOne),
    entityIdSet(topics.leave_out),
  ).map(({ entry, isLeftOut }) => {
    const reasons = reasonsOf(entry, inventory);
    const points = pointsOf(entry, reasons);
    const isEnough = !isLeftOut && (entry.ability === "danger" || points >= SHOWN_FROM);
    return { entry, isLeftOut, reasons, points, isEnough };
  });
  const tooMany = overLimit(
    candidates.filter(({ isEnough }) => isEnough).map(({ entry }) => entry),
  );

  return candidates.map(({ entry, isLeftOut, reasons, points, isEnough }) => {
    const isTooMany = tooMany.has(entry);
    const isFitting = isEnough && !isTooMany;
    const isChosen = !isFitting && !isLeftOut && entry.entities.some((id) => chosen.has(id));
    const why: Reason[] = [
      ...reasons,
      ...(isTooMany ? (["too_many"] as const) : []),
      ...(isChosen ? (["chosen"] as const) : []),
      ...(isLeftOut ? (["left_out"] as const) : []),
    ];
    return { ...entry, points, reasons: why, isShown: isFitting || isChosen };
  });
}

const oneByOne = (entry: Found): Found[] =>
  ONE_BY_ONE.includes(entry.ability)
    ? entry.entities.map((id) => ({ ...entry, entities: [id] }))
    : [entry];

function splitLeftOut(
  entries: Found[],
  leftOut: ReadonlySet<string>,
): { entry: Found; isLeftOut: boolean }[] {
  const devicesLeftOut = new Set(
    entries
      .filter(
        ({ ability, entities }) =>
          WHOLE_DEVICE.includes(ability) && entities.some((id) => leftOut.has(id)),
      )
      .map(({ thing }) => thing),
  );
  return entries.flatMap((entry) => {
    const goesWithDevice = entry.ability === "wears" || WHOLE_DEVICE.includes(entry.ability);
    if (goesWithDevice && devicesLeftOut.has(entry.thing)) return [{ entry, isLeftOut: true }];
    return [false, true]
      .map((isLeftOut) => ({
        entry: partOf(entry, (id) => leftOut.has(id) === isLeftOut),
        isLeftOut,
      }))
      .filter(({ entry: { entities } }) => entities.length > 0);
  });
}

const partOf = (entry: Found, isIn: (id: string) => boolean): Found => ({
  ...entry,
  entities: entry.entities.filter(isIn),
  ...(entry.parts && { parts: entry.parts.filter(({ sensor }) => isIn(sensor)) }),
});

/**
 * Counts in the order of the registry, not of the devices: a new calendar comes last, also when its
 * account is an old one, and so never removes another.
 */
function overLimit(entries: Found[]): ReadonlySet<Found> {
  const counts = new Map<string, number>();
  const tooMany = entries
    .filter(({ ability }) => ONE_BY_ONE.includes(ability))
    .map((entry) => ({ entry, fact: factsOf(entry)[0]! }))
    .sort((a, b) => a.fact.position - b.fact.position)
    .filter(({ entry, fact }) => {
      const key = `${entry.ability} ${fact.platform}`;
      const count = (counts.get(key) ?? 0) + 1;
      counts.set(key, count);
      return count > MAX_PER_INTEGRATION;
    });
  return new Set(tooMany.map(({ entry }) => entry));
}

const factsOf = ({ thing, entities }: Found): Fact[] =>
  thing.facts.filter(({ id }) => entities.includes(id));

function pointsOf({ ability }: Found, reasons: PointReason[]): number {
  const use = POINTS.use[ability];
  if (use === undefined) return 0;
  return reasons.reduce((sum, reason) => sum + POINTS.reasons[reason], use);
}

function reasonsOf(entry: Found, { realAreas }: Inventory): PointReason[] {
  const { ability, thing } = entry;
  const facts = factsOf(entry);
  const applies: Record<PointReason, boolean> = {
    can_act: canAct(entry, facts),
    in_room: facts.some(({ areaId }) => areaId !== undefined && realAreas.has(areaId)),
    service: thing.isService,
    mirror: ability === "tasks" && !facts.some(canEditList),
    only_counts:
      ability === "events" && facts.some(({ platform }) => COUNTING_PLATFORMS.includes(platform)),
    device_schedule:
      ability === "events" &&
      !thing.isService &&
      thing.facts.some(({ domain, category }) => !category && SCHEDULED_DOMAINS.includes(domain)),
  };
  return (Object.keys(applies) as PointReason[]).filter((reason) => applies[reason]);
}

const canEditList = ({ features }: Fact): boolean => (features & EDIT_LIST) === EDIT_LIST;

/** Whether the dashboard itself offers something to do. Arming an alarm stays in Home Assistant. */
function canAct({ ability, program, parts }: Found, facts: Fact[]): boolean {
  switch (ability) {
    case "program":
      return Boolean(program?.pause ?? program?.resume ?? program?.unload);
    case "cleans":
      return facts.some(
        ({ domain, features }) =>
          domain === "vacuum" && (features & (VACUUM.START | VACUUM.PAUSE)) !== 0,
      );
    case "wears":
      return Boolean(parts?.some(({ reset }) => reset));
    case "opens":
      return facts.some(({ domain }) => domain === "lock" || domain === "cover");
    case "tasks":
      return facts.some(canEditList);
    default:
      return false;
  }
}
