import type { Kind } from "./types";

/**
 * What a binary sensor tells, by its class. Presence is the class that some radars have instead of
 * occupancy.
 */
const SENSES: Record<string, Kind> = {
  motion: "motion",
  occupancy: "occupancy",
  presence: "occupancy",
  door: "contact",
  window: "contact",
  opening: "contact",
  garage_door: "contact",
};

export const senseOf = (deviceClass: unknown): Kind | undefined =>
  typeof deviceClass === "string" && Object.hasOwn(SENSES, deviceClass)
    ? SENSES[deviceClass]
    : undefined;
