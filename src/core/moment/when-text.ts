import { WEEKDAYS, type MomentWhen } from "../config";
import { asTitle, t } from "../i18n";
import { friendlyName } from "../names";
import { formatTime } from "../state";
import { daysAfter, formatDay, homeTime } from "../topics/events";
import type { HomeAssistant } from "../types";

/** Any Monday, whose week has no change of the clocks. */
const MONDAY = "2026-01-05";

const SEPARATOR = " · ";
const range = (from: string, to: string): string => (from === to ? from : `${from} – ${to}`);

/** When a rule that is valid applies, in a few words. */
export function whenText(hass: HomeAssistant, when: MomentWhen): string {
  switch (when.type) {
    case "time": {
      const days = (when.weekdays ?? []).map((day) => weekdayName(hass, day, "short"));
      return joined(timesText(hass, when.start, when.end), days.join(", "));
    }
    case "date": {
      const { from, to, start, end } = when;
      const days = range(dayText(hass, from), dayText(hass, to));
      return joined(days, start && end && timesText(hass, start, end));
    }
    case "calendar":
      return joined(friendlyName(hass.states[when.calendar], when.calendar), when.search?.trim());
  }
}

/** The parts that say something. */
export const joined = (...parts: (string | false | undefined)[]): string =>
  parts.filter(Boolean).join(SEPARATOR);

export const weekdayName = (
  hass: HomeAssistant,
  day: (typeof WEEKDAYS)[number],
  weekday: "short" | "long",
): string => asTitle(formatDay(hass, daysAfter(MONDAY, WEEKDAYS.indexOf(day)), { weekday }));

function timesText(hass: HomeAssistant, start: string, end: string): string {
  if (start === end) return t(hass, "all_day");
  const [from, to] = [start, end].map((time) =>
    formatTime(hass, homeTime(hass, MONDAY, `${time}:00`)),
  ) as [string, string];
  return range(from, to);
}

/** With its year only where the rule has one. */
function dayText(hass: HomeAssistant, day: string): string {
  const parts = { day: "numeric", month: "short" } as const;
  const hasYear = day.length > "MM-DD".length;
  return hasYear
    ? formatDay(hass, day, { ...parts, year: "numeric" })
    : formatDay(hass, `2000-${day}`, parts);
}
