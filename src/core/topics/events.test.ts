import { describe, expect, it } from "vitest";
import { topicHass } from "../../../test/topics";
import type { HomeAssistant } from "../types";
import {
  dayOf,
  daysAfter,
  eventWords,
  homeTime,
  nextDays,
  nextEventOf,
  nextOne,
  nextThree,
  onlyCounts,
  shortWhen,
  toEvent,
  upcoming,
  type CalendarEvent,
} from "./events";

const NOW = new Date("2026-12-29T17:30:00Z"); // Tuesday, 18:30 in Zurich

const CALENDARS = [
  {
    id: "calendar.family",
    platform: "local_calendar",
    attributes: { friendly_name: "Family" },
  },
  {
    id: "calendar.free_days",
    platform: "holiday",
    attributes: { friendly_name: "Public holidays" },
  },
  // Its name says holiday, but only the integration counts.
  { id: "calendar.holidays", platform: "caldav", attributes: { friendly_name: "Holidays" } },
];
const home = (time_zone = "Europe/Zurich", language = "en"): HomeAssistant => ({
  ...topicHass(CALENDARS, {}, language),
  config: { time_zone },
});
const hass = home();

const allDay = (
  title: string,
  start: string,
  end = daysAfter(start, 1),
  calendar = "calendar.family",
): CalendarEvent => ({ calendar, title, start, end, isAllDay: true });
const timed = (
  title: string,
  start: string,
  end: string,
  calendar = "calendar.family",
): CalendarEvent => ({ calendar, title, start, end, isAllDay: false });

const film = timed("Film night", "2026-12-29T20:30:00+01:00", "2026-12-29T22:30:00+01:00");
const birthday = allDay("Mia's birthday", "2026-12-29");
const dentist = timed("Dentist", "2026-12-30T15:00:00+01:00", "2026-12-30T16:00:00+01:00");

const titles = (events: CalendarEvent[]): string[] => events.map(({ title }) => title);
const upcomingTitles = (events: CalendarEvent[], now = NOW, at = hass): string[] =>
  titles(upcoming(at, events, now));

describe("toEvent", () => {
  const read = (start: unknown, end: unknown, summary: unknown = "Dentist") =>
    toEvent("calendar.family", { summary, start, end });

  it.each([
    ["as text", "2026-12-30", "2026-12-31"],
    ["as an object", { date: "2026-12-30" }, { date: "2026-12-31" }],
  ])("reads an all-day event with its dates %s", (_name, start, end) => {
    expect(read(start, end)).toEqual(allDay("Dentist", "2026-12-30"));
  });

  it.each([
    ["as text", dentist.start, dentist.end],
    ["as an object", { dateTime: dentist.start }, { dateTime: dentist.end }],
  ])("reads an event with its times %s", (_name, start, end) => {
    expect(read(start, end)).toEqual(dentist);
  });

  it("reads times in UTC and with parts of a second", () => {
    expect(read("2026-12-30T14:00:00Z", "2026-12-30T15:00:00.123456+00:00")?.isAllDay).toBe(false);
  });

  it("removes spaces around the title", () => {
    expect(read("2026-12-30", "2026-12-31", " Dentist ")?.title).toBe("Dentist");
  });

  it.each([
    ["nothing", null],
    ["a text", "Dentist"],
    ["no dates", { summary: "Dentist" }],
    ["no end", { summary: "Dentist", start: "2026-12-30" }],
    ["no title", { start: "2026-12-30", end: "2026-12-31" }],
    ["an empty title", { summary: " ", start: "2026-12-30", end: "2026-12-31" }],
    ["a title that is no text", { summary: 5, start: "2026-12-30", end: "2026-12-31" }],
    ["a day that does not exist", { summary: "A", start: "2026-02-31", end: "2026-03-04" }],
    ["a month that does not exist", { summary: "A", start: "2026-13-01", end: "2026-13-02" }],
    ["other words", { summary: "A", start: "tomorrow", end: "later" }],
    ["a number", { summary: "A", start: 20261230, end: 20261231 }],
    ["empty objects", { summary: "A", start: {}, end: { date: null } }],
    ["an object that is no text", { summary: "A", start: { toString: 1 }, end: { date: [] } }],
    ["a time without an offset", { summary: "A", start: "2026-12-30T15:00:00", end: dentist.end }],
    [
      "an hour that does not exist",
      { summary: "A", start: "2026-12-30T25:00:00Z", end: "2026-12-31T00:00:00Z" },
    ],
    ["a day and a time", { summary: "A", start: "2026-12-30", end: dentist.end }],
  ])("leaves out %s", (_name, raw) => {
    expect(toEvent("calendar.family", raw)).toBeUndefined();
  });
});

