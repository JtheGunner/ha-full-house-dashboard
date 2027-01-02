/**
 * Finds out from the past of this home what belongs together. The past is read from Home Assistant
 * and forgotten again; only what was found stays, in this browser.
 */
import { answerOf } from "../answer";
import { isRecord } from "../config";
import type { HomeAssistant } from "../types";
import { calculate } from "./calculate";
import { Pace } from "./pace";
import { addRow, isWorthReading, isMeasured, type IsPrivate, relevantEntities } from "./recording";
import { dropFound, type Found, keepFound, readFound, signatureOf } from "./remembered-relations";
import type { Change, Recorded, Recording, Relation } from "./types";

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

/** Nothing until the browser was asked for it. */
let found: Found | undefined;
let isRead = false;
/** Stops the calculation that is running. */
let running: AbortController | undefined;
let askAt = 0;
/** The registries that the entities were last compared with. */
let compared: [entities: unknown, devices: unknown] | undefined;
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
 * It may be called with every new state. Values for which `isPrivate` is true are never read.
 */
export function askForRelations(hass: HomeAssistant, isPrivate?: IsPrivate): void {
  const now = Date.now();
  if (!hass.callWS || running || now < askAt || isStarting(hass)) return;
  const before = foundBefore();
  const isFresh = before !== undefined && now < before.calculatedAt + DAY;
  if (isFresh && compared?.[0] === hass.entities && compared[1] === hass.devices) return;
  compared = [hass.entities, hass.devices];
  const entities = relevantEntities(hass, isPrivate);
  const signature = signatureOf(entities);
  const isSame = before?.entities.join() === signature.join();
  if (isFresh && isSame) return;
  if (before && !isSame) leaveOutOthers(before, entities);
  running = new AbortController();
  void find(hass, entities, signature, running);
}

/** While it starts, entities are still missing. */
const isStarting = ({ config }: HomeAssistant): boolean =>
  config?.state !== undefined && config.state !== "RUNNING";

/** What is gone, hidden or private by now is not shown until the next result, either. */
function leaveOutOthers(before: Found, entities: Recorded[]): void {
  const ids = new Set(entities.map(({ id }) => id));
  const devices = new Set(entities.map(({ device }) => device));
  const isThere = ({ relation, b }: Relation): boolean => {
    if (relation === "machine") return true;
    return relation === "result" ? devices.has(b) : ids.has(b);
  };
  const relations = before.relations.filter((item) => ids.has(item.a) && isThere(item));
  if (relations.length === before.relations.length) return;
  found = { ...before, relations };
  keepFound(found);
}

async function find(
  hass: HomeAssistant,
  relevant: Recorded[],
  entities: string[],
  job: AbortController,
): Promise<void> {
  const { signal } = job;
  try {
    const readable = relevant.filter((entity) => isWorthReading(hass, entity));
    const relations =
      readable.length === 0 ? [] : await calculate(await record(hass, readable, signal), signal);
    signal.throwIfAborted();
    found = { relations, entities, calculatedAt: Date.now() };
    keepFound(found);
    askAt = Date.now() + AFTER_SUCCESS_MS;
  } catch (error) {
    if (signal.aborted) return;
    console.warn("Full House: what belongs together could not be found out", error);
    askAt = Date.now() + AFTER_FAILURE_MS;
  }
  running = undefined;
  for (const listener of [...listeners]) listener();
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
  for (const group of groupsOf(entities))
    for (let from = start; from < end; from += DAY) {
      const question = {
        type: "history/history_during_period",
        start_time: new Date(from).toISOString(),
        end_time: new Date(Math.min(from + DAY, end)).toISOString(),
        entity_ids: group.map(({ id }) => id),
        minimal_response: true,
        no_attributes: true,
      };
      const answer = await answerOf(hass.callWS!<unknown>(question), noAnswer);
      await pace.pause();
      for (const { id, kind } of group) {
        const rows = isRecord(answer) ? answer[id] : undefined;
        for (const row of Array.isArray(rows) ? rows : []) {
          addRow(history[id]!, kind, row, from);
          if (pace.isDue()) await pace.pause();
        }
      }
      await pace.pause(REST_MS);
      signal.throwIfAborted();
    }
  return { start, end, entities, history };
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
