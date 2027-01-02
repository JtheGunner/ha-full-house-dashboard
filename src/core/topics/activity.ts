/**
 * What the devices of one person say about today, the last night and the last seven days, and from
 * when that is. The dates of the device count first, then its past. What is missing, unknown or old
 * is never taken for a value of today.
 */
import type { Discovery } from "../discovery/discovery";
import { hasPageValues, isMe, type PersonalDevice } from "../discovery/personal";
import { DAILY_KINDS, isOfOneDay, type DailyKind, type ValueKind } from "../discovery/value-kinds";
import { DURATIONS, reportedNumber, reportedState } from "../state";
import type { HomeAssistant } from "../types";
import type { KnownPast } from "./activity-store";
import { dayOf, daysAfter, homeTime } from "./events";
import {
  dailyTotals,
  lastChange,
  lastPoint,
  valueAt,
  valueOf,
  withNow,
  type CounterHints,
  type DailyTotals,
  type Past,
} from "./past-values";

/** What is known of the past of a sensor; nothing while it is asked for. */
export type Pasts = (id: string) => KnownPast | undefined;

/** A number with the unit that its sensor has. */
export interface Amount {
  kind: ValueKind;
  /** The entity that tells it. */
  id: string;
  value: number;
  unit: string;
}

export interface DayFigures {
  day: string;
  steps: number;
  /** Distance, floors and active calories, as far as there are any. */
  others: Amount[];
}

/** From when something is, and who says so. */
export interface Stamp {
  at: Date;
  /** Whether the device was synchronised then; else its last new value is from then. */
  isSync: boolean;
  /** The entity whose device says so. */
  by: string;
}

/**
 * `loading` and `unsure`: it is not known yet, or not at all, whether the values are from today.
 * `missing`: nothing can be read, and nobody knows whether there was anything today.
 */
export type Today =
  /** `isLast`: the sensor is silent, and these are the last ones that it told today. */
  | { is: "known"; figures: DayFigures; stamp?: Stamp; isLast?: boolean }
  | { is: "missing"; stamp?: Stamp }
  | { is: "none"; stamp?: Stamp }
  | { is: "loading" }
  | { is: "unsure" };

export interface DayValue {
  day: string;
  value?: number;
}

export interface Night {
  /** The day on which it ended; missing where nobody knows it. */
  day?: string;
  minutes: number;
  start?: Date;
  end?: Date;
  /** Deep, REM and light sleep and the time awake, only where they fit the whole. */
  parts: { kind: ValueKind; minutes: number }[];
}

/** A value that does not start anew with each day. */
export interface Measure extends Amount {
  /** Whether it is proven to be from today. */
  isCurrent: boolean;
  /** When it came, or the day since when it is there at least; missing while nobody knows. */
  at?: Date;
  /** Whether it has been there longer than the past goes back. */
  isOlder: boolean;
  isLoading: boolean;
  /** Whether its sensor is silent, and this is the last value that it told. */
  isMissing?: boolean;
  /** The lowest and the highest of the last seven days, if they differ. */
  range?: [low: number, high: number];
}

export interface Silent {
  what: "steps" | "sleep" | "pulse";
  /** Missing where there was nothing new for longer than the past goes back. */
  at?: Date;
  /** Whether not even that is known. */
  isUnsure?: boolean;
}

export interface Activity {
  today?: Today;
  yesterday?: DayFigures;
  week?: DayValue[];
  night?: Night;
  nights?: DayValue[];
  pulse?: Measure;
  weight?: Measure;
  /** What has had no value since before yesterday. */
  silent: Silent[];
  /** Whether more can still come, because the past of a sensor is being read. */
  isLoading: boolean;
}

/** The devices of the user who is logged in, and of nobody else; none where the topic is hidden. */
export const myDevices = (
  hass: HomeAssistant,
  { personal, layout }: Pick<Discovery, "personal" | "layout">,
): PersonalDevice[] =>
  layout.isActivityHidden ? [] : personal.filter(({ owner }) => isMe(hass, owner));

