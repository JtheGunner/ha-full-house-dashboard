import { WEEKDAYS, type MomentWhen } from "../config";
import { daysAfter, isDay } from "../topics/events";
import { LEAD_MINUTES } from "./engine";

type Values = Record<string, unknown>;
type DateWhen = Extract<MomentWhen, { type: "date" }>;

const DAY = 24 * 60 * 60_000;
/** Earlier than this, a last day before the first one means a range over New Year. */
const JUST_BEFORE_DAYS = 60;
const MIDNIGHT = "00:00";
const YEAR_LENGTH = "YYYY-".length;

/** What the rule itself does not tell, for as long as its form is open. */
export interface FormMemory {
  /** "Every year", which only the days say. */
  isYearly?: boolean;
  /** All days of the week were chosen, which is stored like none. */
  hasAllDays?: boolean;
}

/** What to remember after a change of these fields. */
export const memoryAfter = (
  when: MomentWhen,
  { yearly, weekdays }: Values,
  memory: FormMemory,
): FormMemory => ({
  isYearly:
    typeof yearly === "boolean"
      ? yearly
      : when.type === "date"
        ? isYearly(when, memory)
        : undefined,
  hasAllDays: Array.isArray(weekdays) ? weekdays.length === WEEKDAYS.length : memory.hasAllDays,
});

/** What the form shows of a rule; its fields for days need a year. `today` is the day at home. */
export function fieldsOf(when: MomentWhen, today: string, memory: FormMemory = {}): Values {
  switch (when.type) {
    case "time":
      return {
        start: when.start,
        end: when.end,
        weekdays: when.weekdays ?? (memory.hasAllDays ? [...WEEKDAYS] : []),
      };
    case "date":
      return {
        yearly: isYearly(when, memory),
        ...shownDays(when, today),
        start: when.start,
        end: when.end,
      };
    case "calendar":
      return {
        calendar: when.calendar,
        search: when.search,
        before: when.before ?? LEAD_MINUTES,
        after: when.after ?? LEAD_MINUTES,
      };
  }
}

/**
 * The change to a rule that follows from the changed fields of the form. What has to agree changes
 * together, so that nothing on the way is invalid. An emptied field is undefined.
 */
export function whenOf(
  when: MomentWhen,
  changed: Values,
  today: string,
  memory: FormMemory = {},
): object {
  const next: Values = { ...changed };
  for (const key of ["start", "end"]) if (key in next) next[key] = clockOf(next[key]);
  if ("search" in next && !String(next.search ?? "").trim()) next.search = undefined;
  if (when.type !== "date") return next;
  const { yearly, from, to, ...others } = next;
  return {
    ...others,
    ...("start" in next || "end" in next ? clockSpan(when, next) : {}),
    ...(yearly !== undefined ? convertedDays(when, yearly === true, today) : {}),
    ...("from" in next ? changedDay(when, "from", from, memory) : {}),
    ...("to" in next ? changedDay(when, "to", to, memory) : {}),
  };
}

/** Home Assistant's field adds seconds. */
const clockOf = (value: unknown): string | undefined =>
  typeof value === "string" && value ? value.slice(0, "HH:MM".length) : undefined;

/** Also while days are missing because their fields were emptied. */
function isYearly({ from, to }: Partial<DateWhen>, memory: FormMemory = {}): boolean {
  const day = from ?? to;
  return day === undefined ? (memory.isYearly ?? true) : day.length === "MM-DD".length;
}

/** Both times or none; the one that is missing is midnight. */
function clockSpan(when: DateWhen, changed: Values): Values {
  const isCleared = ["start", "end"].some((key) => key in changed && changed[key] === undefined);
  if (isCleared) return { start: undefined, end: undefined };
  const { start = MIDNIGHT, end = MIDNIGHT } = { ...when, ...changed };
  return { start, end };
}

/** A day that is chosen, and the other one where it has to follow. */
function changedDay(
  when: DateWhen,
  key: "from" | "to",
  value: unknown,
  memory: FormMemory,
): Values {
  if (typeof value !== "string" || !value) return { [key]: undefined };
  const day = isYearly(when, memory) ? value.slice(YEAR_LENGTH) : value;
  const { from, to }: Partial<DateWhen> = when;
  const isFollowed = key === "from" ? movesLast(when, day) : movesFirst(from, to, day);
  return isFollowed ? { from: day, to: day } : { [key]: day };
}

/** A rule for one day moves as a whole; one that happens once cannot end before it starts. */
const movesLast = ({ from, to }: Partial<DateWhen>, day: string): boolean =>
  from === to || (to !== undefined && hasYear(day) && day > to);

/**
 * A later last day makes a range out of one day, so the first one stays. Not so when it is just
 * before: every year, that would be nearly all of it.
 */
function movesFirst(from: string | undefined, to: string | undefined, day: string): boolean {
  if (from === undefined) return to === undefined;
  if (day >= from) return false;
  return hasYear(day) || (from === to && daysBetween(day, from) < JUST_BEFORE_DAYS);
}

const hasYear = (day: string): boolean => day.length > "MM-DD".length;

/** Of two days without a year, counted in one that has every day. */
const daysBetween = (first: string, last: string): number =>
  (Date.parse(`2000-${last}`) - Date.parse(`2000-${first}`)) / DAY;

/** Both days with or without a year, which is this one, or the next for an end after New Year. */
function convertedDays(when: DateWhen, toYearly: boolean, today: string): Values {
  const { from, to }: Partial<DateWhen> = when;
  if (toYearly === isYearly(when)) return {};
  if (toYearly) return { from: from?.slice(YEAR_LENGTH), to: to?.slice(YEAR_LENGTH) };
  const [first, last] = inYear(from, to, yearOf(today));
  return { from: first && existingDay(first), to: last && existingDay(last) };
}

function shownDays(when: DateWhen, today: string): Values {
  const { from, to }: Partial<DateWhen> = when;
  if (!isYearly(when)) return { from, to };
  const exists = (day: string | undefined): boolean => day === undefined || isDay(day);
  let year = yearOf(today);
  // At most eight years lie between two of 29 February.
  const last = year + 8;
  while (year < last && !inYear(from, to, year).every(exists)) year += 1;
  const [first, end] = inYear(from, to, year);
  return { from: first, to: end };
}

const yearOf = (day: string): number => Number(day.slice(0, "YYYY".length));

const inYear = (
  from: string | undefined,
  to: string | undefined,
  year: number,
): [string | undefined, string | undefined] => {
  const isOverNewYear = from !== undefined && to !== undefined && to < from;
  return [from && `${year}-${from}`, to && `${year + Number(isOverNewYear)}-${to}`];
};

/** In a year without 29 February, the day before. */
const existingDay = (day: string): string =>
  isDay(day) ? day : daysAfter(`${day.slice(0, YEAR_LENGTH)}03-01`, -1);
