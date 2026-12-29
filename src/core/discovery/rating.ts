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
const ONE_BY_ONE: AbilityName[] = ["events", "tasks"];
/** Whoever leaves out such a device does not want to hear of its filter either. */
const WITH_PARTS: AbilityName[] = ["program", "cleans"];
const COUNTING_PLATFORMS = ["workday"];
/** What a device with a schedule switches by it. */
const SCHEDULED_DOMAINS = [...LEADING_DOMAINS, "switch", "valve"];
/** Creating and deleting items of a to-do list. */
const EDIT_LIST = 1 + 2;

/** Gives everything that was found its points, and decides whether it is shown. */
export function rate(found: Found[], inventory: Inventory, topics: TopicsConfig = {}): Rated[] {
  const chosen = entityIdSet(topics.show);
  const leftOut = entityIdSet(topics.leave_out);

  const entries = found.filter(({ ability }) => ability !== "person").flatMap(oneByOne);
  const thingsLeftOut = new Set(
    entries
      .filter((entry) => WITH_PARTS.includes(entry.ability) && isNamed(entry, leftOut))
      .map(({ thing }) => thing.id),
  );
  const isOverLimit = limitPerIntegration();

  return entries.map((entry) => {
    const pointReasons = reasonsOf(entry, inventory);
    const points = pointsOf(entry, pointReasons);
    const decide = (isShown: boolean, ...more: Reason[]): Rated => ({
      ...entry,
      points,
      reasons: [...pointReasons, ...more],
      isShown,
    });
    if (isNamed(entry, leftOut) || (entry.ability === "wears" && thingsLeftOut.has(entry.thing.id)))
      return decide(false, "left_out");
    const isEnough = entry.ability === "danger" || points >= SHOWN_FROM;
    const isTooMuch = isEnough && isOverLimit(entry);
    if (isEnough && !isTooMuch) return decide(true);
    const why: Reason[] = isTooMuch ? ["too_many"] : [];
    return isNamed(entry, chosen) ? decide(true, ...why, "chosen") : decide(false, ...why);
  });
}

const isNamed = ({ entities }: Found, ids: ReadonlySet<string>): boolean =>
  entities.some((id) => ids.has(id));

const oneByOne = (entry: Found): Found[] =>
  ONE_BY_ONE.includes(entry.ability)
    ? entry.entities.map((id) => ({ ...entry, entities: [id] }))
    : [entry];

/** Counts in the order of the inventory, so that a further calendar never removes another. */
function limitPerIntegration(): (entry: Found) => boolean {
  const counts = new Map<string, number>();
  return (entry) => {
    if (!ONE_BY_ONE.includes(entry.ability)) return false;
    const key = `${entry.ability} ${factsOf(entry)[0]?.platform}`;
    const count = (counts.get(key) ?? 0) + 1;
    counts.set(key, count);
    return count > MAX_PER_INTEGRATION;
  };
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
