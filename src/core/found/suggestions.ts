/** What is worth a question right now. What was recognised never depends on it. */
import type { Discovery } from "../discovery/discovery";
import { entitiesOf, type Field, type Source } from "../discovery/fields";
import { CARRIERS } from "../discovery/integrations";
import type { Thing } from "../discovery/inventory";
import type { FieldName } from "../discovery/meanings";
import type { PersonalDevice } from "../discovery/personal";
import { isDailyKind, isSyncTime, type ValueKind } from "../discovery/value-kinds";
import type { MachineBehind } from "../discovery/plug-machines";
import type { PairableLights } from "../light-pairs";
import { alikeAmong, measuredBy } from "./alike";
import { reportedState } from "../state";
import type { HomeAssistant } from "../types";

/**
 * Either a device that tells about a person, as long as nobody knows about whom, or a lamp with the
 * switch that probably gives it its power, or a plug with a machine behind it, or a field, or sources without one that measure the same,
 * so that one answer is enough.
 */
export type Suggestion =
  | {
      key: string;
      device: PersonalDevice;
      pair?: undefined;
      plug?: undefined;
      field?: undefined;
      sources?: undefined;
    }
  | {
      key: string;
      plug: MachineBehind;
      device?: undefined;
      pair?: undefined;
      field?: undefined;
      sources?: undefined;
    }
  | {
      key: string;
      pair: PairableLights;
      plug?: undefined;
      device?: undefined;
      field?: undefined;
      sources?: undefined;
    }
  | {
      key: string;
      field: Field;
      device?: undefined;
      sources?: undefined;
      pair?: undefined;
      plug?: undefined;
    }
  | {
      key: string;
      sources: Source[];
      device?: undefined;
      field?: undefined;
      pair?: undefined;
      plug?: undefined;
    };

export const MAX_SUGGESTIONS = 3;

/** The most important first; the others are clear and never a question. */
const ORDER: FieldName[] = ["energy", "environment", "media"];
/** Of these, which tell about a person, only the current day counts. */
const DAILY: FieldName[] = ["activity", "health"];
const DAY = 24 * 3_600_000;
/** `Date.parse` alone would also take a plain number for a date. */
const DATE = /^\d{4}-\d{2}-\d{2}/;
const DATE_ALONE = /^\d{4}-\d{2}-\d{2}$/;

