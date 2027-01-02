/** The relations that were found last, kept in this browser. Nothing of the past is among it. */
import { isRecord } from "../config";
import type { Recorded, Relation, RelationName } from "./types";

const KEY = "full-house-relations";
/** When a calculation began that has not ended yet. */
const STARTED_KEY = "full-house-relations-started";
/** To be raised when the rules find something else, so that nobody keeps what the old ones found. */
const ALGORITHM = 6;
const NAMES: Record<RelationName, true> = {
  same_room: true,
  feeds: true,
  member: true,
  machine: true,
  result: true,
};

export interface Found {
  relations: Relation[];
  /** What they were calculated for, see `signatureOf`. */
  entities: string[];
  calculatedAt: number;
  /** Much could not be read at that time, so it is asked for again after this time already. */
  retryAfter?: number;
}

/** What makes a calculation outdated when it changes: the entities, their kinds and devices. */
export const signatureOf = (entities: Recorded[]): string[] =>
  entities.map(({ id, kind, device }) => [id, kind, device ?? ""].join(" "));

const isTexts = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string");

function isRelation(value: unknown): value is Relation {
  if (!isRecord(value)) return false;
  const { relation, a, b, confidence, shown, candidates } = value;
  return (
    typeof relation === "string" &&
    Object.hasOwn(NAMES, relation) &&
    typeof a === "string" &&
    typeof b === "string" &&
    typeof confidence === "number" &&
    typeof shown === "boolean" &&
    (candidates === undefined || isTexts(candidates))
  );
}

/** Nothing where it is missing, broken or from other rules, or where the browser refuses. */
export function readFound(): Found | undefined {
  try {
    const kept: unknown = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (!isRecord(kept) || kept.algorithm !== ALGORITHM) return undefined;
    const { relations, entities, calculatedAt } = kept;
    if (!Array.isArray(relations) || !relations.every(isRelation)) return undefined;
    if (!isTexts(entities)) return undefined;
    // A clock that was wrong must not keep it for ever.
    if (typeof calculatedAt !== "number" || calculatedAt > Date.now()) return undefined;
    return {
      relations,
      entities,
      calculatedAt,
      ...(typeof kept.retryAfter === "number" && { retryAfter: kept.retryAfter }),
    };
  } catch {
    return undefined;
  }
}

/** Without a place to keep it, it is calculated anew the next time. */
export function keepFound(found: Found): void {
  const relations = found.relations.map(
    ({ relation, a, b, confidence, shown, isSure, candidates }) => ({
      relation,
      a,
      b,
      confidence,
      shown,
      ...(isSure && { isSure }),
      ...(candidates && { candidates }),
    }),
  );
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...found, relations, algorithm: ALGORITHM }));
  } catch (error) {
    console.warn("Full House: the relations could not be kept in this browser", error);
  }
}

export function dropFound(): void {
  try {
    localStorage.removeItem(KEY);
    localStorage.removeItem(STARTED_KEY);
  } catch {
    // Then there is nothing of it, either.
  }
}

/** When a calculation began that is running in another tab, or that was broken off with the page. */
export function readStarted(): number | undefined {
  try {
    const at = Number(localStorage.getItem(STARTED_KEY) ?? Number.NaN);
    return at <= Date.now() ? at : undefined;
  } catch {
    return undefined;
  }
}

export function keepStarted(at: number | undefined): void {
  try {
    if (at === undefined) localStorage.removeItem(STARTED_KEY);
    else localStorage.setItem(STARTED_KEY, String(at));
  } catch {
    // Then another tab may do the same work.
  }
}
