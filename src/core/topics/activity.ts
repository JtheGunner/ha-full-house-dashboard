/**
 * What the devices of one person say about today, the last night and the last seven days, and from
 * when that is. The dates of the device count first, then its past. What is missing, unknown or old
 * is never taken for a value of today.
 */
import type { Discovery } from "../discovery/discovery";
import { hasPageValues, isMe, type PersonalDevice } from "../discovery/personal";
import { DAILY_KINDS, type DailyKind, type ValueKind } from "../discovery/value-kinds";
import { DURATIONS, reportedNumber, reportedState } from "../state";
import type { HomeAssistant } from "../types";
import type { KnownPast } from "./activity-store";
import { dayOf, daysAfter } from "./events";
import {
  dailyTotals,
  lastChange,
  lastPoint,
  valueAt,
  valueOf,
  withNow,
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

/** `loading` and `unsure`: it is not known yet, or not at all, whether the values are from today. */
export type Today =
  | { is: "known"; figures: DayFigures; stamp?: Stamp }
  | { is: "none"; stamp?: Stamp }
  | { is: "loading" }
  | { is: "unsure" };

export interface DayValue {
  day: string;
  value?: number;
}

export interface Night {
  /** The day on which it ended. */
  day: string;
  minutes: number;
  start?: Date;
  end?: Date;
  /** Deep, REM and light sleep and the time awake, only where they fit the whole. */
  parts: { kind: ValueKind; minutes: number }[];
}

/** A value that does not start anew with each day. */
export interface Measure extends Amount {
  /** Whether it is from today or confirmed by a device that is in touch. */
  isCurrent: boolean;
  /** When it came; missing while nobody knows. */
  at?: Date;
  /** Whether it has been there longer than the past goes back. */
  isOlder: boolean;
  isLoading: boolean;
  /** The lowest and the highest of the last seven days, if they differ. */
  range?: [low: number, high: number];
}

export interface Silent {
  what: "steps" | "sleep" | "pulse";
  /** Missing where nobody knows it any more. */
  at?: Date;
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

/** The devices of the user who is logged in, and of nobody else. */
export const myDevices = (
  hass: HomeAssistant,
  { personal }: Pick<Discovery, "personal">,
): PersonalDevice[] => personal.filter(({ owner }) => isMe(hass, owner));

export const ACTIVITY_ICON = "mdi:walk";

/** Whether the page has something for the user who is logged in. */
export const hasOwnActivity = (
  hass: HomeAssistant,
  discovery: Pick<Discovery, "personal">,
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
/** A resting pulse can well be the same for so many days. */
const SAME_PULSE_DAYS = 2;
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

const unitOf = (hass: HomeAssistant, id: string): string => {
  const unit = hass.states[id]?.attributes.unit_of_measurement;
  return typeof unit === "string" ? unit : "";
};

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
  const sync = syncOf(context, device);
  const { isKnown, isWhole, past } = pastNow(context, id);
  const totals = past && dailyTotals(hass, past);
  const reached = past && lastPoint(past, (point) => point.value > 0);
  const last = sync?.at ?? (reached && reached.at > past!.start ? reached.at : undefined);
  const stamp: Stamp | undefined =
    last === undefined ? undefined : { at: new Date(last), isSync: !!sync, by: sync?.by ?? id };
  const isSynced = sync !== undefined && dayAt(context, sync.at) === today;
  const at = { ...(stamp && { stamp }) };

  const decide = (): Today => {
    const known = (steps: number): Today => ({
      is: "known",
      figures: { day: today, steps, others: othersOn(context, device, today, isSynced) },
      ...at,
    });
    if (value === undefined || (sync && !isSynced)) return { is: "none", ...at };
    // A start of Home Assistant can only make this time newer, never older.
    const changed = changedAt(hass, id);
    const isOld = Number.isFinite(changed) && dayAt(context, changed) < today;
    if (value > 0 && isOld) return { is: "none", ...at };
    if (value <= 0) {
      // Zero is what a counter begins with, whether or not anybody wears the watch.
      if (isSynced) return known(0);
      return isKnown ? { is: "none", ...at } : { is: "loading" };
    }
    if (!totals) {
      if (isSynced) return known(value);
      return { is: isKnown ? "unsure" : "loading" };
    }
    const steps =
      totals.days.get(today) ?? (isSynced && totals.first === today ? value : undefined);
    if (steps !== undefined) return known(steps);
    return totals.unclear.has(today) ? { is: "unsure" } : { is: "none", ...at };
  };
  return {
    device,
    id,
    today: decide(),
    ...(sync && { sync: sync.at }),
    ...(last !== undefined && { last }),
    ...(totals && { totals }),
    isWhole,
    isRestarting: totals?.isRestarting !== false,
  };
}

/** What else the same device counted on a day. `isSure`: the device itself says that it is from today. */
function othersOn(
  context: Context,
  { kinds }: PersonalDevice,
  day: string,
  isSure: boolean,
): Amount[] {
  const { hass } = context;
  return DAILY_KINDS.filter(
    (kind): kind is Exclude<DailyKind, "steps"> => kind !== "steps",
  ).flatMap((kind) => {
    const id = kinds[kind]?.[0];
    if (!id) return [];
    const { past } = pastNow(context, id);
    const now = isSure ? reportedNumber(hass, id) : undefined;
    // Silent now, it has nothing to say about today either.
    if (day === context.today && reportedNumber(hass, id) === undefined) return [];
    const totals = past && dailyTotals(hass, past);
    const value = totals ? (totals.days.get(day) ?? (totals.first === day ? now : undefined)) : now;
    return value !== undefined && value > 0 ? [{ kind, id, value, unit: unitOf(hass, id) }] : [];
  });
}

/** One source counts: what still tells something before what fell silent, and a watch before a phone. */
function bestSteps(context: Context, devices: PersonalDevice[]): Steps | undefined {
  const all = devices.flatMap((device) =>
    (device.kinds.steps ?? []).map((id) => stepsOf(context, device, id)),
  );
  const isSilent = ({ today, last, totals }: Steps): boolean =>
    today.is === "none" &&
    !totals?.days.has(context.yesterday) &&
    (last === undefined || dayAt(context, last) < context.yesterday);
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
  const left = sync !== undefined && dayAt(context, sync) === yesterday ? value : undefined;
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
        : [{ what: "steps", ...(last !== undefined && { at: new Date(last) }) }],
    };
  }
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
  /** When the last one ended or its values came. */
  at?: number;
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
  const end = timeOf(context, kinds.sleep_end?.[0]);
  const change = past && lastChange(past);
  const at = end ?? (change && !change.isOlder ? change.at : undefined);
  const minutes = total(
    ids.map((id) => {
      const value = reportedNumber(hass, id);
      return value === undefined ? undefined : minutesOf(hass, id, value);
    }),
  );
  const isNight = minutes !== undefined && minutes > 0;
  const night =
    isNight && at !== undefined
      ? {
          day: dayAt(context, at),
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
      const value = minutesAt(time);
      if (value !== undefined && value > 0) values.set(day, Math.max(value, values.get(day) ?? 0));
    }
  }
  const nights = weekOf(context, values);
  return {
    device,
    ...(night && { night }),
    ...(at !== undefined && { at }),
    isLoading: end === undefined && !isKnown,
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

/** The newest night counts; of the same one, that of a watch before that of a phone. */
function rest(
  context: Context,
  devices: PersonalDevice[],
): Partial<Activity> & Pick<Activity, "silent"> {
  const all = devices.flatMap((device) => sleepOf(context, device) ?? []);
  const rank = ({ at, night, isLoading }: Sleep): number =>
    isLoading || (night && isNear(context, at)) ? 0 : 1;
  const [best] = all.sort(
    (a, b) => rank(a) - rank(b) || Number(a.device.isPhone) - Number(b.device.isPhone),
  );
  if (!best) return { silent: [] };
  const { night, at, nights, isLoading } = best;
  const isShown = night !== undefined && isNear(context, at);
  const isSilent = !isShown && !isLoading && at !== undefined && !isNear(context, at);
  return {
    ...(isShown && { night }),
    ...(nights && { nights }),
    silent: isSilent ? [{ what: "sleep", at: new Date(at) }] : [],
  };
}

function measureOf(
  context: Context,
  device: PersonalDevice,
  kind: "resting_pulse" | "pulse" | "weight",
): Measure | undefined {
  const { hass, today } = context;
  const id = device.kinds[kind]?.[0];
  const value = reportedNumber(hass, id);
  if (!id || value === undefined || value <= 0) return undefined;
  const { isKnown, past } = pastNow(context, id);
  const change = past && lastChange(past);
  const changed = change && !change.isOlder ? change.at : undefined;
  // Nobody steps on a scale because the watch was synchronised.
  const sync = kind === "weight" ? undefined : syncOf(context, device)?.at;
  const isSynced = sync !== undefined && dayAt(context, sync) === today;
  const since = daysAfter(today, kind === "resting_pulse" ? -SAME_PULSE_DAYS : 0);
  const isNew = changed !== undefined && dayAt(context, changed) >= since;
  const isCurrent = isSynced
    ? isNew || !past
    : sync === undefined && changed !== undefined && dayAt(context, changed) === today;
  const at = changed ?? (past || sync === undefined ? undefined : sync);
  const range = kind === "resting_pulse" && past ? rangeOf(context, past) : undefined;
  return {
    kind,
    id,
    value,
    unit: unitOf(hass, id),
    isCurrent,
    ...(at !== undefined && { at: new Date(at) }),
    isOlder: change?.isOlder === true,
    isLoading: !isKnown && sync === undefined,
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
      const measure = measureOf(context, device, kind);
      const sync = syncOf(context, device)?.at;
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