export const ACTIVITY_ICON = "mdi:walk";

/** Whether the page has something for the user who is logged in. */
export const hasOwnActivity = (
  hass: HomeAssistant,
  discovery: Pick<Discovery, "personal" | "layout">,
): boolean => myDevices(hass, discovery).some(hasPageValues);

/** What decides about the page, and what its past is asked for. */
export const watchedOfActivity = (devices: PersonalDevice[]): string[] =>
  devices.flatMap(({ kinds, syncs }) => [...Object.values(kinds).flat(), ...syncs]);

/** The sensors whose past the page needs. */
export const withPast = (devices: PersonalDevice[]): string[] =>
  devices.flatMap(({ kinds }) =>
    (Object.keys(kinds) as ValueKind[])
      .filter((kind) => !["sleep_start", "awake"].includes(kind))
      .filter((kind) => kind !== "pulse" || !kinds.resting_pulse)
      .flatMap((kind) => (kind === "steps" ? kinds[kind]! : kinds[kind]!.slice(0, 1))),
  );

/** A clock that is a little ahead. */
const SLACK_MS = 5 * 60_000;
/** How long after the end of a night its values can come. */
const NIGHT_VALUES_MS = 2 * 60 * 60_000;
const MINUTE = DURATIONS.min!;
/** A value that is older than this before the end of a night is that of another one. */
const NIGHT_MS = 12 * 60 * 60_000;
/** How far the parts of a night may be from the whole, before they are from another one. */
const PARTS_TOLERANCE = 0.1;

interface Context {
  hass: HomeAssistant;
  pasts: Pasts;
  now: Date;
  today: string;
  yesterday: string;
}

/** A time that a sensor tells, unless it is in the future. */
function timeOf({ hass, now }: Context, id: string | undefined): number | undefined {
  const time = id ? valueOf(reportedState(hass, id)) : NaN;
  // A plain number is no date.
  const isDate = id !== undefined && /^\d{4}-/.test(reportedState(hass, id) ?? "");
  return isDate && time <= now.getTime() + SLACK_MS ? time : undefined;
}

/** When a device was synchronised last, if it says so. A day alone says too little about today. */
function syncOf(
  context: Context,
  { syncs }: PersonalDevice,
): { at: number; by: string } | undefined {
  return syncs
    .flatMap((by) => {
      const at = timeOf(context, by);
      return at === undefined ? [] : [{ at, by }];
    })
    .sort((a, b) => b.at - a.at)[0];
}

const changedAt = (hass: HomeAssistant, id: string): number =>
  Date.parse(hass.states[id]?.last_changed ?? "");

const dayAt = ({ hass }: Context, at: number): string => dayOf(hass, new Date(at));

/** Nothing where the time is not known. */
const dayOrLater = (context: Context, at: number, day: string): boolean | undefined =>
  Number.isFinite(at) ? dayAt(context, at) >= day : undefined;

/** With what the sensor says now. */
function pastNow(
  { hass, pasts }: Context,
  id: string,
  value: number | undefined = reportedNumber(hass, id),
): { isKnown: boolean; isWhole: boolean; past?: Past } {
  const known = pasts(id);
  const past = known?.past && withNow(known.past, value, changedAt(hass, id));
  return { isKnown: known !== undefined, isWhole: known?.isWhole === true, ...(past && { past }) };
}

/**
 * The latest that a value can be from, if that is before today. Neither a start of Home Assistant
 * nor a device that syncs without it makes these times older than the value.
 */
function oldBy(context: Context, ids: string[], sync?: number): number | undefined {
  const changed = Math.max(...ids.map((id) => changedAt(context.hass, id)));
  const latest = Math.min(...[changed, sync ?? NaN].filter(Number.isFinite));
  return Number.isFinite(latest) && dayAt(context, latest) < context.today ? latest : undefined;
}

const unitOf = (hass: HomeAssistant, id: string): string => {
  const unit = hass.states[id]?.attributes.unit_of_measurement;
  return typeof unit === "string" ? unit : "";
};

