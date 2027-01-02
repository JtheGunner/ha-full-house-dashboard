import { describe, expect, it } from "vitest";
import { topicHass } from "../../../test/topics";
import type { HomeAssistant } from "../types";
import {
  agendaOf,
  agendaWith,
  datesOfEvent,
  daysOf,
  daysOfEvent,
  eventsByDay,
  firstWeekday,
  isRunning,
  monthAfter,
  monthOf,
  timeOnDay,
  wordsOfDay,
  wordsOfMonth,
  wordsOfSpan,
} from "./calendar-days";
import { daysAfter, type CalendarEvent } from "./events";

const TODAY = "2026-12-29"; // A Tuesday
const NOW = new Date("2026-12-29T17:30:00Z"); // 18:30 in Zurich
const FAMILY = "calendar.family";
const WORK = "calendar.work";
const MONDAY = 1;
const NONE: ReadonlySet<string> = new Set();

const home = (language = "en", time_zone = "Europe/Zurich"): HomeAssistant => ({
  ...topicHass(
    [
      { id: FAMILY, platform: "local_calendar" },
      { id: WORK, platform: "local_calendar" },
      { id: "calendar.free_days", platform: "holiday" },
    ],
    {},
    language,
  ),
  config: { time_zone },
});
const hass = home();

const allDay = (title: string, start: string, end: string, calendar = FAMILY): CalendarEvent => ({
  ...{ calendar, title, start, end },
  isAllDay: true,
});
const timed = (title: string, start: string, end: string, calendar = FAMILY): CalendarEvent => ({
  ...{ calendar, title, start, end },
  isAllDay: false,
});

const WEEK = { first: TODAY, end: "2027-01-05" };
/** Day and titles, such as "2026-12-29: Film, Dinner". */
const placed = (
  events: CalendarEvent[],
  { span = WEEK, hidden = NONE, chosen = NONE, now }: Partial<Options> = {},
): string[] =>
  [...eventsByDay(hass, events, span, { hidden, chosen, now })].map(
    ([day, ofDay]) => `${day}: ${ofDay.map(({ title }) => title).join(", ")}`,
  );
interface Options {
  span: typeof WEEK;
  hidden: ReadonlySet<string>;
  chosen: ReadonlySet<string>;
  now: Date;
}

describe("agendaOf", () => {
  it("shows seven days from today with the usual days, and others with 28 of their own", () => {
    expect(agendaOf(TODAY, TODAY)).toEqual({ shown: WEEK, asked: undefined });
    expect(agendaOf("2027-01-05", TODAY)).toEqual({
      shown: { first: "2027-01-05", end: "2027-01-12" },
      asked: { first: "2027-01-05", end: "2027-02-02" },
    });
    expect(agendaOf("2026-12-15", TODAY).shown).toEqual({ first: "2026-12-15", end: "2026-12-22" });
  });
});

describe("monthOf", () => {
  it.each([
    ["2026-12-29", MONDAY, "2026-12-01", "2026-11-30"],
    ["2026-12-29", 0, "2026-12-01", "2026-11-29"],
    ["2026-12-29", 6, "2026-12-01", "2026-11-28"],
    ["2027-02-01", MONDAY, "2027-02-01", "2027-02-01"],
    ["2025-11-30", MONDAY, "2025-11-01", "2025-10-27"],
  ])("has six weeks around the month of %s, from weekday %d", (day, weekday, month, first) => {
    const { shown, asked, month: found } = monthOf(day, weekday);
    expect([found, shown.first]).toEqual([month, first]);
    expect(asked).toEqual(shown);
    expect(daysOf(shown)).toHaveLength(42);
    expect(new Date(shown.first).getUTCDay()).toBe(weekday);
  });

  it("has every day once, also when the clock changes", () => {
    const days = daysOf(monthOf("2027-03-10", MONDAY).shown);
    expect(new Set(days).size).toBe(42);
    expect(days).toContain("2027-03-28");
  });
});

describe("monthAfter", () => {
  it.each([
    ["2026-12-31", 0, "2026-12-01"],
    ["2026-12-31", 2, "2027-02-01"],
    ["2027-01-31", 1, "2027-02-01"],
    ["2026-12-31", -13, "2025-11-01"],
  ])("finds the first day: %s and %d", (day, step, month) => {
    expect(monthAfter(day, step)).toBe(month);
  });
});

