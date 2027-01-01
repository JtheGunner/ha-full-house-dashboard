import { findLamps } from "./lamps";
import { findRooms } from "./rooms";
import type { Recording, Relation } from "./types";

/** Everything that the past tells about what belongs together. Runs without a page, too. */
export const findRelations = (recording: Recording): Relation[] => [
  ...findRooms(recording),
  ...findLamps(recording),
];