describe("the days of a home", () => {
  it("are those of its time zone", () => {
    const noon = new Date("2026-12-29T12:00:00Z");
    expect(dayOf(home("Pacific/Auckland"), noon)).toBe("2026-12-30");
    expect(dayOf(home("Europe/Zurich"), noon)).toBe("2026-12-29");
    expect(dayOf(home("America/Los_Angeles"), new Date("2026-12-29T07:59:00Z"))).toBe("2026-12-28");
  });

  it("are counted over months, years and changes of the clock", () => {
    expect(daysAfter("2026-12-29", 28)).toBe("2027-01-26");
    expect(daysAfter("2026-03-28", 2)).toBe("2026-03-30");
    expect(daysAfter("2028-02-28", 1)).toBe("2028-02-29");
  });

  it.each([
    ["Europe/Zurich", "2026-12-29", "2026-12-28T23:00:00.000Z"],
    ["Pacific/Auckland", "2026-12-30", "2026-12-29T11:00:00.000Z"],
    ["America/Los_Angeles", "2026-12-29", "2026-12-29T08:00:00.000Z"],
    // The clock changes later on this day.
    ["Europe/Zurich", "2026-03-29", "2026-03-28T23:00:00.000Z"],
    ["Europe/Zurich", "2026-10-25", "2026-10-24T22:00:00.000Z"],
    ["Europe/Zurich", "2026-03-30", "2026-03-29T22:00:00.000Z"],
    // The clock goes from 0:00 to 1:00, so the day begins at 1:00.
    ["Africa/Cairo", "2026-04-24", "2026-04-23T22:00:00.000Z"],
    // The clock goes from 1:00 back to 0:00, so midnight comes twice.
    ["America/Havana", "2026-11-01", "2026-11-01T04:00:00.000Z"],
  ])("begin at midnight in %s on %s", (zone, day, expected) => {
    expect(homeTime(home(zone), day).toISOString()).toBe(expected);
  });

  it("have times of their own", () => {
    expect(homeTime(hass, "2026-12-29", "20:30:00").toISOString()).toBe("2026-12-29T19:30:00.000Z");
  });
});

describe("onlyCounts", () => {
  const weekly = (...names: string[]): CalendarEvent[] =>
    names.map((name, index) => allDay(name, daysAfter("2026-12-28", 7 * index)));

  it("is a calendar of week numbers", () => {
    expect(onlyCounts(weekly("Week 1", "Week 2", "Week 3"))).toBe(true);
    expect(onlyCounts(weekly("Week 53", "Week 1", "Week 2", "Week 3"))).toBe(true);
    expect(onlyCounts(weekly("1", "2", "3"))).toBe(true);
  });

  it("is not a waste collection, too few events, or anything else among them", () => {
    expect(onlyCounts(weekly("Paper collection", "Paper collection", "Paper collection"))).toBe(
      false,
    );
    expect(onlyCounts(weekly("Week 1", "Week 2"))).toBe(false);
    expect(onlyCounts(weekly("Week 1", "Week 2", "Week 3", "Holiday 4"))).toBe(false);
    expect(onlyCounts(weekly("Week", "Week 2", "Week 3"))).toBe(false);
    expect(onlyCounts(weekly("Bin 240 l", "Bin 240 l", "Bin 240 l"))).toBe(false);
    expect(onlyCounts(weekly("Bin 1", "Bin 2", "Bin 1", "Bin 2"))).toBe(false);
    expect(onlyCounts([...weekly("Week 1", "Week 2"), { ...dentist, title: "Week 3" }])).toBe(
      false,
    );
    expect(onlyCounts([])).toBe(false);
  });
});

