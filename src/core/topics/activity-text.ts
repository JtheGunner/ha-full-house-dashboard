/** The values of the page Activity in words, rounded and written for the language of the user. */
import type { ValueKind } from "../discovery/value-kinds";
import { languageOf, t, type LocaleKey } from "../i18n";
import { nameOfDevice } from "../names";
import { formatTime } from "../state";
import type { HomeAssistant } from "../types";
import type { Activity, Amount, Measure, Silent, Stamp, Today } from "./activity";
import { dayOf, daysAfter, formatDay } from "./events";

export const formatNumber = (hass: HomeAssistant, value: number, digits = 0): string =>
  new Intl.NumberFormat(languageOf(hass), { maximumFractionDigits: digits }).format(value);

/** The least that is not written as zero. */
const FEW_STEPS = 50;

/**
 * For a list of numbers in which each has the same form, such as those above bars. A few steps are
 * not none.
 */
export const inThousands = (hass: HomeAssistant, steps: number): string =>
  steps > 0 && steps < FEW_STEPS
    ? `<${formatNumber(hass, 0.1, 1)}`
    : formatNumber(hass, steps / 1000, 1);

const MINUTES = 60;

/** Such as "7 hr 10 min". */
export function formatMinutes(hass: HomeAssistant, minutes: number): string {
  const language = languageOf(hass);
  const all = Math.round(minutes);
  const [hours, rest] = [Math.floor(all / MINUTES), all % MINUTES];
  const inUnit = (value: number, unit: "hour" | "minute"): string =>
    new Intl.NumberFormat(language, { style: "unit", unit, unitDisplay: "short" }).format(value);
  const parts = [
    ...(hours > 0 ? [inUnit(hours, "hour")] : []),
    ...(rest > 0 || hours === 0 ? [inUnit(rest, "minute")] : []),
  ];
  // A comma between them, as some languages have it in a list, would part one length of time.
  return parts.join(" ");
}

/** Such as "7:10", where it is said that these are hours. */
export function inHours(minutes: number): string {
  const all = Math.round(minutes);
  return `${Math.floor(all / MINUTES)}:${String(all % MINUTES).padStart(2, "0")}`;
}

/** From here on, a distance in metres is one in kilometres. */
const LONG_METRES = 1000;
/** What integrations call the energy of food and movement, which everybody calls by its thousand. */
const KILOCALORIES = ["kcal", "Cal", "calories"];

/** Rounded as far as it says something. */
export function amountText(hass: HomeAssistant, { kind, value, unit }: Amount): string {
  const withUnit = (number: number, digits: number, name: string): string =>
    `${formatNumber(hass, number, digits)}${name && ` ${name}`}`;
  switch (kind) {
    case "distance":
      if (unit === "m" && value >= LONG_METRES) return withUnit(value / LONG_METRES, 1, "km");
      return withUnit(value, unit === "km" || unit === "mi" ? 1 : 0, unit);
    case "calories":
      if (unit === "cal") return withUnit(value / 1000, 0, "kcal");
      return withUnit(value, 0, KILOCALORIES.includes(unit) ? "kcal" : unit);
    case "weight":
      return withUnit(value, 1, unit);
    default:
      return formatNumber(hass, value);
  }
}

const LABELS: Partial<Record<ValueKind, LocaleKey>> = {
  steps: "steps",
  distance: "distance",
  calories: "calories_active",
  deep: "sleep_deep",
  rem: "sleep_rem",
  light: "sleep_light",
  awake: "sleep_awake",
  resting_pulse: "resting_pulse",
  pulse: "title_pulse",
  weight: "title_weight",
};

/** What a number is, as a caption. */
export const kindLabel = (hass: HomeAssistant, { kind, value = 0 }: Partial<Amount>): string =>
  kind === "floors"
    ? t(hass, "floors", { count: Math.round(value) })
    : t(hass, LABELS[kind ?? "steps"] ?? "steps");

const DAY = 86_400_000;

