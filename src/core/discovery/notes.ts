/**
 * What is good to know about the home and what is around it: prices, meters, the air outside,
 * warnings, wishes for films. Each device or service is one line with what counts first. The fields
 * without a page of their own share one list.
 */
import { entityIdSet, type PageField, type TopicsConfig } from "../config";
import { LEADING_DOMAINS } from "../home-model";
import type { OnPage } from "./energy-items";
import { isOfPhase, measuredOf } from "./energy-words";
import type { Entity } from "../everyday-values";
import { leadingValues } from "../room-readings";
import type { Field, Source } from "./fields";
import type { Fact, Thing } from "./inventory";
import { isOfSolar, OTHER_PRICE } from "./meanings";

/** The fields of the list, in its order. */
export const NOTE_FIELDS = ["energy", "environment", "media"] as const satisfies PageField[];
export type NoteField = (typeof NOTE_FIELDS)[number];

export interface Note {
  thing: Thing;
  field: NoteField;
  /** What its line says. */
  headline: string[];
  /** Everything about it, the headline first. */
  entities: string[];
  /** Those of them that warn of something. */
  warnings: string[];
}

/** So many values are on a line, and so many in the popup that it opens. */
const MAX_HEADLINE = 3;
const MAX_ENTITIES = 8;

/** A library says first what somebody waits for. */
const WAITING =
  /(^|_)(pending|open|wanted|missing|requested|queue|queued|upcoming|processing)(_|$)/;

/** Whether everybody may see a value in the list, whatever else its device tells about a person. */
type IsForAll = (fact: Fact, thing: Thing) => boolean;

/**
 * The notes of fields that are shown, without what the user left out. `onPage` is what a page has
 * already: of a device that is there, its note keeps the rest.
 */
export function notesOf(
  fields: Field[],
  { hide = [], leave_out }: TopicsConfig = {},
  isForAllIn: (name: NoteField) => IsForAll = () => () => true,
  onPage?: OnPage,
): Note[] {
  const leftOut = entityIdSet(leave_out);
  return NOTE_FIELDS.flatMap((name) => {
    const field = fields.find((item) => item.name === name);
    if (!field || !["clear", "accepted"].includes(field.status) || hide.includes(name)) return [];
    const isForAll = isForAllIn(name);
    const isShown = (fact: Fact, thing: Thing): boolean =>
      !leftOut.has(fact.id) && !onPage?.entities.has(fact.id) && isForAll(fact, thing);
    // A single phase says little beside the whole.
    const isRestOfPhases = (facts: Fact[], thing: Thing): boolean =>
      onPage?.things.has(thing.id) === true &&
      facts.every((fact) => isOfPhase(measuredOf(fact, thing)));
    return field.sources.flatMap((source) =>
      source.things
        .filter((thing) => field.status === "accepted" || source.isByHand || isListed(name, thing))
        .filter((thing) => !onPage?.wholeThings.has(thing.id))
        .flatMap((thing) => noteOf(name, source, thing, { isShown, isRestOfPhases }) ?? []),
    );
  });
}

/**
 * A socket or a lamp measures what it uses itself, which says little about the home. What plays in
 * a room stands there.
 */
const isListed = (name: NoteField, { facts, areaId }: Thing): boolean =>
  (name === "media" && !(areaId && facts.some(({ domain }) => domain === "media_player"))) ||
  name === "environment" ||
  facts.some(isOfSolar) ||
  !facts.some(
    ({ domain, category }) =>
      !category && (domain === "switch" || LEADING_DOMAINS.includes(domain)),
  );

function noteOf(
  field: NoteField,
  { values }: Source,
  thing: Thing,
  {
    isShown,
    isRestOfPhases,
  }: { isShown: IsForAll; isRestOfPhases: (facts: Fact[], thing: Thing) => boolean },
): Note | undefined {
  const meanings = new Map(
    values.flatMap(({ meaning, entities }) => entities.map((id) => [id, meaning] as const)),
  );
  const facts = thing.facts.filter((fact) => meanings.has(fact.id) && isShown(fact, thing));
  if (facts.length === 0 || isRestOfPhases(facts, thing)) return undefined;
  const of = (meaning: string): Fact[] => facts.filter(({ id }) => meanings.get(id) === meaning);
  const warnings = of("warning");
  const prices = [...of("price")].sort((a, b) => rankOfPrice(a) - rankOfPrice(b));
  const waiting = field === "media" ? facts.filter(({ key }) => WAITING.test(key)) : [];
  // Beside these, another price or how many there are in all says little.
  const first = waiting.length > 0 ? waiting : prices.slice(0, 1);
  const others = facts.filter((fact) => !warnings.includes(fact) && !prices.includes(fact));
  const measured = waiting.length > 0 ? [] : leadingValues(others.map(entityOfFact));
  const leading = [...first.map(({ id }) => id), ...measured];
  const all = [...new Set([...leading, ...[...warnings, ...facts].map(({ id }) => id)])];
  return {
    thing,
    field,
    headline: [...new Set(leading.length > 0 ? leading : all.slice(0, 1))].slice(0, MAX_HEADLINE),
    entities: all.slice(0, MAX_ENTITIES),
    warnings: warnings.map(({ id }) => id),
  };
}

/** Without a key, the id says what it is. */
const entityOfFact = ({ id, domain, deviceClass, unit, key }: Fact): Entity => ({
  ...{ id, domain, deviceClass, unit },
  words: key || id.slice(id.indexOf(".") + 1),
  isNamed: !key,
  category: "",
});

const rankOfPrice = ({ key }: Fact): number => (OTHER_PRICE.test(key) ? 1 : 0);
