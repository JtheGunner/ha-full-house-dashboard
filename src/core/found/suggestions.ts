/** What is worth a question right now. What was recognised never depends on it. */
import type { Discovery } from "../discovery/discovery";
import { entitiesOf, type Field, type Source } from "../discovery/fields";
import { CARRIERS } from "../discovery/integrations";
import type { Fact, Thing } from "../discovery/inventory";
import type { FieldName } from "../discovery/meanings";
import { reportedState } from "../state";
import type { HomeAssistant } from "../types";

/** Either a field, or sources without one that measure the same, so that one answer is enough. */
export type Suggestion =
  | { key: string; field: Field; sources?: undefined }
  | { key: string; sources: Source[]; field?: undefined };

export const MAX_SUGGESTIONS = 3;

/** The most important first; the others are clear and never a question. */
const ORDER: FieldName[] = ["health", "development", "energy", "environment", "media"];
/** Of these, only the current day counts. */
const DAILY: FieldName[] = ["activity", "health"];
const DAY = 24 * 3_600_000;
const SYNC_CLASSES = ["timestamp", "date"];
/** The last update of something else, such as a firmware, says nothing about the values. */
const SYNC_KEY = /(^|_)last_sync|^last_update$/;
/** `Date.parse` alone would also take a plain number for a date. */
const DATE = /^\d{4}-\d{2}-\d{2}/;
const DATE_ALONE = /^\d{4}-\d{2}-\d{2}$/;

/** Whether at least one value of the source is known and not outdated. */
export function isCurrent(
  hass: HomeAssistant,
  source: Source,
  field: FieldName | undefined,
  now: Date,
): boolean {
  const limit = field && DAILY.includes(field) ? DAY : 7 * DAY;
  // Also true for a time in the future and for one that is not known.
  const isFresh = (time: number): boolean => !(now.getTime() - time >= limit);
  const ids = new Set(source.values.flatMap(({ entities }) => entities));
  return source.things.some((thing) => {
    const synced = lastSync(hass, thing);
    return thing.facts.some(
      ({ id }) =>
        ids.has(id) &&
        reportedState(hass, id) !== undefined &&
        isFresh(synced ?? lastUpdate(hass, id)),
    );
  });
}

const lastUpdate = (hass: HomeAssistant, id: string): number =>
  Date.parse(hass.states[id]?.last_updated ?? hass.states[id]?.last_changed ?? "");

const isSyncTime = ({ domain, deviceClass, key }: Fact): boolean =>
  domain === "sensor" && SYNC_CLASSES.includes(deviceClass) && SYNC_KEY.test(key);

/** When the device says it was synchronised last, if it does. */
function lastSync(hass: HomeAssistant, { facts }: Thing): number | undefined {
  const times = facts
    .filter(isSyncTime)
    .map(({ id }) => reportedState(hass, id) ?? "")
    .filter((state) => DATE.test(state))
    // Without a time, it may have been at any time of that day.
    .map((state) => Date.parse(DATE_ALONE.test(state) ? `${state}T23:59:59` : state))
    .filter((time) => !Number.isNaN(time));
  return times.length > 0 ? Math.max(...times) : undefined;
}

/** The entities that can decide whether something is suggested. */
export const watchedForSuggestions = ({ fields: { fields, candidates } }: Discovery): string[] =>
  [
    ...fields.filter(({ status }) => status === "open").flatMap(({ sources }) => sources),
    ...candidates,
  ].flatMap(({ values, things }) => [
    ...values.flatMap(({ entities }) => entities),
    ...things.flatMap(({ facts }) => facts.filter(isSyncTime).map(({ id }) => id)),
  ]);

const meaningsOf = ({ values }: Source): string[] => values.map(({ meaning }) => meaning).sort();

/** The same for all sources of one integration that measure the same. */
const kindOf = (source: Source): string =>
  `alike ${source.platform} ${meaningsOf(source).join(" ")}`;