describe("upcoming", () => {
  it("leaves out a calendar that only counts, also when most of it is over", () => {
    const weeks = ["2026-12-14", "2026-12-21", "2026-12-28"].map((day, index) =>
      allDay(`Week ${51 + index}`, day, daysAfter(day, 7), "calendar.weeks"),
    );
    expect(upcomingTitles([...weeks, dentist])).toEqual(["Dentist"]);
  });

  it("judges every calendar for itself", () => {
    const parts = ["calendar.a", "calendar.b", "calendar.c"].map((calendar, index) =>
      allDay(`Part ${index}`, "2026-12-30", "2026-12-31", calendar),
    );
    expect(upcomingTitles(parts)).toHaveLength(3);
  });

  it("leaves out an event that has ended", () => {
    const end = new Date(film.end);
    expect(upcomingTitles([film], new Date(end.getTime() - 1))).toEqual(["Film night"]);
    expect(upcomingTitles([film], end)).toEqual([]);
  });

  it("keeps an all-day event until midnight at home", () => {
    expect(upcomingTitles([birthday], new Date("2026-12-29T22:59:59Z"))).toHaveLength(1);
    expect(upcomingTitles([birthday], new Date("2026-12-29T23:00:00Z"))).toEqual([]);
  });

  it("keeps an all-day event that ends on the day it starts", () => {
    expect(upcomingTitles([allDay("Trip", "2026-12-29", "2026-12-29")])).toEqual(["Trip"]);
  });

  it("counts events as one that start together and are called the same", () => {
    const newYear = allDay("New Year", "2027-01-01");
    const newYearsDay = allDay("New Year's Day", "2027-01-01", undefined, "calendar.free_days");
    expect(upcomingTitles([newYear, newYearsDay])).toEqual(["New Year's Day"]);
    expect(upcomingTitles([newYearsDay, newYear])).toEqual(["New Year's Day"]);
    expect(upcomingTitles([film, { ...film, start: "2026-12-29T19:30:00Z" }])).toHaveLength(1);
  });

  it("keeps, of equal titles, not that of a holiday calendar, then that of the lower id", () => {
    const [holiday, late, early] = ["free_days", "work", "family"].map((name) =>
      allDay("New Year", "2027-01-01", undefined, `calendar.${name}`),
    ) as [CalendarEvent, CalendarEvent, CalendarEvent];
    for (const order of [
      [holiday, late, early],
      [early, late, holiday],
      [late, holiday, early],
    ])
      expect(upcoming(hass, order, NOW)).toEqual([early]);
    // The id of the holidays comes first here, but only the integration counts.
    expect(upcoming(hass, [holiday, late], NOW)).toEqual([late]);
  });

  it("keeps the same events in any order of the calendars", () => {
    const events = ["Trip", "Trip to Rome", "Trip to Bern"].map((title) =>
      allDay(title, "2026-12-30"),
    );
    const orders = [events, [...events].reverse(), [events[1]!, events[0]!, events[2]!]];
    for (const order of orders)
      expect(upcomingTitles(order).sort()).toEqual(["Trip", "Trip to Bern", "Trip to Rome"]);
  });

  it("never takes two events of one's own for one because their titles begin alike", () => {
    const start = ["2026-12-30T15:00:00+01:00", "2026-12-30T16:00:00+01:00"] as const;
    const pairs = [
      ["Ben", "Benno"],
      ["Meeting", "Meeting Anna"],
    ];
    for (const [short, long] of pairs as [string, string][])
      for (const calendar of ["calendar.family", "calendar.work"]) {
        const day = allDay(long, "2026-12-30", undefined, calendar);
        expect(upcomingTitles([allDay(short, "2026-12-30"), day])).toHaveLength(2);
        const time = timed(long, ...start, calendar);
        expect(upcomingTitles([timed(short, ...start), time])).toHaveLength(2);
      }
  });

  it("takes an event for a holiday only where a word ends", () => {
    const holiday = (title: string): CalendarEvent =>
      allDay(title, "2027-01-01", undefined, "calendar.free_days");
    expect(upcomingTitles([allDay("New", "2027-01-01"), holiday("Newcomers' Day")])).toHaveLength(
      2,
    );
    expect(upcomingTitles([allDay("New Year party", "2027-01-01"), holiday("New Year")])).toEqual([
      "New Year party",
    ]);
    const start = ["2027-01-01T00:00:00+01:00", "2027-01-02T00:00:00+01:00"] as const;
    const midnight = timed("New Year's Day", ...start, "calendar.free_days");
    expect(upcomingTitles([timed("New Year", ...start), midnight])).toHaveLength(2);
  });

  it("does not let a holiday join events that are not the same", () => {
    const own = ["New Year", "New Year's Day party"].map((title) => allDay(title, "2027-01-01"));
    const holiday = allDay("New Year's Day", "2027-01-01", undefined, "calendar.free_days");
    for (const order of [
      [...own, holiday],
      [holiday, ...own],
    ])
      expect(upcomingTitles(order).sort()).toEqual(["New Year", "New Year's Day party"]);
    const alike = [allDay("New Year", "2027-01-01"), allDay("New", "2027-01-01")];
    expect(upcomingTitles([...alike, holiday])).toHaveLength(2);
  });

  it("keeps an event of one's own that is a holiday as one's own, with the fuller title", () => {
    const own = allDay("New Year", "2027-01-01");
    const holiday = allDay("New Year's Day", "2027-01-01", undefined, "calendar.free_days");
    expect(upcoming(hass, [holiday, own], NOW)).toEqual([{ ...own, title: "New Year's Day" }]);
  });

  it("keeps a calendar that only counts where the user wants to see it", () => {
    const weeks = [0, 7, 14].map((days) =>
      allDay(`Week ${days}`, daysAfter("2026-12-28", days), undefined, "calendar.weeks"),
    );
    const chosen = new Set(["calendar.weeks"]);
    expect(upcoming(hass, weeks, new Date("2026-12-28T12:00:00Z"), chosen)).toHaveLength(3);
    expect(nextThree(hass, weeks, new Date("2026-12-28T12:00:00Z"), chosen)).toHaveLength(3);
    expect(nextDays(hass, weeks, new Date("2026-12-28T12:00:00Z"), chosen)).toHaveLength(1);
    expect(upcoming(hass, weeks, NOW, new Set(["calendar.family"]))).toEqual([]);
  });

  it("keeps events apart that start at other times or are called otherwise", () => {
    const again = timed("Film night", "2026-12-29T21:30:00+01:00", "2026-12-29T23:30:00+01:00");
    expect(upcomingTitles([film, again])).toHaveLength(2);
    expect(upcomingTitles([birthday, allDay("Tom's birthday", "2026-12-29")])).toHaveLength(2);
    const midnight = timed("Trip", "2026-12-30T00:00:00+01:00", "2026-12-30T10:00:00+01:00");
    expect(upcomingTitles([midnight, allDay("Trip", "2026-12-30")])).toHaveLength(2);
  });

  it("does not let an event that is over replace one that is not", () => {
    const short = timed("Fair", "2026-12-29T09:00:00+01:00", "2026-12-29T10:00:00+01:00");
    const long = { ...short, end: "2026-12-29T20:00:00+01:00", calendar: "calendar.holidays" };
    expect(upcoming(hass, [short, long], NOW)).toEqual([long]);
  });

  it("sorts by day, all-day ones first, then by time", () => {
    const early = timed("Run", "2026-12-30T06:00:00Z", "2026-12-30T07:00:00Z");
    expect(upcomingTitles([dentist, early, allDay("Trip", "2026-12-30"), film, birthday])).toEqual([
      "Mia's birthday",
      "Film night",
      "Trip",
      "Run",
      "Dentist",
    ]);
  });

  it("counts an event that is running as one of today", () => {
    const fair = timed("Fair", "2026-12-27T09:00:00+01:00", "2026-12-31T18:00:00+01:00");
    const vacation = allDay("Vacation", "2026-12-20", "2027-01-05");
    expect(upcomingTitles([film, fair, birthday, vacation])).toEqual([
      "Mia's birthday",
      "Vacation",
      "Fair",
      "Film night",
    ]);
  });

  it("goes by the day of the home, not by that of the browser", () => {
    const auckland = home("Pacific/Auckland");
    const noon = new Date("2026-12-29T12:00:00Z");
    const trip = allDay("Trip", "2026-12-30");
    expect(eventWords(auckland, trip, noon).when).toBe("All day");
    expect(upcomingTitles([trip, birthday], noon, auckland)).toEqual(["Trip"]);
    expect(eventWords(home("America/Los_Angeles"), trip, noon).when).toBe("Tomorrow");
  });
});

