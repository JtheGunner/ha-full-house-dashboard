/**
 * Finds out from the past of this home what belongs together. The past is read from Home Assistant
 * and forgotten again; only what was found stays, in this browser.
 */
import { answerOf } from "../answer";
import { isRecord } from "../config";
import type { HomeAssistant } from "../types";
import { calculate } from "./calculate";
import { Pace } from "./pace";
import { addRow, isWorthReading, type IsPrivate, relevantEntities } from "./recording";
import { isMeasured } from "./senses";
import { thinned } from "./power";
import {
  dropFound,
  type Found,
  keepFound,
  keepStarted,
  readFound,
  readStarted,
  signatureOf,
} from "./remembered-relations";
import type { Change, Kind, Recorded, Recording, Relation } from "./types";

const DAY = 24 * 60 * 60_000;
const HISTORY_DAYS = 7;
/** How many entities one question is about. A meter can have thousands of values a day. */
const SWITCHING_AT_ONCE = 20;
const MEASURING_AT_ONCE = 4;
/** A small computer needs time for other things between two questions. */
const REST_MS = 250;
/** New devices often come one after the other; not each of them is worth a calculation. */
const AFTER_SUCCESS_MS = 10 * 60_000;
const AFTER_FAILURE_MS = 60 * 60_000;
/** When the page was left or broke down meanwhile, the next one does not begin again at once. */
const AFTER_BREAK_MS = 15 * 60_000;
/** With more that cannot be read, something is wrong in the home, such as a network that is down. */
const MOST_UNREAD = 0.2;
/** What changes more often, about every six seconds, would only fill the memory. */
const MOST_CHANGES = 100_000;

/** Nothing until the browser was asked for it. */
let found: Found | undefined;
let isRead = false;
/** Stops the calculation that is running. */
let running: AbortController | undefined;
let askAt = 0;
/** What the entities that count depend on, as it was when they were last compared. */
let compared: readonly unknown[] | undefined;
/** Whether others count than those that the result is about. */
let areOthers = false;
const NOTHING: Relation[] = [];
const listeners = new Set<() => void>();

