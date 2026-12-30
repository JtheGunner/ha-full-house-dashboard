import { WEEKDAYS, type MomentConfig, type MomentRule, type MomentWhen } from "../config";
import { t } from "../i18n";
import { formatTime } from "../state";
import type { CalendarsKnown } from "../topics/event-store";
import { dayOf, daysAfter, homeTime, type CalendarEvent } from "../topics/events";
import type { HomeAssistant } from "../types";

/** From when to when a rule applies once; the end is not part of it. */
export interface Span {
  start: Date;
  end: Date;
  isAllDay: boolean;
  /** Of a calendar rule. */
  event?: CalendarEvent;
}

/** `key` is the place of the rule as text, or "otherwise". */
export interface Choice {
  key: string;
  rule?: MomentRule;
  span?: Span;
}

export interface Moment {
  current: Choice;
  /** A calendar that has not answered yet could still put another rule first. */
  isUndecided: boolean;
  /** What applies at some time of the day at home, all-day ones first, then by start. */
  day: Choice[];
}

type CalendarWhen = Extract<MomentWhen, { type: "calendar" }>;
type ClockWhen = Exclude<MomentWhen, CalendarWhen>;

const MINUTE = 60_000;
/** How long a calendar rule runs ahead of and behind its event if it does not say. */
export const LEAD_MINUTES = 30;

const KIND_ICONS: Record<MomentWhen["type"], string> = {
  time: "mdi:clock-outline",
  date: "mdi:calendar-star",
  calendar: "mdi:calendar-search",
};

/** The icon of a rule, or of what is shown while none applies. */
export const iconOf = ({ rule }: Pick<Choice, "rule">): string =>
  rule ? (rule.icon ?? KIND_ICONS[rule.when.type]) : "mdi:home-outline";

export const ruleCalendars = (moment: MomentConfig): string[] => [
  ...new Set(
    (moment.rules ?? []).flatMap(({ when }) => (when.type === "calendar" ? [when.calendar] : [])),
  ),
];

/** Which rule applies at `now`, and which ones on its day; all times are those of the home. */
export function momentAt(
  hass: HomeAssistant,
  moment: MomentConfig,
  known: CalendarsKnown,
  now: Date,
  hasContent: (rule: MomentRule) => boolean,
): Moment {
  const today = dayOf(hass, now);
  const dayStart = homeTime(hass, today);
  const dayEnd = homeTime(hass, daysAfter(today, 1));
  const rules = (moment.rules ?? []).flatMap((rule, index) => {
    if (!hasContent(rule)) return [];
    const spans = spansOf(hass, rule.when, known, today).sort(byStart);
    return [{ key: String(index), rule, spans }];
  });

  const isNow = ({ start, end }: Span): boolean => start <= now && now < end;
  const winner = rules.findIndex(({ spans }) => spans.some(isNow));
  const applying = rules[winner];
  const current: Choice = applying
    ? {
        key: applying.key,
        rule: applying.rule,
        span: foremost(applying.spans.filter(isNow), now),
      }
    : { key: "otherwise" };
  const above = applying ? rules.slice(0, winner) : rules;
  const isUndecided = above.some(
    ({ rule: { when } }) =>
      when.type === "calendar" && known.get(when.calendar)?.state === "loading",
  );

  const day = rules
    .flatMap(({ key, rule, spans }) => {
      const ofToday = spans.filter(
        ({ start, end }) => start < end && start < dayEnd && end > dayStart,
      );
      // An all-day one keeps its place for all its days. Else what starts today, so that the order
      // does not change at midnight.
      const span =
        ofToday.find(({ isAllDay }) => isAllDay) ??
        ofToday.find(({ start }) => start >= dayStart) ??
        ofToday[0];
      return span ? [{ key, rule, span }] : [];
    })
    .sort((a, b) => Number(b.span.isAllDay) - Number(a.span.isAllDay) || byStart(a.span, b.span));
  return { current, isUndecided, day: applying ? day : [...day, current] };
}

