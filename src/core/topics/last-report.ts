import { answerOf } from "../answer";
import { isRecord } from "../config";
import { reportedState } from "../state";
import type { HomeAssistant } from "../types";

/** As long as Home Assistant keeps the past, unless it is set up otherwise. */
const HISTORY_MS = 10 * 24 * 60 * 60_000;
/** Home Assistant writes down what happened a few seconds later. */
const SOON_MS = 10_000;
const RETRY_MS = 5 * 60_000;
/** Both sides round the same time differently. */
const SLACK_MS = 10;

/** The question about the past of an entity that fell silent at a certain time. */
interface Question {
  since: string | undefined;
  /** When to ask again; missing while it is asked, and when the answer is final. */
  askAt?: number;
  /** Whether an answer did not know of this silence yet. */
  wasLate?: boolean;
}

interface Report {
  state: string;
  /** In milliseconds. */
  at: number;
}

/** What each entity said before it fell silent. */
const reports = new Map<string, Report>();
const questions = new Map<string, Question>();
const listeners = new Set<() => void>();
const timers = new Set<ReturnType<typeof setTimeout>>();

/** Calls when something may be known now that was not, or when it is time to ask again. */
export function onLastReport(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function forgetLastReports(): void {
  reports.clear();
  questions.clear();
  for (const timer of timers) clearTimeout(timer);
  timers.clear();
}

/** What an entity says, or said last while it cannot be reached; nothing once it is gone. */
export const lastReport = (hass: HomeAssistant, id: string): string | undefined =>
  reportedState(hass, id) ?? (hass.states[id] ? reports.get(id)?.state : undefined);

/**
 * Remembers what these entities say. Of those that are silent it asks for the past, all in one
 * question: the page may have been opened later, or may have missed a report.
 */
export function followReports(hass: HomeAssistant, ids: string[]): void {
  const silent: string[] = [];
  for (const id of new Set(ids)) {
    const state = reportedState(hass, id);
    if (state !== undefined) {
      reports.set(id, { state, at: timeOf(hass.states[id]!.last_changed) ?? Date.now() });
      questions.delete(id);
    } else if (hass.states[id]) silent.push(id);
  }
  if (!hass.callWS) return;
  const now = Date.now();
  const wanted = silent.filter((id) => {
    const question = questions.get(id);
    if (!question || question.since !== hass.states[id]!.last_changed) return true;
    return question.askAt !== undefined && now >= question.askAt;
  });
  if (wanted.length > 0) void ask(hass, wanted);
}

async function ask(hass: HomeAssistant, ids: string[]): Promise<void> {
  const asked = ids.map((id) => {
    const since = hass.states[id]!.last_changed;
    const before = questions.get(id);
    const question: Question = {
      since,
      wasLate: before?.since === since && before?.wasLate,
    };
    questions.set(id, question);
    return { id, question };
  });
  const past = await pastOf(hass, ids);
  for (const { id, question } of asked) {
    // It has spoken or fallen silent again meanwhile.
    if (questions.get(id) !== question) continue;
    const { report, silentAt } = readPast(past?.[id]);
    const seen = reports.get(id);
    if (report && (!seen || report.at > seen.at)) reports.set(id, report);
    const since = timeOf(question.since);
    const isCurrent = since !== undefined && silentAt !== undefined && silentAt >= since - SLACK_MS;
    if (isCurrent) continue;
    const isUsable = report !== undefined || silentAt !== undefined;
    // Home Assistant leaves out a state that repeats, so the second answer may look old as well.
    if (isUsable && question.wasLate) continue;
    question.wasLate = isUsable;
    remindIn(question, isUsable ? SOON_MS : RETRY_MS);
  }
  tell();
}

function remindIn(question: Question, delay: number): void {
  question.askAt = Date.now() + delay;
  const timer = setTimeout(() => {
    timers.delete(timer);
    tell();
  }, delay);
  timers.add(timer);
}

function tell(): void {
  for (const listener of [...listeners]) listener();
}

async function pastOf(
  hass: HomeAssistant,
  entity_ids: string[],
): Promise<Record<string, unknown> | undefined> {
  const question = {
    type: "history/history_during_period",
    start_time: new Date(Date.now() - HISTORY_MS).toISOString(),
    entity_ids,
    minimal_response: true,
    no_attributes: true,
  };
  try {
    const answer = await answerOf(hass.callWS!<unknown>(question), () => new Error("no answer"));
    return isRecord(answer) ? answer : undefined;
  } catch (error) {
    console.warn("Full House: the history of the detectors could not be read", error);
    return undefined;
  }
}

const SILENT = new Set(["unavailable", "unknown", ""]);

/** The last report, and since when the past knows the entity to be silent, if it ends so. */
function readPast(rows: unknown): { report?: Report; silentAt?: number } {
  const past = (Array.isArray(rows) ? rows : [])
    .filter(isRecord)
    .map(({ s, lu }) => ({ state: String(s), at: Number(lu) * 1000 }))
    .filter(({ at }) => Number.isFinite(at));
  const last = past.at(-1);
  return {
    report: past.filter(({ state }) => !SILENT.has(state)).at(-1),
    silentAt: last && SILENT.has(last.state) ? last.at : undefined,
  };
}

function timeOf(text: string | undefined): number | undefined {
  const time = Date.parse(text ?? "");
  return Number.isNaN(time) ? undefined : time;
}
