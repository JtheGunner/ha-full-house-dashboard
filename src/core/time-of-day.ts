import type { HomeAssistant } from "./types";

export const TIMES = ["morning", "day", "evening", "night"] as const;
export type TimeOfDay = (typeof TIMES)[number];

/** Around sunrise and sunset, in degrees above or below the horizon. */
const TWILIGHT = 6;

/** By the clock, in the hours of the greeting. */
export function timeByClock(hour: number): TimeOfDay {
  if (hour < 5) return "night";
  if (hour < 11) return "morning";
  return hour < 18 ? "day" : "evening";
}

/** By the sun where Home Assistant knows it, so that the picture matches the window. */
export function timeOfDay(states: HomeAssistant["states"], now: Date): TimeOfDay {
  const sun = states["sun.sun"];
  const elevation = sun?.attributes.elevation;
  if (sun?.state === "unavailable" || typeof elevation !== "number")
    return timeByClock(now.getHours());
  if (elevation < -TWILIGHT) return "night";
  if (elevation > TWILIGHT) return "day";
  return sun?.attributes.rising ? "morning" : "evening";
}
