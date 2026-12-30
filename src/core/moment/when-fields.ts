import type { MomentWhen } from "../config";
import { daysAfter, isDay } from "../topics/events";
import { LEAD_MINUTES } from "./engine";

type Values = Record<string, unknown>;
type DateWhen = Extract<MomentWhen, { type: "date" }>;

const MIDNIGHT = "00:00";
const FEBRUARY_29 = "02-29";
const YEAR_LENGTH = "YYYY-".length;

/** What the form shows of a rule; its fields for days need a year. `today` is the day at home. */
export function fieldsOf(when: MomentWhen, today: string): Values {
  switch (when.type) {
    case "time":
      return { start: when.start, end: when.end, weekdays: when.weekdays ?? [] };
    case "date":
      return {
        yearly: isYearly(when),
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
export function whenOf(when: MomentWhen, changed: Values, today: string): object {
  const next: Values = { ...changed };
  for (const key of ["start", "end"]) if (key in next) next[key] = clockOf(next[key]);
  if ("search" in next && !String(next.search ?? "").trim()) next.search = undefined;
  if (when.type !== "date") return next;
  const { yearly, from, to, ...others } = next;
  return {
    ...others,
    ...("start" in next || "end" in next ? clockSpan(when, next) : {}),
    ...(yearly !== undefined ? convertedDays(when, yearly === true, today) : {}),
    ...("from" in next ? changedDay(when, "from", from) : {}),
    ...("to" in next ? changedDay(when, "to", to) : {}),
  };
}

/** Home Assistant's field adds seconds. */
const clockOf = (value: unknown): string | undefined =>
  typeof value === "string" && value ? value.slice(0, "HH:MM".length) : undefined;

/** Also while a day is missing because its field was emptied. */
const isYearly = ({ from, to }: Partial<DateWhen>): boolean =>
  (from ?? to ?? "").length <= FEBRUARY_29.length;

/** Both times or none; the one that is missing is midnight. */
function clockSpan(when: DateWhen, changed: Values): Values {
  const isCleared = ["start", "end"].some((key) => key in changed && changed[key] === undefined);
  if (isCleared) return { start: undefined, end: undefined };
  const { start = MIDNIGHT, end = MIDNIGHT } = { ...when, ...changed };
  return { start, end };
}

/** A day that is chosen; of a rule that happens once, the other day follows where it has to. */
function changedDay(when: DateWhen, key: "from" | "to", value: unknown): Values {
  if (typeof value !== "string" || !value) return { [key]: undefined };
  if (isYearly(when)) return { [key]: value.slice(YEAR_LENGTH) };
  const other = key === "from" ? "to" : "from";
  const isCrossed = key === "from" ? value > (when.to ?? value) : value < (when.from ?? value);
  return { [key]: value, ...(isCrossed && { [other]: value }) };
}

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
