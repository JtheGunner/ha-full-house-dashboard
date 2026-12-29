import { describe, expect, it } from "vitest";
import { timeOfDay } from "./time-of-day";
import type { HomeAssistant } from "./types";

const at = (hour: number): Date => new Date(2026, 0, 5, hour);
const sun = (state: string, attributes: object): HomeAssistant["states"] =>
  ({
    "sun.sun": { entity_id: "sun.sun", state, attributes },
  }) as unknown as HomeAssistant["states"];

describe("the time of day", () => {
  it.each([
    [-6.1, true, "night"],
    [-6, true, "morning"],
    [6, true, "morning"],
    [6.1, true, "day"],
    [6.1, false, "day"],
    [6, false, "evening"],
    [-6, false, "evening"],
    [-6.1, false, "night"],
  ])("follows the sun at %d°, rising: %s", (elevation, rising, expected) => {
    expect(timeOfDay(sun("above_horizon", { elevation, rising }), at(12))).toBe(expected);
  });

  it.each([
    [4, "night"],
    [5, "morning"],
    [10, "morning"],
    [11, "day"],
    [17, "day"],
    [18, "evening"],
    [23, "evening"],
  ])("follows the clock at %d without a sun that can be used", (hour, expected) => {
    expect(timeOfDay({}, at(hour))).toBe(expected);
    expect(timeOfDay(sun("above_horizon", {}), at(hour))).toBe(expected);
    const stale = { elevation: 40, rising: true };
    expect(timeOfDay(sun("unavailable", stale), at(hour))).toBe(expected);
  });
});