describe("agendaWith", () => {
  it.each([
    // The day before today is on the page before.
    ["2026-12-28", "2026-12-22"],
    [TODAY, TODAY],
    ["2027-01-04", TODAY],
    ["2027-01-05", "2027-01-05"],
  ])("finds the page with %s", (day, first) => {
    expect(agendaWith(day, TODAY)).toBe(first);
  });
});

describe("firstWeekday", () => {
  const of = (language: string, first_weekday?: string): number =>
    firstWeekday({ locale: { language, first_weekday } });

  it("is that of the profile, else that of the language, else Monday", () => {
    expect(of("de", "saturday")).toBe(6);
    expect(of("de", "sunday")).toBe(0);
    expect(of("en-US", "language")).toBe(0);
    expect(of("de-CH", "language")).toBe(1);
    expect(of("en-US")).toBe(0);
    expect(of("no language!", "language")).toBe(1);
    expect(firstWeekday({ locale: undefined })).toBe(1);
  });
});

describe("daysOfEvent", () => {
  it.each([
    ["one whole day", allDay("A", "2026-12-30", "2026-12-31"), "2026-12-30", "2026-12-30"],
    ["a whole day that ends as it starts", allDay("A", TODAY, TODAY), TODAY, TODAY],
    ["three whole days", allDay("A", "2026-12-30", "2027-01-02"), "2026-12-30", "2027-01-01"],
    [
      "an evening until midnight",
      timed("A", "2026-12-30T20:00:00+01:00", "2026-12-31T00:00:00+01:00"),
      "2026-12-30",
      "2026-12-30",
    ],
    [
      "a night until one minute past midnight",
      timed("A", "2026-12-30T20:00:00+01:00", "2026-12-31T00:01:00+01:00"),
      "2026-12-30",
      "2026-12-31",
    ],
    [
      "a moment at midnight",
      timed("A", "2026-12-30T23:00:00Z", "2026-12-30T23:00:00Z"),
      "2026-12-31",
      "2026-12-31",
    ],
    [
      "a night in which the clock changes",
      timed("A", "2027-03-27T22:00:00+01:00", "2027-03-29T00:00:00+02:00"),
      "2027-03-27",
      "2027-03-28",
    ],
  ])("are those of %s", (_name, event, first, last) => {
    expect(daysOfEvent(hass, event)).toEqual([first, last]);
  });

  it("are those at home, not those of the browser", () => {
    const late = timed("A", "2026-12-30T12:00:00Z", "2026-12-30T13:00:00Z");
    expect(daysOfEvent(home("en", "Pacific/Auckland"), late)[0]).toBe("2026-12-31");
  });
});

