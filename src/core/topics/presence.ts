import { trackedDevice } from "../discovery/appliance";
import { wordsOf } from "../discovery/dates";
import { sourcesOf, type Companion, type Person, type Presence } from "../discovery/people";
import { tellsPlace } from "../discovery/tracked";
import { asTitle, t } from "../i18n";
import { friendlyName, nameOfDevice } from "../names";
import { domainOf, lookOf, reportedState, stateText } from "../state";
import type { HassEntityState, HomeAssistant } from "../types";
import type { Line } from "./household";

export const DAY = 24 * 3_600_000;
/** How far back a source is looked at. */
export const HISTORY_DAYS = 7;
/** With more changes between home and not home in these days, a source is not believed. */
export const MAX_CHANGES = 35;
/** With less history than this, nobody knows whether a source is steady. */
export const MIN_DAYS = 2;
/** A position that is older says where somebody was, not where they are. */
const STALE_AFTER = DAY;

/** What the past says of a source. */
export interface SourceCheck {
  /** Changes between home and not home; missing without a history. */
  changes?: number;
  /** How many days the history covers. */
  days?: number;
  /** How many automations use the source, as far as that can be asked. */
  automations?: number;
}

/** The check of a source, or nothing while it is not done. */
export type SourceChecks = (id: string) => SourceCheck | undefined;

export type Problem = "unknown" | "stale" | "jumpy" | "no_history";

export interface Source {
  id: string;
  isHome?: boolean;
  /** Why it is not believed. */
  problem?: Problem;
  changes?: number;
  /** Whether an automation or a helper relies on it. */
  isUsed: boolean;
}

export interface Whereabouts {
  person: Person;
  is: "checking" | "home" | "away" | "unsure";
  /** Where that is from; missing while it is unsure. */
  source?: Source;
  /** What was looked at: the chosen source, or the helpers, and where these say nothing also the rest. */
  read: Source[];
  /** Whether sources that are fine on their own contradict each other. */
  isDisputed?: boolean;
}

/** Whether a state means home, or nothing where it says neither. */
export function meansHome(entityId: string, state: string | undefined): boolean | undefined {
  if (!state || state === "unknown" || state === "unavailable") return undefined;
  if (["person", "device_tracker"].includes(domainOf(entityId))) return state === "home";
  if (state === "home" || state === "on") return true;
  return state === "not_home" || state === "off" ? false : undefined;
}

/** What combines others says something new only when they do; its age means nothing. */
const isPosition = ({ attributes: { source_type, entity_id } }: HassEntityState): boolean =>
  source_type === "gps" && !Array.isArray(entity_id);

/** Whether a source can become too old; a person can through each of its trackers. */
export function canBeStale(hass: HomeAssistant, id: string): boolean {
  const state = hass.states[id];
  if (!state) return false;
  const { device_trackers: trackers } = state.attributes;
  const read = domainOf(id) === "person" && Array.isArray(trackers) ? trackers : [];
  return isPosition(state) || read.some((tracker) => tracker !== id && canBeStale(hass, tracker));
}

/** What is wrong with a source right now, whatever its past is. */
function presentProblem(hass: HomeAssistant, id: string, now: Date): Problem | undefined {
  const state = hass.states[id];
  if (!state || meansHome(id, reportedState(hass, id)) === undefined) return "unknown";
  const { source } = state.attributes;
  const age = now.getTime() - Date.parse(state.last_updated ?? "");
  if (isPosition(state) && age > STALE_AFTER) return "stale";
  // A person only repeats what one of its trackers has said.
  const isRepeated = domainOf(id) === "person" && typeof source === "string" && source !== id;
  return isRepeated && hass.states[source] ? presentProblem(hass, source, now) : undefined;
}

export function pastProblem({ changes, days = 0 }: SourceCheck): Problem | undefined {
  if (changes === undefined) return "no_history";
  if (changes > MAX_CHANGES) return "jumpy";
  return days < MIN_DAYS ? "no_history" : undefined;
}

const fine = (sources: Source[]): Source[] => sources.filter(({ problem }) => !problem);

/** The source that stands for all of these, one that is relied on first; none where they differ. */
const agreedOf = (sources: Source[]): Source | undefined =>
  sources.every(({ isHome }) => isHome === sources[0]?.isHome)
    ? (sources.find(({ isUsed }) => isUsed) ?? sources[0])
    : undefined;

/** What is believed of a person: the choice of the user, else the helpers, else all the others. */
export function whereaboutsOf(
  hass: HomeAssistant,
  person: Person,
  { combined }: Pick<Presence, "combined">,
  checks: SourceChecks,
  now: Date,
): Whereabouts {
  const look = (id: string): Source => {
    const check = checks(id) ?? {};
    const isChosen = id === person.chosen;
    return {
      id,
      isHome: meansHome(id, reportedState(hass, id)),
      problem: presentProblem(hass, id, now) ?? (isChosen ? undefined : pastProblem(check)),
      changes: check.changes,
      isUsed: combined.has(id) || (check.automations ?? 0) > 0,
    };
  };
  const decided = (read: Source[], source?: Source, isDisputed = false): Whereabouts => ({
    person,
    is: !source ? "unsure" : source.isHome ? "home" : "away",
    source,
    read,
    isDisputed,
  });
  if (person.chosen !== undefined) {
    const chosen = look(person.chosen);
    return decided([chosen], fine([chosen])[0]);
  }
  if (sourcesOf(person).some((id) => checks(id) === undefined))
    return { person, is: "checking", read: [] };

  const helpers = person.helpers.map(({ id }) => look(id));
  const believed = new Set(fine(helpers).map(({ id }) => id));
  // What another helper has combined already does not contradict it.
  const within = new Set(
    person.helpers.filter(({ id }) => believed.has(id)).flatMap(({ members }) => members),
  );
  const outer = fine(helpers).filter(({ id }) => !within.has(id));
  if (outer.length > 0) {
    // Of two that are equally good otherwise, the one that something relies on decides.
    const agreed = agreedOf(outer) ?? agreedOf(outer.filter(({ isUsed }) => isUsed));
    return decided(helpers, agreed, !agreed);
  }
  const others = [person.id, ...person.trackers].map(look);
  const agreed = agreedOf(fine(others));
  return decided([...helpers, ...others], agreed, !agreed && fine(others).length > 0);
}