/** Whether a sensor says that it began anew at a midnight at home. Any other start can be that of a phone. */
function startsDaily(hass: HomeAssistant, id: string): boolean {
  const start = Date.parse(String(hass.states[id]?.attributes.last_reset ?? ""));
  return Number.isFinite(start) && homeTime(hass, dayOf(hass, new Date(start))).getTime() === start;
}

/** What a sensor says itself of how it counts. */
const hintsOf = (hass: HomeAssistant, id: string): CounterHints => ({
  isDaily: startsDaily(hass, id),
  isNamedDaily: isOfOneDay(hass.entities[id]?.translation_key ?? ""),
});

/** What one sensor of steps says. */
interface Steps {
  device: PersonalDevice;
  id: string;
  today: Today;
  sync?: number;
  /** When there was something new last. */
  last?: number;
  totals?: DailyTotals;
  isWhole: boolean;
  isRestarting: boolean;
}

function stepsOf(context: Context, device: PersonalDevice, id: string): Steps {
  const { hass, today } = context;
  const value = reportedNumber(hass, id);
  const sync = syncOf(context, device)?.at;
  const { isKnown, isWhole, past } = pastNow(context, id);
  const totals = past && dailyTotals(hass, past, hintsOf(hass, id));
  const reached = past && lastPoint(past, (point) => point.value > 0);
  const old = oldBy(context, [id]);
  const last = sync ?? (reached && reached.at > past!.start ? reached.at : old);
  const isSynced = sync !== undefined && dayAt(context, sync) === today;
  const stamped = (at: number | undefined): { stamp?: Stamp } =>
    at === undefined
      ? {}
      : { stamp: { at: new Date(at), isSync: at === sync, by: syncOf(context, device)?.by ?? id } };

  const decide = (): Today => {
    const known = (steps: number, isLast = false): Today => ({
      is: "known",
      figures: { day: today, steps, others: othersOn(context, device, today, isSynced, isLast) },
      ...stamped(isLast && reached ? Math.min(reached.at, sync ?? Infinity) : last),
      ...(isLast && { isLast }),
    });
    if (sync !== undefined && !isSynced) return { is: "none", ...stamped(last) };
    const counted = totals?.days.get(today);
    // Silent now or begun anew, it still counted that much today.
    if (counted !== undefined) return known(counted, value === undefined);
    if (value === undefined) {
      if (!isKnown) return { is: "loading" };
      if (totals?.unclear.has(today)) return { is: "unsure" };
      return totals ? { is: "none", ...stamped(last) } : { is: "missing", ...stamped(sync) };
    }
    if (value > 0 && old !== undefined) return { is: "none", ...stamped(last) };
    if (value <= 0) {
      // Zero is what a counter begins with, whether or not anybody wears the watch.
      if (isSynced) return known(0);
      return isKnown ? { is: "none", ...stamped(last) } : { is: "loading" };
    }
    if (!totals) {
      if (isSynced) return known(value);
      return { is: isKnown ? "unsure" : "loading" };
    }
    if (isSynced && totals.first === today) return known(value);
    return totals.unclear.has(today) ? { is: "unsure" } : { is: "none", ...stamped(last) };
  };
  return {
    device,
    id,
    today: decide(),
    ...(sync !== undefined && { sync }),
    ...(last !== undefined && { last }),
    ...(totals && { totals }),
    isWhole,
    isRestarting: totals?.isRestarting !== false,
  };
}

/**
 * What else the same device counted on a day. `isSure`: the device itself says that it is from that
 * day. `isLast`: it is silent, and what it told last today counts.
 */
