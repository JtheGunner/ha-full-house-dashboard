/** The relations that were found last, kept in this browser. Nothing of the past is among it. */
import { isRecord } from "../config";
import type { Recorded, Relation, RelationName } from "./types";

const KEY = "full-house-relations";
/** To be raised when the rules find something else, so that nobody keeps what the old ones found. */
const ALGORITHM = 2;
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
}

/** What makes a calculation outdated when it changes: the entities, their kinds and devices. */
export const signatureOf = (entities: Recorded[]): string[] =>
  entities.map(({ id, kind, device }) => [id, kind, device ?? ""].join(" "));

function isRelation(value: unknown): value is Relation {
  if (!isRecord(value)) return false;
  const { relation, a, b, confidence, shown } = value;
  return (
    typeof relation === "string" &&
    Object.hasOwn(NAMES, relation) &&
    typeof a === "string" &&
    typeof b === "string" &&
    typeof confidence === "number" &&
    typeof shown === "boolean"
  );
}

/** Nothing where it is missing, broken or from other rules, or where the browser refuses. */
export function readFound(): Found | undefined {
  try {
    const kept: unknown = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (!isRecord(kept) || kept.algorithm !== ALGORITHM) return undefined;
    const { relations, entities, calculatedAt } = kept;
    if (!Array.isArray(relations) || !relations.every(isRelation)) return undefined;
    if (!Array.isArray(entities) || !entities.every((id) => typeof id === "string"))
      return undefined;
    // A clock that was wrong must not keep it for ever.
    if (typeof calculatedAt !== "number" || calculatedAt > Date.now()) return undefined;
    return { relations, entities, calculatedAt };
  } catch {
    return undefined;
  }
}

/** Without a place to keep it, it is calculated anew the next time. */
export function keepFound(found: Found): void {
  const relations = found.relations.map(({ relation, a, b, confidence, shown }) => ({
    relation,
    a,
    b,
    confidence,
    shown,
  }));
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...found, relations, algorithm: ALGORITHM }));
  } catch (error) {
    console.warn("Full House: the relations could not be kept in this browser", error);
  }
}

export function dropFound(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Then there is nothing of it, either.
  }
}