/** Whether at least one value of the source is known and not outdated. */
export function isCurrent(
  hass: HomeAssistant,
  source: Source & Partial<Pick<PersonalDevice, "syncs">>,
  field: FieldName | undefined,
  now: Date,
): boolean {
  const limit = field && DAILY.includes(field) ? DAY : 7 * DAY;
  // Also true for a time in the future and for one that is not known.
  const isFresh = (time: number): boolean => !(now.getTime() - time >= limit);
  const ids = new Set(source.values.flatMap(({ entities }) => entities));
  return source.things.some((thing) => {
    const synced = lastSync(hass, source.syncs ?? syncsOf(thing));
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

const syncsOf = ({ facts }: Thing): string[] => facts.filter(isSyncTime).map(({ id }) => id);

/** When the device says it was synchronised last, if it does. */
function lastSync(hass: HomeAssistant, ids: string[]): number | undefined {
  const times = ids
    .map((id) => reportedState(hass, id) ?? "")
    .filter((state) => DATE.test(state))
    // Without a time, it may have been at any time of that day.
    .map((state) => Date.parse(DATE_ALONE.test(state) ? `${state}T23:59:59` : state))
    .filter((time) => !Number.isNaN(time));
  return times.length > 0 ? Math.max(...times) : undefined;
}

/** The entities that can decide whether something is suggested. */
export const watchedForSuggestions = ({
  fields: { fields, candidates },
  pairable,
  personal,
}: Discovery): string[] => [
  ...pairable.flatMap(({ switchId, lampId }) => [switchId, lampId]),
  ...[
    ...fields.filter(({ status }) => status === "open").flatMap(({ sources }) => sources),
    ...candidates,
    ...personal.filter(({ owner }) => owner === undefined),
  ].flatMap(({ values, things }) => [
    ...values.flatMap(({ entities }) => entities),
    ...things.flatMap(syncsOf),
  ]),
  ...personal.filter(({ owner }) => owner === undefined).flatMap(({ syncs }) => syncs),
];

/** A lamp that is gone just while the switch is off most likely gets its power from it. */
const isWithoutPower = (hass: HomeAssistant, { switchId, lampId }: PairableLights): boolean =>
  hass.states[switchId]?.state === "off" && hass.states[lampId]?.state === "unavailable";

/** Whether the user left out something of the same integration that measures all of this as well. */
function answeredBy(leftOut: Source[]): (source: Source) => boolean {
  // Hundreds that were left out together say the same.
  const answers = new Map<string, Map<string, string[]>>();
  for (const source of leftOut)
    for (const [platform, classes] of measuredBy(source)) {
      const known = answers.get(platform) ?? new Map<string, string[]>();
      answers.set(platform, known.set(classes.join(" "), classes));
    }
  return (source) =>
    [...measuredBy(source)].every(([platform, classes]) =>
      [...(answers.get(platform)?.values() ?? [])].some((left) =>
        classes.every((name) => left.includes(name)),
      ),
    );
}

/** The keys that the page has given to what it suggested, by the names that lead to it again. */
export type Offered = ReadonlyMap<string, string>;

/** The names by which a suggestion is found again, although its devices are grouped differently. */
export const namesOf = ({ key, sources = [] }: Suggestion): string[] => {
  const [first] = sources;
  if (!first) return [key];
  return [...alikeAmong([first]).keys(), `source ${first.id}`, `source ${first.things[0]!.id}`];
};

/** A suggestion with all names that can lead to it. */
interface Entry {
  item: Suggestion;
  /** The surest first: a group stays the same one without a device that measures more by now. */
  names: [kind: string[], own: string[], others: string[]];
  /** Those of its kind that are shown elsewhere and no part of the question. */
  aside: Source[];
  /** Why it is not worth a question now, if so. */
  obstacle: () => WaitReason | undefined;
}

/** Shown elsewhere, answered by a choice about something alike, without a value, or not its turn. */
export type WaitReason = "shown" | "answered" | "outdated" | "later";

/** Everything that could be a question, and the keys of what is one now. */
interface Judged {
  entries: Entry[];
  keys: ReadonlyMap<Suggestion, string>;
}

/** `offered` stays as long as it is undecided, whatever its values say by now, with its key. */
export function suggestionsOf(
  hass: HomeAssistant,
  discovery: Discovery,
  now = new Date(),
  offered: Offered = new Map(),
): Suggestion[] {
  const { entries, keys } = judge(hass, discovery, now, offered);
  return entries.flatMap(({ item }) => {
    const key = keys.get(item);
    return key === undefined ? [] : [{ ...item, key }];
  });
}

/** What could be a question but is none, `asked` being the keys of those that the page has. */
export function waitsFor(
  hass: HomeAssistant,
  discovery: Discovery,
  asked: ReadonlySet<string>,
  now: Date,
  offered: Offered,
): { reason: WaitReason; field?: FieldName | undefined; sources: Source[] }[] {
  const { entries, keys } = judge(hass, discovery, now, offered);
  return entries.flatMap(({ item, aside, obstacle }) => {
    // The rest of the page counts what no question is about, and lights and plugs are in their room.
    if (item.pair || item.plug) return [];
    const { device, field, sources = device ? [device] : (field?.sources ?? []) } = item;
    const isAsked = asked.has(keys.get(item) ?? "");
    return [
      ...(isAsked
        ? []
        : [
            {
              reason: obstacle() ?? "later",
              field: device ? fieldOf(device) : field?.name,
              sources,
            },
          ]),
      ...(aside.length > 0 ? [{ reason: "shown" as const, sources: aside }] : []),
    ];
  });
}

const fieldOf = ({ kinds }: PersonalDevice): FieldName =>
  Object.keys(kinds).some((kind) => isDailyKind(kind as ValueKind)) ? "activity" : "health";

function judge(
  hass: HomeAssistant,
  {
    fields: { fields, candidates, leftOut },
    layout: { isActivityHidden },
    pairable,
    personal,
    plugs,
    presence,
    shown,
  }: Discovery,
  now: Date,
  offered: Offered,
): Judged {
  if (!hass.user?.is_admin) return { entries: [], keys: new Map() };
  const isAnswered = answeredBy(leftOut);
  // Without anybody in Home Assistant, there is nobody it could belong to.
  const isAsked = !isActivityHidden && presence.persons.length > 0;
  const unowned = isAsked ? personal.filter(({ owner }) => owner === undefined) : [];
  const entries: Entry[] = [
    // First, because its page waits for the answer.
    ...unowned.map((device): Entry => {
      const key = `source ${device.id}`;
      return {
        item: { key, device },
        names: [[key], [], []],
        aside: [],
        // Whoever added it waits for the question.
        obstacle: () =>
          device.isByHand || isCurrent(hass, device, "activity", now) ? undefined : "outdated",
      };
    }),
    ...pairable.map((pair): Entry => {
      const key = `pair ${pair.switchId}`;
      return {
        item: { key, pair },
        names: [[key], [], []],
        aside: [],
        obstacle: () => (pair.isFromPast || isWithoutPower(hass, pair) ? undefined : "later"),
      };
    }),
    ...plugs.open.map((plug): Entry => {
      const key = `machine ${plug.switchId}`;
      return { item: { key, plug }, names: [[key], [], []], aside: [], obstacle: () => undefined };
    }),
  ];
  for (const name of ORDER) {
    const field = fields.find((item) => item.name === name && item.status === "open");
    if (!field) continue;
    const key = `field ${name}`;
    entries.push({
      item: { key, field },
      names: [[key], [], []],
      aside: [],
      obstacle: () => {
        if (!field.isNew) return "shown";
        return field.sources.some((source) => isCurrent(hass, source, name, now))
          ? undefined
          : "outdated";
      },
    });
  }
  for (const [kind, alike] of alikeAmong(candidates)) {
    const unshown = alike.filter((source) => !entitiesOf(source).some((id) => shown.has(id)));
    const sources = unshown.length > 0 ? unshown : alike;
    const { id, platform } = sources[0]!;
    const key = sources.length === 1 ? `source ${id}` : kind;
    const isAsked = new Set(sources);
    entries.push({
      item: { key, sources },
      names: [
        [kind],
        [key],
        [
          ...alike.flatMap((source) => [source.id, ...source.things.map((thing) => thing.id)]),
          ...(CARRIERS.has(platform) ? [] : [platform]),
        ].map((name) => `source ${name}`),
      ],
      aside: alike.filter((source) => !isAsked.has(source)),
      obstacle: () => {
        if (unshown.length === 0) return "shown";
        if (isAnswered(sources[0]!)) return "answered";
        return sources.some((source) => isCurrent(hass, source, undefined, now))
          ? undefined
          : "outdated";
      },
    });
  }
  const stays = keptOf(entries, offered);
  const all = entries
    .filter(({ item, obstacle }) => stays.has(item) || obstacle() === undefined)
    .map(({ item }) => item);
  // What somebody already sees is not pushed out by something more important.
  const free = Math.max(0, MAX_SUGGESTIONS - stays.size);
  const added = new Set(inTurns(all, new Set(stays.keys())).slice(0, free));
  const used = new Set(stays.values());
  const keys = new Map(stays);
  for (const item of added) {
    let { key } = item;
    // What was grouped differently before can still have it.
    while (used.has(key)) key += "+";
    used.add(key);
    keys.set(item, key);
  }
  return { entries, keys };
}

/** What was offered before, with the key it had. Each key goes on with one suggestion only. */
function keptOf(entries: Entry[], offered: Offered): Map<Suggestion, string> {
  const kept = new Map<Suggestion, string>();
  if (offered.size === 0) return kept;
  const used = new Set<string>();
  for (const part of [0, 1, 2] as const)
    for (const { item, names } of entries) {
      if (kept.has(item)) continue;
      const name = names[part].find((it) => offered.has(it) && !used.has(offered.get(it)!));
      if (name === undefined) continue;
      kept.set(item, offered.get(name)!);
      used.add(offered.get(name)!);
    }
  return kept;
}

/**
 * What can still be added, the first of each integration before the second of any. An integration
 * that only carries devices can have several, because they have nothing to do with each other.
 */
function inTurns(all: Suggestion[], stays: ReadonlySet<Suggestion>): Suggestion[] {
  const turns = new Map<string, number>();
  const turnOf = ({ sources }: Suggestion): number => {
    // A pair, a plug or a field is a question of its own, and more important.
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
