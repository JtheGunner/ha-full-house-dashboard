import { findFeeds } from "./feeds";
import { findLamps } from "./lamps";
import { findMachines } from "./machines";
import { findResults } from "./results";
import { findRooms } from "./rooms";
import type { Recording, Relation, Steps } from "./types";

/** Everything that the past tells about what belongs together, step by step. */
export function* relationSteps(recording: Recording): Steps<Relation[]> {
  const { relations, hasMostPlaced } = yield* findRooms(recording);
  const together = [...relations, ...(yield* findLamps(recording))];
  const rooms = together.map((found): Relation =>
    found.shown && hasMostPlaced ? { ...found, isSure: true } : found,
  );
  const machines = yield* findMachines(recording);
  const results = yield* findResults(recording);
  const feeds = yield* findFeeds(recording);
  return [...rooms, ...machines, ...results, ...feeds];
}

/** The same at once, for where nothing waits. */
export function findRelations(recording: Recording): Relation[] {
  const steps = relationSteps(recording);
  for (;;) {
    const step = steps.next();
    if (step.done) return step.value;
  }
}