describe("nextDays", () => {
  it("has the next seven days that have an event, at most ten each", () => {
    const many = Array.from({ length: 12 }, (_, index) =>
      allDay(`Trip ${"x".repeat(index)}y`, "2027-01-04"),
    );
    const outside = allDay("Fair", "2027-01-05");
    const days = nextDays(hass, [outside, ...many, dentist, film, birthday], NOW);
    expect(days.map(({ day, events, more }) => [day, events.length, more])).toEqual([
      ["2026-12-29", 2, 0],
      ["2026-12-30", 1, 0],
      ["2027-01-04", 10, 2],
    ]);
    expect(titles(days[0]!.events)).toEqual(["Mia's birthday", "Film night"]);
    expect(nextDays(hass, [outside], NOW)).toEqual([]);
  });
});

describe("nextThree", () => {
  const holiday = allDay("Local holiday", "2026-12-29", undefined, "calendar.free_days");
  const call = timed("Call", "2026-12-29T19:00:00+01:00", "2026-12-29T19:30:00+01:00");
  const threeTitles = (...events: CalendarEvent[]): string[] =>
    titles(nextThree(hass, events, NOW));

  it("prefers a time to a whole day and that to a holiday, and shows whole days first", () => {
    expect(threeTitles(holiday, birthday, film, call)).toEqual([
      "Mia's birthday",
      "Call",
      "Film night",
    ]);
    expect(threeTitles(holiday, film, call, dentist)).toEqual([
      "Local holiday",
      "Call",
      "Film night",
    ]);
  });

  it("prefers the earlier day to everything else", () => {
    const early = timed("Run", "2026-12-30T07:00:00+01:00", "2026-12-30T08:00:00+01:00");
    expect(threeTitles(early, dentist, holiday, film)).toEqual([
      "Local holiday",
      "Film night",
      "Run",
    ]);
  });

  it("knows holidays by the integration, not by the name", () => {
    const named = { ...holiday, title: "School party", calendar: "calendar.holidays" };
    expect(threeTitles(holiday, named, film, call)).toEqual(["School party", "Call", "Film night"]);
  });

  it("shows fewer when there are fewer", () => {
    expect(threeTitles(film)).toEqual(["Film night"]);
    expect(threeTitles()).toEqual([]);
  });
});