export function onRelations(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Also what the browser keeps. */
export function forgetRelations(): void {
  running?.abort();
  running = undefined;
  found = undefined;
  isRead = false;
  askAt = 0;
  compared = undefined;
  areOthers = false;
  dropFound();
}

function foundBefore(): Found | undefined {
  if (!isRead) found = readFound();
  isRead = true;
  return found;
}

/** What is known to belong together; nothing until it was calculated once. */
export const relationsOf = (hass: HomeAssistant): Relation[] | undefined =>
  hass.callWS ? foundBefore()?.relations : NOTHING;

/**
 * Calculates the relations when there are none, when they are a day old or when other entities count.
 * It may be called with every new state. Values for which `isPrivate` is true are never read;
 * `reasons` are what that depends on, compared by identity.
 */
export function askForRelations(
  hass: HomeAssistant,
  isPrivate?: IsPrivate,
  reasons: readonly unknown[] = [],
): void {
  if (!hass.callWS || running || isStarting(hass)) return;
  const basis = [hass.entities, hass.devices, ...reasons];
  if (compared?.length !== basis.length || basis.some((it, index) => it !== compared![index])) {
    compared = basis;
    compareWith(relevantEntities(hass, isPrivate));
  }
  if (Date.now() < askAt || !isDue()) return;
  // Another tab may have done it in the meantime, or is doing it.
  const before = found;
  found = readFound() ?? found;
  const relevant = relevantEntities(hass, isPrivate);
  compareWith(relevant);
  if (!isDue()) return found === before ? undefined : tell();
  const started = readStarted();
  if (started !== undefined && Date.now() < started + AFTER_BREAK_MS) {
    askAt = started + AFTER_BREAK_MS;
    return;
  }
  running = new AbortController();
  keepStarted(Date.now());
  void find(hass, relevant, running);
}

function isDue(): boolean {
  if (!found || areOthers) return true;
  return Date.now() >= found.calculatedAt + (found.retryAfter ?? DAY);
}

/** What is gone, hidden or private by now is forgotten at once, not only with the next result. */
function compareWith(relevant: Recorded[]): void {
  const before = foundBefore();
  areOthers = before !== undefined && before.entities.join() !== signatureOf(relevant).join();
  if (before && areOthers) leaveOutOthers(before, relevant);
}

const tell = (): void => {
  for (const listener of [...listeners]) listener();
};

/** While it starts, entities are still missing. */
const isStarting = ({ config }: HomeAssistant): boolean =>
  config?.state !== undefined && config.state !== "RUNNING";

/** What is gone, hidden or private by now is not shown until the next result, either. */
function leaveOutOthers(before: Found, entities: Recorded[]): void {
  const ids = new Set(entities.map(({ id }) => id));
  const devices = new Set(entities.map(({ device }) => device));
  const without = (item: Relation): Relation => ({
    ...item,
    candidates: item.candidates!.filter((id) => ids.has(id)),
  });
  const isThere = ({ relation, b }: Relation): boolean => {
    if (relation === "machine") return true;
    return relation === "result" ? devices.has(b) : ids.has(b);
  };
  const relations = before.relations
    .filter((item) => ids.has(item.a) && isThere(item))
    .map((item) => (item.candidates?.every((id) => ids.has(id)) === false ? without(item) : item));
  if (
    relations.length === before.relations.length &&
    relations.every((item, index) => item === before.relations[index])
  )
    return;
  found = { ...before, relations };
  keepFound(found);
}

async function find(
  hass: HomeAssistant,
  relevant: Recorded[],
  job: AbortController,
): Promise<void> {
  const { signal } = job;
  try {
    const readable = relevant.filter((entity) => isWorthReading(hass, entity));
    const relations =
      readable.length === 0 ? [] : await calculate(await record(hass, readable, signal), signal);
    signal.throwIfAborted();
    const unread = relevant.length - readable.length;
    found = {
      relations: [...relations, ...relationsWithout(readable, relevant)],
      entities: signatureOf(relevant),
      calculatedAt: Date.now(),
      // Twice as long each time: what is gone for good must not be asked for every hour.
      ...(unread > MOST_UNREAD * relevant.length && {
        retryAfter: Math.min(2 * (found?.retryAfter ?? AFTER_FAILURE_MS / 2), DAY),
      }),
    };
    keepFound(found);
    areOthers = false;
    askAt = Date.now() + AFTER_SUCCESS_MS;
  } catch (error) {
    if (signal.aborted) return;
    console.warn("Full House: what belongs together could not be found out", error);
    askAt = Date.now() + AFTER_FAILURE_MS;
  }
  keepStarted(undefined);
  running = undefined;
  tell();
}

/** What was known about those that could not be read now. It stays until they can be. */
function relationsWithout(readable: Recorded[], relevant: Recorded[]): Relation[] {
  const read = new Set(readable.map(({ id }) => id));
  const unread = new Set(relevant.flatMap(({ id }) => (read.has(id) ? [] : [id])));
  return (found?.relations ?? []).filter(({ a, b }) => unread.has(a) || unread.has(b));
}

const noAnswer = (): Error => new Error("no answer");

/** Reads the past, one question after the other. The first that is refused ends it. */
async function record(
  hass: HomeAssistant,
  entities: Recorded[],
  signal: AbortSignal,
): Promise<Recording> {
  const end = Date.now();
  const start = end - HISTORY_DAYS * DAY;
  const history = Object.fromEntries(entities.map(({ id }): [string, Change[]] => [id, []]));
  const pace = new Pace();
  for (const group of groupsOf(entities)) {
    let asked = group;
    for (let from = start; from < end && asked.length > 0; from += DAY) {
      const question = {
        type: "history/history_during_period",
        start_time: new Date(from).toISOString(),
        end_time: new Date(Math.min(from + DAY, end)).toISOString(),
        entity_ids: asked.map(({ id }) => id),
        minimal_response: true,
        no_attributes: true,
      };
      const answer = await answerOf(hass.callWS!<unknown>(question), noAnswer);
      await pace.pause();
      for (const { id, kind } of asked)
        await readDay(history[id]!, kind, isRecord(answer) ? answer[id] : undefined, from, pace);
      asked = asked.filter(({ id }) => {
        const isReadable = history[id]!.length <= MOST_CHANGES;
        if (!isReadable) history[id] = [];
        return isReadable;
      });
      await pace.pause(REST_MS);
      signal.throwIfAborted();
    }
  }
  return { start, end, entities, history };
}

/** Adds the changes of a day. Of the power only its means are kept, as there can be very many. */
async function readDay(
  changes: Change[],
  kind: Kind,
  rows: unknown,
  from: number,
  pace: Pace,
): Promise<void> {
  const day = kind === "power" ? [] : changes;
  for (const row of Array.isArray(rows) ? rows : []) {
    addRow(day, kind, row, from);
    if (pace.isDue()) await pace.pause();
  }
  if (kind !== "power") return;
  const steps = thinned(day, from, from + DAY);
  for (;;) {
    const step = steps.next();
    if (pace.isDue()) await pace.pause();
    if (!step.done) continue;
    for (const change of step.value) changes.push(change);
    return;
  }
}

function groupsOf(entities: Recorded[]): Recorded[][] {
  const measuring = entities.filter(({ kind }) => isMeasured(kind));
  const switching = entities.filter(({ kind }) => !isMeasured(kind));
  return [...partsOf(switching, SWITCHING_AT_ONCE), ...partsOf(measuring, MEASURING_AT_ONCE)];
}

const partsOf = <T>(items: T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, (index + 1) * size),
  );
