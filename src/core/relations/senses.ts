import type { Kind } from "./types";

/** What an entity tells, by its domain and class. */
const KINDS: Record<string, Record<string, Kind>> = {
  binary_sensor: {
    motion: "motion",
    occupancy: "occupancy",
    // The class that some radars have instead of occupancy.
    presence: "occupancy",
    door: "contact",
    window: "contact",
    opening: "contact",
    garage_door: "contact",
  },
  sensor: { illuminance: "illuminance", power: "power" },
};
const MEASURED: ReadonlySet<Kind> = new Set(Object.values(KINDS.sensor!));

/** Whether the values are numbers, which change far more often than on and off. */
export const isMeasured = (kind: Kind): boolean => MEASURED.has(kind);

/** Missing for everything that the calculation does not read. */
export function kindOfClass(domain: string, deviceClass: unknown): Kind | undefined {
  if (domain === "light" || domain === "switch") return domain;
  const kinds = Object.hasOwn(KINDS, domain) ? KINDS[domain]! : {};
  return typeof deviceClass === "string" && Object.hasOwn(kinds, deviceClass)
    ? kinds[deviceClass]
    : undefined;
}
