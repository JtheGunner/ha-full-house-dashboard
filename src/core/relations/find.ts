import { findLamps } from "./lamps";
import { findRooms } from "./rooms";
import type { Recording, Relation, Steps } from "./types";

/** Everything that the past tells about what belongs together, step by step. */
export function* relationSteps(recording: Recording): Steps<Relation[]> {
  const rooms = yield* findRooms(recording);
  const lamps = yield* findLamps(recording);
  return [...rooms, ...lamps];
}

/** The same at once, for where nothing waits. */
export function findRelations(recording: Recording): Relation[] {
  const steps = relationSteps(recording);
  for (;;) {
    const step = steps.next();
    if (step.done) return step.value;
  }
}
