import type { Discovery } from "../discovery/discovery";
import { sourcesOf, type Companion, type Person } from "../discovery/people";
import { t, type LocaleKey } from "../i18n";
import { friendlyName, nameOfDevice } from "../names";
import {
  COMPANION_ICONS,
  canBeStale,
  pastProblem,
  whereaboutsOf,
  type Problem,
  type Source,
  type SourceChecks,
  type Whereabouts,
} from "../topics/presence";
import type { HomeAssistant } from "../types";
import type { Subject } from "./choices";
import type { FoundLine } from "./lines";
import { isOfPrivateDevice } from "./private";
import { abilityIcon, THINGS } from "./words";

const PROBLEMS: Record<Problem, LocaleKey> = {
  unknown: "found_source_unknown",
  stale: "found_source_stale",
  jumpy: "found_source_jumpy",
  no_history: "found_source_no_history",
};

const COMPANIONS: Record<Companion["kind"], LocaleKey> = {
  vehicle: "found_vehicle",
  animal: "found_animal",
  tracker: "found_tracker",
};

const join = (texts: (string | undefined | false)[]): string => texts.filter(Boolean).join(" · ");
const nameOf = (hass: HomeAssistant, id: string): string => friendlyName(hass.states[id], id);

/** The person entity has the name of the person, which would not say what is meant. */
function sourceName(hass: HomeAssistant, discovery: Discovery, person: Person, id: string): string {
  if (id === person.id) return t(hass, "found_person_itself");
  const isHidden = !hass.user?.is_admin && isOfPrivateDevice(hass, discovery, id);
  return isHidden ? t(hass, "found_private_device") : nameOf(hass, id);
}

/** What every person can be read from, the one that was chosen in any case. */
function sourceOptions(
  hass: HomeAssistant,
  discovery: Discovery,
  person: Person,
): NonNullable<Subject["options"]> {
  const ids = new Set([...sourcesOf(person), ...(person.chosen ? [person.chosen] : [])]);
  const named = [...ids].map((id) => ({ id, name: sourceName(hass, discovery, person, id) }));
  const isTwice = (name: string): boolean =>
    named.filter((other) => other.name === name).length > 1;
  return named.map(({ id, name }) => ({ id, name: isTwice(name) ? `${name} (${id})` : name }));
}

/** Where it is known from whether somebody is at home, and why; or why it is not known. */
export function personText(
  hass: HomeAssistant,
  discovery: Discovery,
  checks: SourceChecks,
  id: string,
): string {
  const { presence, layout } = discovery;
  const what = t(hass, "found_person");
  const person = presence.persons.find((other) => other.id === id);
  if (!person || !layout.people.includes(id)) return join([what, t(hass, "found_by_user")]);
  const now = whereaboutsOf(hass, person, presence, checks, new Date());
  if (now.is === "checking") return join([what, t(hass, "found_checking")]);
  return join([
    what,
    now.source
      ? join([
          t(hass, "found_source", { name: sourceName(hass, discovery, person, now.source.id) }),
          ...reasonsFor(hass, person, now.source, isAgreed(person, now)),
        ])
      : join([
          t(hass, now.isDisputed ? "found_disputed" : "not_sure"),
          person.chosen && t(hass, "found_chosen"),
        ]),
    ...now.read.map((source) => {
      const said = whatIsSaid(hass, now, source);
      return said && `${sourceName(hass, discovery, person, source.id)}: ${said}`;
    }),
  ]);
}

/** Whether several trackers say the same. The person itself only repeats one of them. */
const isAgreed = ({ trackers }: Person, { read }: Whereabouts): boolean =>
  read.filter(({ id, problem }) => !problem && trackers.includes(id)).length > 1;

/**
 * As long as `personText` can become through other states or another choice. Only a press or a visit
 * may move what is on the page, not a phone that comes home.
 */
function longestText(
  hass: HomeAssistant,
  person: Person,
  options: NonNullable<Subject["options"]>,
  discovery: Discovery,
  checks: SourceChecks,
): string {
  const { combined } = discovery.presence;
  const longest = (texts: string[]): string =>
    texts.reduce((found, text) => (text.length > found.length ? text : found), "");
  const isUsed = (id: string): boolean => combined.has(id) || (checks(id)?.automations ?? 0) > 0;
  const heads = options.flatMap(({ id }) => {
    const source = t(hass, "found_source", { name: sourceName(hass, discovery, person, id) });
    const read = { id, isUsed: isUsed(id), changes: checks(id)?.changes };
    const automatic = { ...person, chosen: undefined };
    return [
      join([source, t(hass, "found_chosen")]),
      ...[true, false].map((isAgreed) =>
        join([source, ...reasonsFor(hass, automatic, read, isAgreed)]),
      ),
    ];
  });
  const sources = options.map(({ id }) => {
    const { changes, days } = checks(id) ?? {};
    const problems = new Set([
      "unknown" as const,
      ...(canBeStale(hass, id) ? ["stale" as const] : []),
      ...(checks(id) ? [pastProblem({ changes, days })] : []),
    ]);
    const texts = [...problems].map((problem) =>
      whatIsSaid(hass, { isDisputed: true }, { problem, isHome: false, changes }),
    );
    return `${sourceName(hass, discovery, person, id)}: ${longest(texts.map((text) => text ?? ""))}`;
  });
  return join([
    t(hass, "found_person"),
    longest([
      ...heads,
      t(hass, "found_disputed"),
      join([t(hass, "not_sure"), t(hass, "found_chosen")]),
    ]),
    ...sources,
  ]);
}