/** A day of the past, such as "yesterday", "Monday" or "21 September". */
export function pastDay(hass: HomeAssistant, day: string, now: Date): string {
  const today = dayOf(hass, now);
  const count = Math.max(0, Math.round((Date.parse(today) - Date.parse(day)) / DAY));
  if (count < 2)
    return new Intl.RelativeTimeFormat(languageOf(hass), { numeric: "auto" }).format(-count, "day");
  if (count < 7) return formatDay(hass, day, { weekday: "long" });
  const isThisYear = day.slice(0, 4) === today.slice(0, 4);
  const year = isThisYear ? {} : ({ year: "numeric" } as const);
  return formatDay(hass, day, { day: "numeric", month: "long", ...year });
}

/** The same for a point in time. Of today, the time is enough; of yesterday, both count. */
function pastTime(hass: HomeAssistant, at: Date, now: Date): string {
  const [day, today] = [dayOf(hass, at), dayOf(hass, now)];
  const time = formatTime(hass, at);
  if (day >= today) return time;
  const name = pastDay(hass, day, now);
  return day === daysAfter(today, -1) ? t(hass, "day_and_time", { day: name, time }) : name;
}

/** When the device was in touch last, or had something new. */
export function stampText(hass: HomeAssistant, { at, isSync, by }: Stamp, now: Date): string {
  const when = pastTime(hass, at, now);
  return isSync
    ? `${nameOfDevice(hass, by)} · ${t(hass, "last_synced", { when })}`
    : t(hass, "last_new_value", { when });
}

export const sinceText = (hass: HomeAssistant, at: Date | undefined, now: Date): string =>
  at
    ? t(hass, "last_new_value", { when: pastDay(hass, dayOf(hass, at), now) })
    : t(hass, "long_unchanged");

export const silentText = (hass: HomeAssistant, { at, isUnsure }: Silent, now: Date): string =>
  isUnsure ? t(hass, "age_unknown") : sinceText(hass, at, now);

/** What is said in place of the steps of today. */
export const todayText = (hass: HomeAssistant, { is }: Today): string =>
  t(hass, is === "unsure" ? "age_unknown" : is === "missing" ? "no_values_now" : "none_today");

/** What is said of a pulse or a weight besides its number: from when it is, if that is not clear. */
export function measureText(
  hass: HomeAssistant,
  { kind, isCurrent, at, isOlder, isMissing, range }: Measure,
  now: Date,
): string {
  if (!at && !isOlder && !isCurrent) return t(hass, "age_unknown");
  if (kind === "weight" || !isCurrent || isMissing) return sinceText(hass, at, now);
  if (!range) return pastDay(hass, dayOf(hass, now), now);
  const [low, high] = range.map((value) => formatNumber(hass, value)) as [string, string];
  return t(hass, "pulse_range", { low, high });
}

/** So long ago, a value of today is worth a word about its time. */
const RECENT_MS = 3 * 60 * 60_000;

/** What the tile says. Nothing of it asks for anything. */
export function activitySummary(
  hass: HomeAssistant,
  { today, night, pulse, weight, silent, isLoading }: Activity,
  now: Date,
): { figure: string; line: string } {
  if (today?.is === "known") {
    const { figures, stamp, isLast } = today;
    const isRecent = !stamp || (!isLast && now.getTime() - stamp.at.getTime() < RECENT_MS);
    return {
      figure: formatNumber(hass, figures.steps),
      line: isRecent
        ? t(hass, "steps_today")
        : t(hass, "steps_today_at", { time: formatTime(hass, stamp.at) }),
    };
  }
  if (today) return { figure: "", line: today.is === "loading" ? "" : todayText(hass, today) };
  // Nobody looks at the steps for a night or a weight, once they are there.
  const steps = silent.find(({ what }) => what === "steps");
  if (steps) return { figure: "", line: t(hass, "none_today") };
  if (night && night.day === dayOf(hass, now))
    return { figure: formatMinutes(hass, night.minutes), line: t(hass, "title_sleep") };
  // Not the values themselves: whoever stands beside the tablet need not see them.
  const names = [
    ...(pulse ? [kindLabel(hass, pulse)] : []),
    ...(weight ? [kindLabel(hass, weight)] : []),
  ];
  return { figure: "", line: names.join(" · ") || (isLoading ? "" : t(hass, "no_values_now")) };
}