function othersOn(
  context: Context,
  { kinds }: PersonalDevice,
  day: string,
  isSure: boolean,
  isLast = false,
): Amount[] {
  const { hass } = context;
  return DAILY_KINDS.filter(
    (kind): kind is Exclude<DailyKind, "steps"> => kind !== "steps",
  ).flatMap((kind) => {
    const id = kinds[kind]?.[0];
    if (!id) return [];
    const { past } = pastNow(context, id);
    const value = reportedNumber(hass, id);
    // One that has not changed since an earlier day is not of this one.
    const isOld = dayOrLater(context, changedAt(hass, id), day) === false;
    const now = isSure && !isOld ? value : undefined;
    // Silent alone, it has nothing to say about today, which the others do.
    if (day === context.today && value === undefined && !isLast) return [];
    // No distance is too long for a day: it can be one in metres on a bicycle.
    const totals = past && dailyTotals(hass, past, { ...hintsOf(hass, id), most: Infinity });
    const counted = totals
      ? (totals.days.get(day) ?? (totals.first === day ? now : undefined))
      : now;
    return counted !== undefined && counted > 0
      ? [{ kind, id, value: counted, unit: unitOf(hass, id) }]
      : [];
  });
}

/** One source counts: what still tells something before what fell silent, and a watch before a phone. */
function bestSteps(context: Context, devices: PersonalDevice[]): Steps | undefined {
  const all = devices.flatMap((device) =>
    (device.kinds.steps ?? []).map((id) => stepsOf(context, device, id)),
  );
  const isSilent = ({ today, last, totals }: Steps): boolean =>
    today.is === "missing" ||
    (today.is === "none" &&
      !totals?.days.has(context.yesterday) &&
      (last === undefined || dayAt(context, last) < context.yesterday));
  const rank = (steps: Steps): number =>
    Number(isSilent(steps)) * 4 +
    Number(steps.device.isPhone) * 2 +
    // A total of each day is surer than all steps since a phone was switched on, if it has one.
    Number(!steps.isRestarting);
  return all.sort((a, b) => rank(a) - rank(b))[0];
}

/** The seven days until today. */
const lastSevenDays = ({ today }: Context): string[] =>
  Array.from({ length: 7 }, (_, index) => daysAfter(today, index - 6));

/** Only where there is something besides today, which has a place of its own. */
function weekOf(context: Context, values: ReadonlyMap<string, number>): DayValue[] | undefined {
  const days = lastSevenDays(context).map((day): DayValue => {
    const value = values.get(day);
    return { day, ...(value !== undefined && { value }) };
  });
  return days.slice(0, -1).some(({ value }) => value !== undefined) ? days : undefined;
}

function movement(
  context: Context,
  devices: PersonalDevice[],
): Partial<Activity> & Pick<Activity, "silent"> {
  const { hass, today: day, yesterday } = context;
  const steps = bestSteps(context, devices);
  if (!steps) return { silent: [] };
  const { today, totals, device, id, sync, last, isWhole } = steps;
  const value = reportedNumber(hass, id);
  // Without a past, only the device itself can say that a value is that of yesterday. One that came
  // then can be all steps since a phone was switched on.
  const isLeft =
    sync !== undefined &&
    dayAt(context, sync) === yesterday &&
    dayOrLater(context, changedAt(hass, id), yesterday) !== false;
  const left = isLeft ? value : undefined;
  const before = totals ? totals.days.get(yesterday) : left;
  const isOpen = today.is === "none" || today.is === "unsure";
  const figures: DayFigures | undefined =
    isOpen && before !== undefined && before > 0
      ? { day: yesterday, steps: before, others: othersOn(context, device, yesterday, !totals) }
      : undefined;
  const days = new Map(totals?.days);
  days.delete(day);
  if (today.is === "known" && today.figures.steps > 0) days.set(day, today.figures.steps);
  const week = isWhole ? weekOf(context, days) : undefined;
  if (today.is === "none" && !figures && !isNear(context, last)) {
    const isNothing = last === undefined && value === undefined && !totals;
    return {
      ...(week && { week }),
      silent: isNothing
        ? []
        : [
            {
              what: "steps",
              ...(last !== undefined && { at: new Date(last) }),
              ...(last === undefined && !isWhole && { isUnsure: true }),
            },
          ],
    };
  }
  // Something that was never there is not missed.
  if (today.is === "missing" && hass.states[id]?.state !== "unavailable" && !today.stamp)
    return { silent: [] };
  return { today, ...(figures && { yesterday: figures }), ...(week && { week }), silent: [] };
}

