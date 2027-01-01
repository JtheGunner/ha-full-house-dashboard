/** The last seven days of the values of one person, asked for once and only by the cards they see. */
import { answerOf } from "../answer";
import { isRecord } from "../config";
import type { HomeAssistant } from "../types";
import { dayOf, daysAfter, homeTime } from "./events";
import { joined, lastChange, pastOfHistory, pastOfStatistics, type Past } from "./past-values";

/** The past changes slowly, and reading it costs Home Assistant something. */
const KEEP_MS = 60 * 60_000;
const RETRY_MS = 5 * 60_000;
/** One more than the page shows, because a day is told by what was there before. */
const DAYS = 7;
/** A weight can be many weeks old. */
const LONG_DAYS = 365;

/** What is known of the past of a sensor. */
export interface KnownPast {
  /** Missing where Home Assistant did not answer or has nothing. */
  past?: Past;
  /** Whether it reaches back over all seven days. */
  isWhole: boolean;
}

interface Entry {
  known?: KnownPast;
  /** The day at home on which it was read. After midnight, it says nothing of the new day. */
  day: string;
  isAsking: boolean;
  askAt: number;
}

const entries = new Map<string, Entry>();
const listeners = new Set<() => void>();

export function onActivityPast(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function forgetActivityPasts(): void {
  entries.clear();
}

const keyOf = (hass: HomeAssistant, id: string): string => `${hass.user?.id ?? ""} ${id}`;

/** What is known of the past of a sensor today; nothing while it is asked for. */
export function pastOf(hass: HomeAssistant, id: string, now: Date): KnownPast | undefined {
  if (!hass.callWS) return { isWhole: false };
  const entry = entries.get(keyOf(hass, id));
  return entry?.day === dayOf(hass, now) ? entry.known : undefined;
}

/** Asks for the past of these sensors, all at once for all cards. */
export function askPasts(hass: HomeAssistant, ids: string[], now = new Date()): void {
  if (!hass.callWS) return;
  const today = dayOf(hass, now);
  const wanted = ids.filter((id) => {
    const entry = entries.get(keyOf(hass, id));
    return !entry || (!entry.isAsking && (entry.day !== today || Date.now() >= entry.askAt));
  });
  if (wanted.length > 0) void ask(hass, wanted, today);
}

async function ask(hass: HomeAssistant, ids: string[], today: string): Promise<void> {
  const asked = ids.map((id) => {
    const key = keyOf(hass, id);
    const before = entries.get(key);
    const entry: Entry = {
      known: before?.day === today ? before.known : undefined,
      day: today,
      isAsking: true,
      askAt: 0,
    };
    entries.set(key, entry);
    return { id, entry };
  });
  const answers = await readPasts(hass, ids, today);
  for (const { id, entry } of asked) {
    const known = answers.get(id) ?? { isWhole: false };
    const isFailed = !known.past || !known.isWhole;
    // What was known an hour ago is better than nothing.
    entry.known = isFailed && entry.known?.past ? entry.known : known;
    entry.isAsking = false;
    entry.askAt = Date.now() + (isFailed ? RETRY_MS : KEEP_MS);
  }
  for (const listener of [...listeners]) listener();
}

type Rows = (id: string) => unknown;

async function question(
  hass: HomeAssistant,
  what: Record<string, unknown>,
): Promise<Rows | undefined> {
  try {
    const answer = await answerOf(hass.callWS!<unknown>(what as { type: string }), () => {
      return new Error("no answer");
    });
    return (id) => (isRecord(answer) ? answer[id] : undefined);
  } catch (error) {
    console.warn("Full House: the last seven days could not be read", error);
    return undefined;
  }
}

const historyOf = (
  hass: HomeAssistant,
  entity_ids: string[],
  start: number,
): Promise<Rows | undefined> =>
  question(hass, {
    type: "history/history_during_period",
    start_time: new Date(start).toISOString(),
    entity_ids,
    minimal_response: true,
    no_attributes: true,
  });

const statisticsOf = (
  hass: HomeAssistant,
  statistic_ids: string[],
  start: number,
  period: "hour" | "day",
): Promise<Rows | undefined> =>
  question(hass, {
    type: "recorder/statistics_during_period",
    start_time: new Date(start).toISOString(),
    statistic_ids,
    period,
    types: ["state", "min", "max"],
  });

/**
 * The statistics of a sensor that has some, and the history of the others. The statistics only know
 * the hour and come late, so the history tells the last two days of every sensor.
 */
async function readPasts(
  hass: HomeAssistant,
  ids: string[],
  today: string,
): Promise<ReadonlyMap<string, KnownPast>> {
  const startOf = (days: number): number => homeTime(hass, daysAfter(today, -days)).getTime();
  const [week, yesterday] = [startOf(DAYS), startOf(1)];
  const hasStatistics = (id: string): boolean =>
    typeof hass.states[id]?.attributes.state_class === "string";
  const counted = ids.filter(hasStatistics);
  const others = ids.filter((id) => !hasStatistics(id));
  const some = <T>(list: string[], read: () => Promise<T>): Promise<T | undefined> =>
    list.length > 0 ? read() : Promise.resolve(undefined);
  const [statistics, recent, history] = await Promise.all([
    some(counted, () => statisticsOf(hass, counted, week, "hour")),
    some(counted, () => historyOf(hass, counted, yesterday)),
    some(others, () => historyOf(hass, others, week)),
  ]);
  const pasts = new Map<string, KnownPast>();
  for (const id of others)
    if (history) pasts.set(id, { past: pastOfHistory(history(id), week), isWhole: true });
  for (const id of counted) {
    const older = statistics && pastOfStatistics(hass, statistics(id), week);
    const newer = recent && pastOfHistory(recent(id), yesterday);
    // The statistics alone cannot tell what is new since the last hour.
    if (newer && newer.points.length > 0)
      pasts.set(id, { past: older ? joined(older, newer) : newer, isWhole: older !== undefined });
  }
  for (const [id, { past }] of pasts) if (past?.points.length === 0) pasts.delete(id);

  const unchanged = counted.filter((id) => {
    const past = pasts.get(id)?.past;
    return past !== undefined && lastChange(past)?.isOlder === true;
  });
  const year = startOf(LONG_DAYS);
  const long = await some(unchanged, () => statisticsOf(hass, unchanged, year, "day"));
  for (const id of unchanged) {
    const { past, isWhole } = pasts.get(id)!;
    const older = long && pastOfStatistics(hass, long(id), year);
    if (older && older.points.length > 0) pasts.set(id, { past: joined(older, past!), isWhole });
  }
  return pasts;
}