describe("nextOne", () => {
  const holiday = allDay("Local holiday", "2026-12-29", undefined, "calendar.free_days");
  const next = (...events: CalendarEvent[]): string | undefined =>
    nextOne(hass, events, NOW)?.title;

  it("prefers a time to a whole day and that to a holiday, on the earliest day", () => {
    expect(next(holiday, birthday, film, dentist)).toBe("Film night");
    expect(next(holiday, birthday, dentist)).toBe("Mia's birthday");
    expect(next(dentist, holiday)).toBe("Local holiday");
    expect(next(dentist)).toBe("Dentist");
    expect(next()).toBeUndefined();
  });

  it("prefers what is running to what comes later today", () => {
    const running = timed("Yoga", "2026-12-29T18:00:00+01:00", "2026-12-29T19:00:00+01:00");
    expect(next(film, running)).toBe("Yoga");
  });

  it("looks seven days ahead, today included", () => {
    const at = (day: string) => timed(day, day + "T10:00:00+01:00", day + "T11:00:00+01:00");
    expect(next(at("2027-01-04"))).toBe("2027-01-04");
    expect(next(at("2027-01-05"))).toBeUndefined();
  });
});

describe("shortWhen", () => {
  const when = (event: CalendarEvent, now = NOW, at = hass) => shortWhen(at, event, now);
  const friday = timed("Party", "2027-01-01T20:00:00+01:00", "2027-01-01T23:00:00+01:00");

  it("says the time today, and the day as well later", () => {
    expect(when(film)).toBe("20:30");
    expect(when(film, new Date(film.start))).toBe("Now");
    expect(when(birthday)).toBe("All day");
    expect(when(dentist)).toBe("Tomorrow 15:00");
    expect(when(friday)).toBe("Fri 20:00");
    expect(when(allDay("Trip", "2026-12-30"))).toBe("Tomorrow");
    expect(when(allDay("Trip", "2027-01-01"))).toBe("Fri");
  });

  it("goes by the day and the language at home", () => {
    // There it is 2:30 on the day of the film already.
    expect(when(film, NOW, home("Asia/Tokyo"))).toBe("04:30");
    expect(when(film, NOW, home("America/New_York"))).toBe("14:30");
    expect(when(dentist, NOW, home(undefined, "de"))).toBe("Morgen 15:00");
    expect(when(friday, NOW, home(undefined, "de"))).toBe("Fr 20:00");
  });
});