/** Why a choice applies, or when it does if it is not the current one. */
export function reasonOf(hass: HomeAssistant, { span }: Choice, isCurrent: boolean): string {
  if (!span) return "";
  if (span.isAllDay) return t(hass, "all_day");
  if (span.event) {
    const time = formatTime(hass, new Date(span.event.start));
    return t(hass, "moment_in_calendar", { time });
  }
  return isCurrent
    ? t(hass, "moment_until", { time: formatTime(hass, span.end) })
    : t(hass, "moment_from", { time: formatTime(hass, span.start) });
}

/**
 * Of the spans of a rule that contain `now`, which overlap where events follow each other: that of
 * an event that is running, the earliest one with a time before an all-day one; else that of the
 * next event; else that of the one that ended last.
 */
function foremost(spans: Span[], now: Date): Span {
  const rankOf = (span: Span): [rank: number, order: number] => {
    // Without the lead and the follow.
    const { event, isAllDay } = span;
    const [start, end] =
      event && !isAllDay
        ? [Date.parse(event.start), Date.parse(event.end)]
        : [span.start.getTime(), span.end.getTime()];
    if (start > now.getTime()) return [2, start];
    if (end <= now.getTime()) return [3, -end];
    return [Number(isAllDay), start];
  };
  return spans
    .map((span) => ({ span, by: rankOf(span) }))
    .sort((a, b) => a.by[0] - b.by[0] || a.by[1] - b.by[1])[0]!.span;
}

const byStart = (a: Span, b: Span): number => a.start.getTime() - b.start.getTime();

/** Of a time or date, those of yesterday and today; of a calendar, those of all its events. */
function spansOf(
  hass: HomeAssistant,
  when: MomentWhen,
  known: CalendarsKnown,
  today: string,
): Span[] {
  if (when.type !== "calendar")
    return [daysAfter(today, -1), today]
      .filter((day) => startsOn(when, day))
      .map((day) => daySpan(hass, when, day));
  // Titles come without spaces around them, and one at the end of the text is easily overlooked.
  const search = (when.search ?? "").trim().toLowerCase();
  return (known.get(when.calendar)?.entries ?? [])
    .filter(({ title }) => title.toLowerCase().includes(search))
    .map((event) => eventSpan(hass, when, event));
}

/** Weekdays and dates name the day on which a span starts. */
function startsOn(when: ClockWhen, day: string): boolean {
  if (when.type === "time") return !when.weekdays?.length || when.weekdays.includes(weekdayOf(day));
  const { from, to } = when;
  const wanted = from.length === "MM-DD".length ? day.slice("YYYY-".length) : day;
  // Every year, `from` after `to` runs over New Year.
  return from <= to ? wanted >= from && wanted <= to : wanted >= from || wanted <= to;
}

/** A day is read as UTC, so that no clock can move it to another one. */
const weekdayOf = (day: string): (typeof WEEKDAYS)[number] =>
  // `WEEKDAYS` begins with Monday, `getUTCDay` with Sunday.
  WEEKDAYS[(new Date(day).getUTCDay() + 6) % 7]!;

/** Without times, or ending when it starts, it takes the whole day. */
function daySpan(
  hass: HomeAssistant,
  { start, end }: { start?: string; end?: string },
  day: string,
): Span {
  if (start === undefined || end === undefined || start === end)
    return wholeDays(hass, day, daysAfter(day, 1));
  const endDay = end < start ? daysAfter(day, 1) : day;
  return {
    start: homeTime(hass, day, `${start}:00`),
    end: homeTime(hass, endDay, `${end}:00`),
    isAllDay: false,
  };
}

function eventSpan(
  hass: HomeAssistant,
  { before = LEAD_MINUTES, after = LEAD_MINUTES }: CalendarWhen,
  event: CalendarEvent,
): Span {
  const { start, end, isAllDay } = event;
  // An all-day event that ends on the day it starts counts for that day.
  if (isAllDay)
    return { ...wholeDays(hass, start, end > start ? end : daysAfter(start, 1)), event };
  return {
    start: new Date(Date.parse(start) - before * MINUTE),
    end: new Date(Date.parse(end) + after * MINUTE),
    isAllDay,
    event,
  };
}

const wholeDays = (hass: HomeAssistant, first: string, afterLast: string): Span => ({
  start: homeTime(hass, first),
  end: homeTime(hass, afterLast),
  isAllDay: true,
});