/** The candidates in groups that measure the same, in the order of the first of each. */
function alikeAmong(candidates: Source[]): Map<string, Source[]> {
  const kinds = new Map<string, Source[]>();
  for (const source of candidates) {
    const kind = kindOf(source);
    const alike = kinds.get(kind);
    if (alike) alike.push(source);
    else kinds.set(kind, [source]);
  }
  return kinds;
}

/** Whether the user left out something of the same integration that measures all of this as well. */
function answeredBy(leftOut: Source[]): (source: Source) => boolean {
  // Hundreds that were left out together say the same.
  const answers = new Map<string, Map<string, Set<string>>>();
  for (const source of leftOut) {
    const ids = new Set(source.values.flatMap(({ entities }) => entities));
    const meanings = meaningsOf(source);
    for (const { facts } of source.things)
      for (const { id, platform } of facts) {
        if (!ids.has(id)) continue;
        const known = answers.get(platform) ?? new Map<string, Set<string>>();
        answers.set(platform, known);
        const kind = meanings.join(" ");
        if (!known.has(kind)) known.set(kind, new Set(meanings));
      }
  }
  return (source) => {
    const meanings = meaningsOf(source);
    return [...(answers.get(source.platform)?.values() ?? [])].some((left) =>
      meanings.every((meaning) => left.has(meaning)),
    );
  };
}

/** `offered`: keys that stay as long as they are undecided, whatever their values say by now. */
export function suggestionsOf(
  hass: HomeAssistant,
  { fields: { fields, candidates, leftOut }, shown }: Discovery,
  now = new Date(),
  offered: ReadonlySet<string> = new Set(),
): Suggestion[] {
  if (!hass.user?.is_admin) return [];
  const isAnswered = answeredBy(leftOut);
  const stays = new Set<Suggestion>();
  const all: Suggestion[] = [];
  const add = (item: Suggestion, isOffered: boolean, isWorthIt: () => boolean): void => {
    if (isOffered) stays.add(item);
    if (isOffered || isWorthIt()) all.push(item);
  };
  for (const name of ORDER) {
    const field = fields.find((item) => item.name === name && item.status === "open");
    if (!field) continue;
    const key = `field ${name}`;
    add(
      { key, field },
      offered.has(key),
      () => field.isNew && field.sources.some((source) => isCurrent(hass, source, name, now)),
    );
  }
  for (const [kind, alike] of alikeAmong(candidates)) {
    const unshown = alike.filter((source) => !entitiesOf(source).some((id) => shown.has(id)));
    const sources = unshown.length > 0 ? unshown : alike;
    const key = sources.length === 1 ? `source ${sources[0]!.id}` : kind;
    add(
      { key, sources },
      // It has another key once a second one comes or goes.
      offered.has(kind) || alike.some(({ id }) => offered.has(`source ${id}`)),
      () =>
        unshown.length > 0 &&
        !isAnswered(sources[0]!) &&
        sources.some((source) => isCurrent(hass, source, undefined, now)),
    );
  }
  // What somebody already sees is not pushed out by something more important.
  const free = Math.max(0, MAX_SUGGESTIONS - stays.size);
  const added = new Set(inTurns(all, stays).slice(0, free));
  return all.filter((item) => stays.has(item) || added.has(item));
}

/**
 * What can still be added, the first of each integration before the second of any. An integration
 * that only carries devices can have several, because they have nothing to do with each other.
 */
function inTurns(all: Suggestion[], stays: ReadonlySet<Suggestion>): Suggestion[] {
  const turns = new Map<string, number>();
  const turnOf = ({ sources }: Suggestion): number => {
    // A field is a question of its own, and more important.
    if (!sources) return -1;
    const { platform } = sources[0]!;
    const turn = turns.get(platform) ?? 0;
    turns.set(platform, turn + 1);
    return turn;
  };
  for (const item of stays) turnOf(item);
  return all
    .filter((item) => !stays.has(item))
    .map((item) => ({ item, turn: turnOf(item) }))
    .filter(({ item, turn }) => turn < 1 || CARRIERS.has(item.sources![0]!.platform))
    .sort((a, b) => a.turn - b.turn)
    .map(({ item }) => item);
}