/** Whether it is from today or from yesterday. */
const isNear = (context: Context, at: number | undefined): boolean =>
  at !== undefined && dayAt(context, at) >= context.yesterday;

const minutesOf = (hass: HomeAssistant, id: string, value: number): number =>
  (value * (DURATIONS[unitOf(hass, id)] ?? MINUTE)) / MINUTE;

/** What the whole of a night is read from: its own sensor, else its parts together. */
function nightIds({ kinds }: PersonalDevice): string[] {
  const whole = kinds.asleep?.[0];
  if (whole) return [whole];
  const [deep, light, rem] = [kinds.deep?.[0], kinds.light?.[0], kinds.rem?.[0]];
  return deep && light ? [deep, light, ...(rem ? [rem] : [])] : [];
}

const total = (values: (number | undefined)[]): number | undefined =>
  values.reduce<number | undefined>(
    (sum, value) => (sum === undefined || value === undefined ? undefined : sum + value),
    0,
  );

interface Sleep {
  device: PersonalDevice;
  night?: Night;
  /** When the last one ended or its values came; else the latest that they can be from. */
  at?: number;
  /** Whether they are older than the past goes back. */
  isOlder: boolean;
  isLoading: boolean;
  nights?: DayValue[];
}

function sleepOf(context: Context, device: PersonalDevice): Sleep | undefined {
  const { hass, now } = context;
  const { kinds } = device;
  const ids = nightIds(device);
  const [lead] = ids;
  if (!lead) return undefined;
  const pasts = ids.map((id) => ({ id, ...pastNow(context, id) }));
  const { isKnown, past } = pasts[0]!;
  const ended = timeOf(context, kinds.sleep_end?.[0]);
  const changes = pasts.flatMap((one) => (one.past ? (lastChange(one.past) ?? []) : []));
  const newest = changes.sort((a, b) => b.at - a.at)[0];
  const came = newest?.at ?? Math.max(...ids.map((id) => changedAt(hass, id)));
  // The end of a night says nothing about a length that was there before it began.
  const end = ended !== undefined && came < ended - NIGHT_MS ? undefined : ended;
  const proven = end ?? (newest && !newest.isOlder ? newest.at : undefined);
  const isOlder = proven === undefined && newest?.isOlder === true && pasts.every((p) => p.isWhole);
  const old = isOlder ? undefined : oldBy(context, ids, syncOf(context, device)?.at);
  // Of yesterday at the latest is not of yesterday.
  const at = proven ?? (old !== undefined && !isNear(context, old) ? old : undefined);
  const minutes = total(
    ids.map((id) => {
      const value = reportedNumber(hass, id);
      return value === undefined ? undefined : minutesOf(hass, id, value);
    }),
  );
  const hasMinutes = minutes !== undefined && minutes > 0;
  const isLoading = at === undefined && !isKnown;
  const night =
    hasMinutes && !isLoading && !isOlder
      ? {
          ...(at !== undefined && { day: dayAt(context, at) }),
          minutes,
          ...timesOf(context, device, end),
          parts: partsOf(hass, device, minutes),
        }
      : undefined;

  const minutesAt = (time: number): number | undefined =>
    total(
      pasts.map(({ id, past: own }) => {
        const value = own && valueAt(own, time);
        return value === undefined ? undefined : minutesOf(hass, id, value);
      }),
    );
  const endId = kinds.sleep_end?.[0];
  const ends = endId ? pastNow(context, endId, timeOf(context, endId)) : undefined;
  const hasEnds = (ends?.past?.points.length ?? 0) > 0;
  const isWhole = pasts.every((one) => one.isWhole) && (!hasEnds || ends!.isWhole);
  const values = new Map<string, number>();
  if (isWhole && past) {
    const marks = hasEnds
      ? ends!.past!.points
      : past.points.filter((point) => point.at > past.start);
    for (const [index, mark] of marks.entries()) {
      const next = marks[index + 1]?.at ?? Infinity;
      const time = Math.min(mark.at + NIGHT_VALUES_MS, next - 1, now.getTime());
      const day = dayAt(context, hasEnds ? mark.value : mark.at);
      const isNew = pasts.some(({ past: own }) => {
        const last = own && lastPoint(own, (point) => point.at <= time);
        return last !== undefined && last.at > mark.at - NIGHT_MS;
      });
      const value = isNew ? minutesAt(time) : undefined;
      if (value !== undefined && value > 0) values.set(day, Math.max(value, values.get(day) ?? 0));
    }
  }
  const nights = weekOf(context, values);
  return {
    device,
    ...(night && { night }),
    ...(at !== undefined && { at }),
    isOlder: isOlder && hasMinutes,
    isLoading,
    ...(nights && { nights }),
  };
}