/** The people whom the user did not leave out, as they are now. */
export const everybodyIn = (
  hass: HomeAssistant,
  { presence, layout }: { presence: Presence; layout: { people: string[] } },
  checks: SourceChecks,
  now = new Date(),
): Whereabouts[] =>
  shownPersons({ presence, layout }).map((person) =>
    whereaboutsOf(hass, person, presence, checks, now),
  );

export const shownPersons = ({
  presence,
  layout,
}: {
  presence: Presence;
  layout: { people: string[] };
}): Person[] => presence.persons.filter(({ id }) => layout.people.includes(id));

/** The sources whose past decides. That of a source the user chose does not. */
export const sourcesToCheck = (persons: Person[]): string[] => [
  ...new Set(persons.filter(({ chosen }) => chosen === undefined).flatMap(sourcesOf)),
];

/** Everything whose state decides what is said of these people. */
export const sourcesToWatch = (persons: Person[]): string[] =>
  persons.flatMap((person) => [...sourcesOf(person), ...(person.chosen ? [person.chosen] : [])]);

/** Who is at home, in a few words; nothing while that is checked, or where nothing is sure. */
export function whoIsHome(hass: HomeAssistant, all: Whereabouts[]): string | undefined {
  const count = (wanted: Whereabouts["is"]): number => all.filter(({ is }) => is === wanted).length;
  const [home, unsure] = [count("home"), count("unsure")];
  if (unsure === all.length || count("checking") > 0) return undefined;
  if (all.length === 1) {
    const { id } = all[0]!.person;
    const name = friendlyName(hass.states[id], id);
    return t(hass, home ? "name_at_home" : "name_away", { name });
  }
  const atHome = t(hass, "count_at_home", { count: home });
  if (unsure > 0) return `${atHome} · ${t(hass, "count_unsure", { count: unsure })}`;
  return home > 0 ? atHome : t(hass, "nobody_home");
}

/** Where one person is, with the zone where the person entity itself is believed. */
export function whereaboutsText(
  hass: HomeAssistant,
  { person: { id }, is, source, read }: Whereabouts,
): string {
  if (is === "checking") return "–";
  if (!source) return t(hass, "not_sure");
  const own = fine(read).find((other) => other.id === id);
  if (own && own.isHome === source.isHome) return stateText(hass, hass.states[id]);
  return asTitle(t(hass, is === "home" ? "at_home" : "away"));
}

/** One line for each person. */
export const peopleLines = (hass: HomeAssistant, everyone: Whereabouts[]): Line[] =>
  everyone.map((whereabouts) => {
    const { id } = whereabouts.person;
    return {
      entity: id,
      name: friendlyName(hass.states[id], id),
      text: whereaboutsText(hass, whereabouts),
      icon: lookOf(hass.states[id]).icon,
    };
  });

export const COMPANION_ICONS: Record<Companion["kind"], string> = {
  vehicle: "mdi:car",
  animal: "mdi:paw",
  tracker: "mdi:tag-outline",
};

/** What stands beside the people and belongs to the same device as an entity. */
export const companionWith = (
  hass: HomeAssistant,
  { presence }: { presence: Pick<Presence, "companions"> },
  entityId: string,
): Companion | undefined => {
  const device = hass.entities[entityId]?.device_id;
  return device ? presence.companions.find(({ thing }) => thing === device) : undefined;
};

/**
 * Whether an entity would say where a vehicle or an animal is, in its state, past or attributes.
 * Also of one that does not stand with the people, because its tracker is assigned to one of them.
 */
export const hidesPlace = (
  hass: HomeAssistant,
  discovery: { presence: Pick<Presence, "companions"> },
  entityId: string,
): boolean =>
  (tellsPlace({ domain: domainOf(entityId), key: wordsOf(hass, entityId) }) ||
    hass.states[entityId]?.attributes.latitude !== undefined) &&
  (companionWith(hass, discovery, entityId) !== undefined ||
    trackedDevice(hass, entityId) !== undefined);

/** At home or away and nothing else, because everybody in the home reads it: no zone, no place. */
export function companionText(hass: HomeAssistant, id: string): string {
  const isHome = meansHome(id, reportedState(hass, id));
  if (isHome === undefined) return t(hass, "not_sure");
  return asTitle(t(hass, isHome ? "at_home" : "away"));
}

/** The vehicles and animals beside the people. */
export const companionLines = (
  hass: HomeAssistant,
  { presence }: { presence: Pick<Presence, "companions"> },
): Line[] =>
  presence.companions
    .filter(({ isShown }) => isShown)
    .map(({ id, kind }) => ({
      entity: id,
      name: nameOfDevice(hass, id),
      text: companionText(hass, id),
      icon: COMPANION_ICONS[kind],
    }));