describe("eventsByDay", () => {
  it("has an event of several days on each of them that is shown", () => {
    const holidays = allDay("Holidays", "2026-12-20", "2026-12-31");
    const fair = timed("Fair", "2027-01-03T08:00:00+01:00", "2027-01-06T17:00:00+01:00");
    expect(placed([fair, holidays])).toEqual([
      "2026-12-29: Holidays",
      "2026-12-30: Holidays",
      "2027-01-03: Fair",
      "2027-01-04: Fair",
    ]);
  });

  it("keeps events that overlap, whole days first, then by begin", () => {
    const at = (title: string, from: string, to: string): CalendarEvent =>
      timed(title, `2026-12-30T${from}:00+01:00`, `2026-12-30T${to}:00+01:00`);
    const trip = timed("Trip", "2026-12-29T12:00:00+01:00", "2026-12-31T12:00:00+01:00");
    const night = timed("Night", "2026-12-29T22:00:00+01:00", "2026-12-30T06:00:00+01:00");
    const events = [
      at("Lunch", "12:00", "13:00"),
      at("Meeting", "11:30", "14:00"),
      at("Call", "11:30", "11:45"),
      night,
      trip,
      allDay("Birthday", "2026-12-30", "2026-12-31"),
    ];
    expect(placed(events)[1]).toBe("2026-12-30: Trip, Birthday, Night, Meeting, Call, Lunch");
  });

  it("has all events of a day", () => {
    const many = Array.from({ length: 13 }, (_, index) =>
      timed(`Film ${index}!`, "2026-12-29T20:00:00+01:00", "2026-12-29T21:00:00+01:00"),
    );
    expect(eventsByDay(hass, many, WEEK, { hidden: NONE, chosen: NONE }).get(TODAY)).toHaveLength(
      13,
    );
  });

  it("leaves out what is over only when it is asked to", () => {
    const morning = timed("Run", "2026-12-29T07:00:00+01:00", "2026-12-29T08:00:00+01:00");
    const ended = timed("Trip", "2026-12-28T07:00:00+01:00", "2026-12-29T08:00:00+01:00");
    expect(placed([morning, ended], { now: NOW })).toEqual([]);
    expect(placed([morning, ended])).toEqual(["2026-12-29: Trip, Run"]);
  });

  it("leaves out what is over only of today, when earlier days are shown with it", () => {
    const yesterday = timed("Run", "2026-12-28T07:00:00+01:00", "2026-12-28T08:00:00+01:00");
    const morning = timed("Swim", "2026-12-29T07:00:00+01:00", "2026-12-29T08:00:00+01:00");
    const ended = timed("Trip", "2026-12-28T09:00:00+01:00", "2026-12-29T08:00:00+01:00");
    const days = eventsByDay(
      hass,
      [yesterday, morning, ended],
      { first: "2026-12-28", end: "2027-01-04" },
      { hidden: NONE, chosen: NONE, now: NOW },
    );
    expect([...days].map(([day, list]) => [day, list.map(({ title }) => title)])).toEqual([
      ["2026-12-28", ["Run", "Trip"]],
    ]);
  });

  it("filters before it takes equal events for one", () => {
    const own = allDay("New Year", "2027-01-01", "2027-01-02");
    const holiday = allDay("New Year", "2027-01-01", "2027-01-02", "calendar.free_days");
    const both = [own, holiday];
    expect(placed(both)).toEqual(["2027-01-01: New Year"]);
    const only = eventsByDay(hass, both, WEEK, { hidden: new Set([FAMILY]), chosen: NONE });
    expect(only.get("2027-01-01")!.map(({ calendar }) => calendar)).toEqual(["calendar.free_days"]);
    expect(placed(both, { hidden: new Set([FAMILY, "calendar.free_days"]) })).toEqual([]);
  });

  it("does not take events for one that end on different days", () => {
    const short = allDay("Camp", "2026-12-30", "2026-12-31");
    const long = allDay("Camp", "2026-12-30", "2027-01-01", WORK);
    expect(placed([short, long])).toEqual(["2026-12-30: Camp, Camp", "2026-12-31: Camp"]);
  });

  it.each([
    ["two calendars", WORK],
    ["one calendar", FAMILY],
  ])("does not take events of %s for one that end at different times", (_name, calendar) => {
    const start = "2026-12-29T18:00:00+01:00";
    const short = timed("Training", start, "2026-12-29T19:00:00+01:00");
    const long = timed("Training", start, "2026-12-29T20:00:00+01:00", calendar);
    const ofDay = eventsByDay(hass, [short, long], WEEK, { hidden: NONE, chosen: NONE }).get(
      TODAY,
    )!;
    expect(ofDay.map((event) => timeOnDay(hass, event, TODAY))).toEqual([
      "18:00 – 19:00",
      "18:00 – 20:00",
    ]);
  });

  it("takes events for one that end at the same moment, however it is written", () => {
    const home = timed("Training", "2026-12-29T18:00:00+01:00", "2026-12-29T19:00:00+01:00");
    const utc = timed("Training", "2026-12-29T17:00:00Z", "2026-12-29T18:00:00.000Z", WORK);
    expect(placed([home, utc])).toEqual(["2026-12-29: Training"]);
  });

  it("takes all-day events for one by their last day, also when the end is written as the start", () => {
    const usual = allDay("Camp", "2026-12-30", "2026-12-31");
    const other = allDay("Camp", "2026-12-30", "2026-12-30", WORK);
    expect(placed([usual, other])).toEqual(["2026-12-30: Camp"]);
  });

  it("takes over the place and description that the event it keeps does not have", () => {
    const [start, end] = ["2026-12-29T18:00:00+01:00", "2026-12-29T19:00:00+01:00"];
    const kept = { ...timed("Training", start, end), location: "Gym" };
    const other = {
      ...timed("Training", start, end, WORK),
      location: "Somewhere else",
      description: "Bring water",
    };
    for (const events of [
      [kept, other],
      [other, kept],
    ]) {
      const byDay = eventsByDay(hass, events, WEEK, { hidden: NONE, chosen: NONE });
      expect(byDay.get(TODAY)).toEqual([{ ...kept, description: "Bring water" }]);
    }
  });

  it("leaves out a calendar that only counts by all it has, unless it is chosen", () => {
    const weeks = Array.from({ length: 4 }, (_, index) => {
      const start = daysAfter("2026-12-28", index * 7);
      return allDay(`Week ${index}`, start, daysAfter(start, 7));
    });
    expect(placed(weeks)).toEqual([]);
    expect(placed(weeks, { chosen: new Set([FAMILY]) })).toHaveLength(7);
    // With only one of them, nobody could tell, so more than is shown has to be asked for.
    expect(placed(weeks.slice(0, 1))).toHaveLength(6);
  });
});