function timesOf(
  context: Context,
  { kinds }: PersonalDevice,
  end: number | undefined,
): Pick<Night, "start" | "end"> {
  const start = timeOf(context, kinds.sleep_start?.[0]);
  const isNight =
    start !== undefined && end !== undefined && start < end && end - start < DURATIONS.d!;
  return isNight ? { start: new Date(start), end: new Date(end) } : {};
}

/** The parts of a night. Where they do not add up, one of them is that of another night. */
function partsOf(hass: HomeAssistant, { kinds }: PersonalDevice, whole: number): Night["parts"] {
  const parts = (["deep", "rem", "light", "awake"] as const).flatMap((kind) => {
    const id = kinds[kind]?.[0];
    const value = reportedNumber(hass, id);
    return id && value !== undefined && value > 0
      ? [{ kind, minutes: minutesOf(hass, id, value) }]
      : [];
  });
  const asleep = parts
    .filter(({ kind }) => kind !== "awake")
    .reduce((sum, { minutes }) => sum + minutes, 0);
  return Math.abs(asleep - whole) <= whole * PARTS_TOLERANCE ? parts : [];
}

/** The latest night counts; of the same one, that of a watch before that of a phone. */
function rest(
  context: Context,
  devices: PersonalDevice[],
): Partial<Activity> & Pick<Activity, "silent"> {
  const all = devices.flatMap((device) => sleepOf(context, device) ?? []);
  const rank = ({ at, night, isLoading }: Sleep): number => {
    if (night && isNear(context, at)) return 0;
    if (isLoading) return 1;
    return night && at === undefined ? 2 : 3;
  };
  const dayOfNight = ({ at }: Sleep): string => (at === undefined ? "" : dayAt(context, at));
  const [best] = all.sort(
    (a, b) =>
      rank(a) - rank(b) ||
      dayOfNight(b).localeCompare(dayOfNight(a)) ||
      Number(a.device.isPhone) - Number(b.device.isPhone),
  );
  if (!best) return { silent: [] };
  const { night, at, nights, isOlder } = best;
  const isShown = night !== undefined && (at === undefined || isNear(context, at));
  const isSilent = isOlder || (!isShown && at !== undefined && !isNear(context, at));
  return {
    ...(isShown && { night }),
    ...(nights && { nights }),
    silent: isSilent ? [{ what: "sleep", ...(at !== undefined && { at: new Date(at) }) }] : [],
  };
}

/**
 * A pulse or a weight. That the device was synchronised today says nothing about when it was
 * measured, so only a new value in the past proves that it is of today. Of a silent sensor, such as
 * a scale out of reach, the last value of the past counts.
 */
