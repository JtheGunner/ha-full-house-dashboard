import { languageOf } from "./i18n";
import type { HomeAssistant } from "./types";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const relatives = new Map<string, Intl.RelativeTimeFormat>();

/** Such as "3 days ago", or a word such as "yesterday" where the language has one. */
export function relative(
  hass: Parameters<typeof languageOf>[0],
  value: number,
  unit: Intl.RelativeTimeFormatUnit,
): string {
  const language = languageOf(hass);
  const format =
    relatives.get(language) ?? new Intl.RelativeTimeFormat(language, { numeric: "auto" });
  relatives.set(language, format);
  return format.format(-value, unit);
}

/** How long ago something was, such as "5 minutes ago"; "now" within the first minute. */
export function agoText(hass: HomeAssistant, date: Date, now: Date): string {
  const passed = Math.max(0, now.getTime() - date.getTime());
  if (passed < MINUTE) return relative(hass, 0, "second");
  if (passed < HOUR) return relative(hass, Math.floor(passed / MINUTE), "minute");
  if (passed < DAY) return relative(hass, Math.floor(passed / HOUR), "hour");
  return relative(hass, Math.floor(passed / DAY), "day");
}
