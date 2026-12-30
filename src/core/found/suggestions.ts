/** What is worth a question right now. What was recognised never depends on it. */
import type { Discovery } from "../discovery/discovery";
import { entitiesOf, type Field, type Source } from "../discovery/fields";
import type { Thing } from "../discovery/inventory";
import type { FieldName } from "../discovery/meanings";
import { reportedState } from "../state";
import type { HomeAssistant } from "../types";

/** Either a field or a source without one. */
export interface Suggestion {
  key: string;
  field?: Field;
  source?: Source;
}

export const MAX_SUGGESTIONS = 3;

/** The most important first; the others are clear and never a question. */
const ORDER: FieldName[] = ["health", "development", "energy", "environment", "media"];
/** Of these, only the current day counts. */
const DAILY: FieldName[] = ["activity", "health"];
const DAY = 24 * 3_600_000;
const SYNC_CLASSES = ["timestamp", "date"];
const SYNC_KEYS = ["last_sync", "last_synced", "last_update"];
/** `Date.parse` alone would also take a plain number for a date. */
const DATE = /^\d{4}-\d{2}-\d{2}/;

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

/** When the device says it was synchronised last, if it does. */
function lastSync(hass: HomeAssistant, { facts }: Thing): number | undefined {
  const times = facts
    .filter(
      ({ domain, deviceClass, key }) =>
        domain === "sensor" &&
        SYNC_CLASSES.includes(deviceClass) &&
        SYNC_KEYS.some((name) => key.includes(name)),
    )
    .map(({ id }) => reportedState(hass, id) ?? "")
    .filter((state) => DATE.test(state))
    .map((state) => Date.parse(state))
    .filter((time) => !Number.isNaN(time));
  return times.length > 0 ? Math.max(...times) : undefined;
}

/** `offered`: keys that stay as long as they are undecided, whatever their values say by now. */
export function suggestionsOf(
  hass: HomeAssistant,
  { fields: { fields, candidates }, shown }: Discovery,
  now = new Date(),
  offered: ReadonlySet<string> = new Set(),
): Suggestion[] {
  if (!hass.user?.is_admin) return [];
  const isWorthIt = ({ key, field, source }: Suggestion): boolean => {
    if (offered.has(key)) return true;
    if (field)
      return field.isNew && field.sources.some((item) => isCurrent(hass, item, field.name, now));
    return (
      !entitiesOf(source!).some((id) => shown.has(id)) && isCurrent(hass, source!, undefined, now)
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
  let free = MAX_SUGGESTIONS - all.filter(({ key }) => offered.has(key)).length;
  return all.filter(({ key }) => offered.has(key) || free-- > 0);
}
