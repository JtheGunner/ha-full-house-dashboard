/** What is worth a question right now. What was recognised never depends on it. */
import type { Discovery } from "../discovery/discovery";
import { entitiesOf, type Field, type Source } from "../discovery/fields";
import { CARRIERS } from "../discovery/integrations";
import type { Fact, Thing } from "../discovery/inventory";
import type { FieldName } from "../discovery/meanings";
import { reportedState } from "../state";
import type { HomeAssistant } from "../types";

/** Either a field or a source without one. */
export type Suggestion =
  | { key: string; field: Field; source?: undefined }
  | { key: string; source: Source; field?: undefined };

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

/** Its integration, unless that only carries devices. A field is a question of its own. */
const originOf = ({ key, source }: Suggestion): string =>
  source && !CARRIERS.has(source.platform) ? `platform ${source.platform}` : key;

const meaningsOf = ({ values }: Source): string[] => values.map(({ meaning }) => meaning);

/**
 * Whether the user left out a device of the same integration that measures all of this as well. An
 * integration that only carries devices says nothing about how alike they are.
 */
function answeredBy(leftOut: Source[]): (source: Source) => boolean {
  const answers = leftOut.map((source) => {
    const ids = new Set(source.values.flatMap(({ entities }) => entities));
    const facts = source.things.flatMap((thing) => thing.facts.filter(({ id }) => ids.has(id)));
    return {
      platforms: new Set(facts.map(({ platform }) => platform)),
      meanings: new Set(meaningsOf(source)),
    };
  });
  return (source) =>
    !CARRIERS.has(source.platform) &&
    answers.some(
      ({ platforms, meanings }) =>
        platforms.has(source.platform) &&
        meaningsOf(source).every((meaning) => meanings.has(meaning)),
    );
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
  const isWorthIt = ({ key, field, source }: Suggestion): boolean => {
    if (offered.has(key)) return true;
    if (field)
      return field.isNew && field.sources.some((item) => isCurrent(hass, item, field.name, now));
    return (
      !isAnswered(source) &&
      !entitiesOf(source).some((id) => shown.has(id)) &&
      isCurrent(hass, source, undefined, now)
    );
  };
  const open = ORDER.flatMap((name) =>
    fields.filter((field) => field.name === name && field.status === "open"),
  );
  const all = [
    ...open.map((field): Suggestion => ({ key: `field ${field.name}`, field })),
    ...candidates.map((source): Suggestion => ({ key: `source ${source.id}`, source })),
  ].filter(isWorthIt);
  // What somebody already sees is not pushed out by something more important.
  const isOffered = ({ key }: Suggestion): boolean => offered.has(key);
  const free = Math.max(0, MAX_SUGGESTIONS - all.filter(isOffered).length);
  // Many devices of one integration would else take every place.
  const origins = new Set(all.filter(isOffered).map(originOf));
  const added: Suggestion[] = [];
  for (const item of all) {
    const origin = originOf(item);
    if (added.length === free || origins.has(origin)) continue;
    origins.add(origin);
    added.push(item);
  }
  return all.filter((item) => isOffered(item) || added.includes(item));
}