describe("eventWords", () => {
  const words = (event: CalendarEvent, now = NOW, at = hass) => eventWords(at, event, now);

  it("says that an event of today takes all day, and its calendar", () => {
    expect(words(birthday)).toEqual({ when: "All day", detail: "Family" });
    expect(words(allDay("Vacation", "2026-12-20", "2027-01-05")).when).toBe("All day");
  });

  it.each([
    ["2026-12-29T17:30:00Z", "in 2 h"],
    ["2026-12-29T18:29:00Z", "in 1 h"],
    ["2026-12-29T18:30:29Z", "in 1 h"],
    ["2026-12-29T18:31:00Z", "in 59 min"],
    ["2026-12-29T19:29:50Z", "in 1 min"],
  ])("says at %s that an event of today begins %s", (now, detail) => {
    expect(words(film, new Date(now))).toEqual({ when: "20:30", detail });
  });

  it("says that an event is running", () => {
    expect(words(film, new Date(film.start))).toEqual({ when: "Now", detail: "Family" });
  });

  it("says the time of an event of tomorrow or later", () => {
    expect(words(dentist)).toEqual({ when: "Tomorrow", detail: "15:00" });
    const friday = timed("Party", "2027-01-01T20:00:00+01:00", "2027-01-01T23:00:00+01:00");
    expect(words(friday)).toEqual({ when: "Friday", detail: "20:00" });
  });

  it("says the calendar of an all-day event of tomorrow or later", () => {
    expect(words(allDay("Trip", "2026-12-30"))).toEqual({ when: "Tomorrow", detail: "Family" });
    expect(words(allDay("Trip", "2026-12-31"))).toEqual({ when: "Thursday", detail: "Family" });
  });

  it("adds the date from the seventh day on, when the weekday alone would mislead", () => {
    const words7 = (day: string, at = hass) => words(allDay("Trip", day), NOW, at).when;
    const british = home(undefined, "en-GB");
    expect(words7("2027-01-04", british)).toBe("Monday");
    expect(words7("2027-01-05", british)).toMatch(/^Tue,? 5 Jan$/);
    expect(words7("2027-01-19", british)).toMatch(/^Tue,? 19 Jan$/);
    expect(words7("2027-01-19")).toBe("Tue, Jan 19");
    expect(words7("2027-01-19", home(undefined, "de"))).toBe("Di., 19. Jan.");
    const party = timed("Party", "2027-01-19T20:00:00+01:00", "2027-01-19T23:00:00+01:00");
    expect(words(party)).toEqual({ when: "Tue, Jan 19", detail: "20:00" });
  });

  it("calls an event after midnight tomorrow, however soon it is", () => {
    const night = timed("Flight", "2026-12-30T00:30:00+01:00", "2026-12-30T04:00:00+01:00");
    expect(words(night, new Date("2026-12-29T22:45:00Z")).when).toBe("Tomorrow");
  });

  it("speaks German and writes the time as the user wants it", () => {
    const german = home(undefined, "de");
    expect(words(birthday, NOW, german).when).toBe("Ganztägig");
    expect(words(dentist, NOW, german).when).toBe("Morgen");
    expect(words(film, NOW, german).detail).toBe("in 2 h");
    expect(words(allDay("Reise", "2026-12-31"), NOW, german).when).toBe("Donnerstag");
    const twelve = { ...hass, locale: { language: "en", time_format: "12" } };
    expect(words(film, NOW, twelve).when).toMatch(/^8:30\sPM$/);
  });
});

describe("nextEventOf", () => {
  const read = (attributes: Record<string, unknown>, zone?: string) =>
    nextEventOf(
      { ...topicHass([{ id: "calendar.family", attributes }]), config: { time_zone: zone } },
      "calendar.family",
    );

  it("reads the times of the attributes as those of the home", () => {
    const attributes = {
      message: "Dentist",
      all_day: false,
      start_time: "2026-12-30 15:00:00",
      end_time: "2026-12-30 16:00:00",
    };
    expect(read(attributes, "Pacific/Auckland")).toEqual(
      timed("Dentist", "2026-12-30T02:00:00.000Z", "2026-12-30T03:00:00.000Z"),
    );
  });

  it("reads the days of an all-day event", () => {
    const attributes = {
      message: "Trip",
      all_day: true,
      start_time: "2026-12-30 00:00:00",
      end_time: "2027-01-02 00:00:00",
    };
    expect(read(attributes, "Europe/Zurich")).toEqual(allDay("Trip", "2026-12-30", "2027-01-02"));
  });

  it("reads nothing without an event, or from one it does not understand", () => {
    expect(read({})).toBeUndefined();
    expect(read({ message: "Trip", start_time: "soon", end_time: 5 })).toBeUndefined();
    expect(nextEventOf(hass, "calendar.gone")).toBeUndefined();
  });
});
