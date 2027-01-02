/**
 * What is needed to find out which devices belong together. No names: an id only tells entities
 * apart, so nothing here depends on a language, a manufacturer or an integration.
 */
export type Kind =
  "motion" | "occupancy" | "contact" | "illuminance" | "light" | "switch" | "power";

/** A time in milliseconds and the value from then on; on is 1, off is 0 and unknown is `NaN`. */
export type Change = readonly [at: number, value: number];

export interface Recorded {
  id: string;
  kind: Kind;
  /** Entities of the same device share it. */
  device: string | null;
  /** The area that is known, if any. */
  area: string | null;
}

export interface Recording {
  start: number;
  end: number;
  entities: Recorded[];
  /** Ascending by time. */
  history: Record<string, Change[]>;
}

export type RelationName = "same_room" | "feeds" | "member" | "machine" | "result";

export interface Relation {
  relation: RelationName;
  a: string;
  b: string;
  /** How likely it is right, from 0 to 1. */
  confidence: number;
  /** Whether it is sure enough to be suggested. */
  shown: boolean;
  /** Whether it may even count without an answer. */
  isSure?: boolean;
  /**
   * Where it is not shown, one sensor in each of the areas that are most likely, the best first. The
   * user can be asked which of them it is.
   */
  candidates?: string[];
}

/** Work that can pause at each step, because without a worker it runs beside the display. */
export type Steps<T> = Generator<void, T>;