/** Why a source is believed; there always is a reason. */
function reasonsFor(
  hass: HomeAssistant,
  person: Person,
  { id, isUsed, changes = 0 }: Pick<Source, "id" | "isUsed" | "changes">,
  isAgreed: boolean,
): string[] {
  if (person.chosen !== undefined) return [t(hass, "found_chosen")];
  const helper = person.helpers.find((other) => other.id === id);
  const reasons = [
    helper && t(hass, helper.members.length > 0 ? "found_combines" : "found_helper"),
    isUsed && t(hass, "found_used"),
  ].filter((reason) => typeof reason === "string");
  if (reasons.length > 0) return reasons;
  return [isAgreed ? t(hass, "found_agreed") : t(hass, "found_steady", { count: changes })];
}

/** Why a source is not believed, or what it says where others say something else. */
function whatIsSaid(
  hass: HomeAssistant,
  { isDisputed }: Pick<Whereabouts, "isDisputed">,
  { problem, isHome, changes }: Omit<Source, "id" | "isUsed">,
): string | undefined {
  if (problem) return t(hass, PROBLEMS[problem], changes === undefined ? {} : { count: changes });
  return isDisputed ? t(hass, isHome ? "at_home" : "away") : undefined;
}

/** Everybody, and the helpers of which only the user knows whom they mean. */
export function presenceLines(
  hass: HomeAssistant,
  discovery: Discovery,
  checks: SourceChecks,
): FoundLine[] {
  const { presence, layout } = discovery;
  const what = t(hass, "found_person");
  const people = presence.persons.map((person): FoundLine => {
    const { id } = person;
    const isShown = layout.people.includes(id);
    const options = sourceOptions(hass, discovery, person);
    return {
      key: `person ${id}`,
      group: isShown ? "shown" : "left_out",
      place: isShown ? "people" : undefined,
      name: nameOf(hass, id),
      text: personText(hass, discovery, checks, id),
      longest: isShown ? longestText(hass, person, options, discovery, checks) : undefined,
      icon: abilityIcon("person"),
      kind: `person ${isShown}`,
      things: THINGS.person,
      shared: isShown ? what : join([what, t(hass, "found_by_user")]),
      subject: {
        type: "person",
        ids: [id],
        leads: [id],
        leave: [id],
        options,
      },
    };
  });
  const options = presence.persons
    .filter(({ id }) => layout.people.includes(id))
    .map(({ id }) => ({ id, name: nameOf(hass, id) }));
  const companions = discovery.presence.companions.map((one) => companionLine(hass, one));
  if (options.length === 0) return [...people, ...companions];
  const helpers = [...presence.asked, ...presence.dismissed].map((id): FoundLine => {
    const isAsked = presence.asked.includes(id);
    const text = t(hass, isAsked ? "found_presence_asked" : "found_by_user");
    return {
      key: `presence ${id}`,
      group: isAsked ? "unsure" : "left_out",
      name: nameOf(hass, id),
      text,
      icon: abilityIcon("person"),
      kind: `presence ${isAsked}`,
      things: "found_helpers",
      shared: text,
      subject: { type: "presence", ids: [id], leads: [id], leave: [id], options },
    };
  });
  return [...people, ...companions, ...helpers];
}

/** A vehicle or an animal that stands with the people. */
function companionLine(hass: HomeAssistant, { id, kind, isShown }: Companion): FoundLine {
  const text = join([t(hass, COMPANIONS[kind]), !isShown && t(hass, "found_by_user")]);
  return {
    key: `companion ${id}`,
    group: isShown ? "shown" : "left_out",
    place: isShown ? "people" : undefined,
    name: nameOfDevice(hass, id),
    text,
    icon: COMPANION_ICONS[kind],
    kind: `companion ${kind} ${isShown}`,
    things: "found_trackers",
    shared: text,
    subject: { type: "companion", ids: [id], leads: [id], leave: [id] },
  };
}