describe("timeOnDay", () => {
  const trip = timed("Trip", "2026-12-29T14:00:00+01:00", "2026-12-31T10:00:00+01:00");

  it("says the begin on the first day, the end on the last, and all day in between", () => {
    expect(["2026-12-29", "2026-12-30", "2026-12-31"].map((day) => timeOnDay(hass, trip, day)))
      // The same words as for an event without times.
      .toEqual(["from 14:00", "All day", "until 10:00"]);
    expect(timeOnDay(home("de"), trip, "2026-12-31")).toBe("bis 10:00");
  });

  it("says begin and end of an event of one day", () => {
    const evening = timed("Film", "2026-12-29T20:30:00+01:00", "2026-12-30T00:00:00+01:00");
    expect(timeOnDay(hass, evening, TODAY)).toBe("20:30 – 00:00");
    expect(timeOnDay(hass, { ...evening, end: evening.start }, TODAY)).toBe("20:30");
    expect(timeOnDay(hass, allDay("A", TODAY, TODAY), TODAY)).toBe("All day");
    const american = { ...hass, locale: { language: "en", time_format: "12" } };
    expect(timeOnDay(american, evening, TODAY)).toBe("8:30\u00a0PM – 12:00\u00a0AM");
  });
});

describe("isRunning", () => {
  it("is an event with times from its begin until its end", () => {
    const event = timed("A", "2026-12-29T18:30:00+01:00", "2026-12-29T19:00:00+01:00");
    expect(isRunning(event, NOW)).toBe(true);
    expect(isRunning(event, new Date("2026-12-29T18:00:00Z"))).toBe(false);
    expect(isRunning(allDay("A", TODAY, TODAY), NOW)).toBe(false);
  });
});

describe("the words", () => {
  it("for the days that are shown have the year only where it is another", () => {
    expect(wordsOfSpan(hass, { first: "2026-12-07", end: "2026-12-14" }, TODAY)).toMatch(
      /^Dec 7\s–\s13$/,
    );
    expect(wordsOfSpan(hass, WEEK, TODAY)).toMatch(/2026.*2027/);
    expect(wordsOfMonth(home("de"), "2027-03-01")).toBe("März 2027");
    expect(wordsOfDay(hass, TODAY)).toBe("Tuesday, December 29");
  });

  it("for the details of an event have the whole date", () => {
    expect(datesOfEvent(hass, allDay("A", TODAY, "2026-12-30"))).toEqual([
      "Tuesday, December 29, 2026",
      "All day",
    ]);
    expect(datesOfEvent(hass, allDay("A", TODAY, "2027-01-02"))).toEqual([
      "Tue, Dec 29, 2026 – Fri, Jan 1, 2027",
      "All day",
    ]);
    expect(
      datesOfEvent(hass, timed("A", "2026-12-29T20:00:00+01:00", "2026-12-31T00:00:00+01:00")),
    ).toEqual(["Tue, Dec 29, 2026 20:00 – Thu, Dec 31, 2026 00:00"]);
    expect(
      datesOfEvent(hass, timed("A", "2026-12-29T20:00:00+01:00", "2026-12-29T21:00:00+01:00")),
    ).toEqual(["Tuesday, December 29, 2026", "20:00 – 21:00"]);
  });
});
