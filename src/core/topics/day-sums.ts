/** What counters and costs added on each of the last seven days at home. */
import { isRecord } from "../config";
import type { HomeAssistant } from "../types";
import { dayOf, daysAfter, homeTime } from "./events";
import { KeptAnswers, recordOf } from "./kept-answers";

/** Reading the past costs Home Assistant something. */
const KEEP_MS = 60 * 60_000;
const DAYS = 7;

/** By the day at home, in kWh or in the currency; a day of which nothing is known is missing. */
export type DaySums = ReadonlyMap<string, number>;
type Sums = ReadonlyMap<string, DaySums>;
export type SumsState = { is: "loading" } | { is: "failed" } | { is: "known"; sums: Sums };

const answers = new KeptAnswers<Sums>("the sums per day");

export const onDaySums = (listener: () => void): (() => void) => answers.listen(listener);

export const forgetDaySums = (): void => answers.forget();

/** The sums of these statistics, which need not have an entity. */
export function daySums(hass: HomeAssistant, ids: string[], now: Date): SumsState {
  if (ids.length === 0) return { is: "known", sums: new Map() };
  const wanted = [...new Set(ids)].sort();
  const today = dayOf(hass, now);
  const state = answers.stateOf(hass, {
    key: wanted.join(" "),
    day: today,
    read: () => readSums(hass, wanted, today),
    keepMs: () => KEEP_MS,
  });
  return state.is === "known" ? { is: "known", sums: state.value } : state;
}

async function readSums(hass: HomeAssistant, ids: string[], today: string): Promise<Sums> {
  const answer = await recordOf(hass, {
    type: "recorder/statistics_during_period",
    start_time: homeTime(hass, daysAfter(today, 1 - DAYS)).toISOString(),
    statistic_ids: ids,
    period: "day",
    types: ["change"],
    units: { energy: "kWh" },
  });
  return new Map(ids.map((id) => [id, sumsOf(hass, answer[id])]));
}

function sumsOf(hass: HomeAssistant, rows: unknown): DaySums {
  const sums = new Map<string, number>();
  for (const { start, change } of (Array.isArray(rows) ? rows : []).filter(isRecord)) {
    const at = new Date(typeof start === "number" ? start : NaN);
    if (typeof change !== "number" || Number.isNaN(at.getTime())) continue;
    sums.set(dayOf(hass, at), change);
  }
  return sums;
}
