/** Answers of Home Assistant that are asked for once for all cards, kept, and asked for again. */
import { answerOf } from "../answer";
import { isRecord } from "../config";
import type { HomeAssistant } from "../types";

export const RETRY_MS = 5 * 60_000;

export type AnswerState<T> = { is: "loading" } | { is: "failed" } | { is: "known"; value: T };

export interface Question<T> {
  /** Tells it from the other questions of the same user. */
  key: string;
  /** The day at home that is asked about, where the answer depends on it. */
  day?: string;
  /** Fails where there is no answer that can be read. */
  read: () => Promise<T>;
  /** How long an answer is good enough. */
  keepMs: (value: T) => number;
}

interface Entry<T> {
  /** What was known stays while the same day is asked about anew, and when that fails. */
  state: AnswerState<T>;
  day?: string;
  isAsking: boolean;
  askAt: number;
}

const NO_CONNECTION = {};

export class KeptAnswers<T> {
  private entriesOf = new WeakMap<object, Map<string, Entry<T>>>();
  private readonly listeners = new Set<() => void>();

  /** `name` says in the log what could not be read. */
  constructor(private readonly name: string) {}

  listen(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  forget(): void {
    this.entriesOf = new WeakMap();
  }

  /** What is known now. Asks when that is nothing, or too old. */
  stateOf(hass: HomeAssistant, question: Question<T>): AnswerState<T> {
    if (!hass.callWS) return { is: "failed" };
    const connection = hass.connection ?? NO_CONNECTION;
    const entries = this.entriesOf.get(connection) ?? new Map<string, Entry<T>>();
    this.entriesOf.set(connection, entries);
    const key = `${hass.user?.id ?? ""} ${question.key}`;
    const before = entries.get(key);
    // What was read yesterday knows only a part of that day.
    const known = before?.day === question.day ? before : undefined;
    if (known && (known.isAsking || Date.now() < known.askAt)) return known.state;
    // A new entry each time, so that a late answer about the day before only reaches the old one.
    const entry: Entry<T> = {
      state: known?.state ?? { is: "loading" },
      day: question.day,
      isAsking: true,
      askAt: 0,
    };
    entries.set(key, entry);
    void this.ask(entry, question);
    return entry.state;
  }

  private async ask(entry: Entry<T>, { read, keepMs }: Question<T>): Promise<void> {
    try {
      const value = await read();
      entry.state = { is: "known", value };
      entry.askAt = Date.now() + keepMs(value);
    } catch (error) {
      console.warn(`Full House: ${this.name} could not be read`, error);
      if (entry.state.is !== "known") entry.state = { is: "failed" };
      entry.askAt = Date.now() + RETRY_MS;
    }
    entry.isAsking = false;
    for (const listener of [...this.listeners]) listener();
  }
}

/** Asks Home Assistant; what is no object cannot be read and counts as no answer. */
export async function recordOf(
  hass: HomeAssistant,
  message: { type: string; [key: string]: unknown },
): Promise<Record<string, unknown>> {
  const answer = await answerOf(hass.callWS!<unknown>(message), () => new Error("no answer"));
  if (!isRecord(answer)) throw new Error("not an answer");
  return answer;
}