function measureOf(
  context: Context,
  device: PersonalDevice,
  kind: "resting_pulse" | "pulse" | "weight",
): Measure | undefined {
  const { hass, today } = context;
  const id = device.kinds[kind]?.[0];
  if (!id) return undefined;
  const reported = reportedNumber(hass, id);
  const isMissing = reported === undefined;
  const { isKnown, isWhole, past: all } = pastNow(context, id);
  // Zero is none of these values.
  const past = all && isMissing ? { ...all, points: all.points.filter((p) => p.value > 0) } : all;
  const value = isMissing ? past?.points.at(-1)?.value : reported;
  if (value === undefined || value <= 0) return undefined;
  const change = past && lastChange(past);
  const sync = syncOf(context, device)?.at;
  const changed =
    change && !change.isOlder ? Math.min(change.at, sync ?? Number.POSITIVE_INFINITY) : undefined;
  const isOlder = change?.isOlder === true && isWhole;
  const at = changed ?? (isOlder ? undefined : oldBy(context, [id], sync));
  const range = kind === "resting_pulse" && past && isWhole ? rangeOf(context, past) : undefined;
  return {
    kind,
    id,
    value,
    unit: unitOf(hass, id),
    isCurrent: changed !== undefined && dayAt(context, changed) === today,
    ...(at !== undefined && { at: new Date(at) }),
    isOlder,
    isLoading: !isKnown && at === undefined,
    ...(isMissing && { isMissing }),
    ...(range && { range }),
  };
}

function rangeOf(context: Context, { points, start }: Past): Measure["range"] {
  const first = daysAfter(context.today, -6);
  const values = points
    .filter(({ at }) => at > start && dayAt(context, at) >= first)
    .map(({ value }) => Math.round(value));
  const [low, high] = [Math.min(...values), Math.max(...values)];
  return values.length > 1 && low < high ? [low, high] : undefined;
}

/** A pulse at rest before any other; then the current one, and a watch before a phone. */
function heart(
  context: Context,
  devices: PersonalDevice[],
): Partial<Activity> & Pick<Activity, "silent"> {
  const all = (["resting_pulse", "pulse"] as const).flatMap((kind) =>
    devices.flatMap((device) => {
      // Its past is not read then, see `withPast`.
      if (kind === "pulse" && device.kinds.resting_pulse) return [];
      const measure = measureOf(context, device, kind);
      // A device that is in touch says nothing about a pulse that it does not tell.
      const sync = measure?.isMissing ? undefined : syncOf(context, device)?.at;
      return measure ? [{ device, measure, last: sync ?? measure.at?.getTime() }] : [];
    }),
  );
  const isSilent = ({ measure, last }: (typeof all)[number]): boolean =>
    !measure.isLoading && (last === undefined ? measure.isOlder : !isNear(context, last));
  const rank = (one: (typeof all)[number]): number =>
    Number(isSilent(one)) * 4 +
    Number(one.measure.kind === "pulse") * 2 +
    Number(one.device.isPhone);
  const [best] = all.sort((a, b) => rank(a) - rank(b));
  if (!best) return { silent: [] };
  if (!isSilent(best)) return { pulse: best.measure, silent: [] };
  const { at } = best.measure;
  return { silent: [{ what: "pulse", ...(at && { at }) }] };
}

/** The last weighing of all. */
const weighed = (context: Context, devices: PersonalDevice[]): Measure | undefined =>
  devices
    .flatMap((device) => measureOf(context, device, "weight") ?? [])
    .sort((a, b) => (b.at?.getTime() ?? 0) - (a.at?.getTime() ?? 0))[0];

/** All that the page shows. `devices` are those of one person. */
export function activityOf(
  hass: HomeAssistant,
  devices: PersonalDevice[],
  pasts: Pasts,
  now: Date,
  { hasWeight = true } = {},
): Activity {
  const today = dayOf(hass, now);
  const context: Context = { hass, pasts, now, today, yesterday: daysAfter(today, -1) };
  const parts = [movement(context, devices), rest(context, devices), heart(context, devices)];
  const weight = hasWeight ? weighed(context, devices) : undefined;
  return {
    ...parts[0],
    ...parts[1],
    ...parts[2],
    ...(weight && { weight }),
    silent: parts.flatMap(({ silent }) => silent),
    isLoading: withPast(devices).some((id) => pasts(id) === undefined),
  };
}
