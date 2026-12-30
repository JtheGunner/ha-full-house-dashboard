import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { topicHass } from "../../../test/topics";
import type { MomentConfig, MomentRule, MomentWhen } from "../config";
import type { CalendarsKnown } from "../topics/event-store";
import { homeTime, type CalendarEvent } from "../topics/events";
import type { FeedState } from "../topics/feed";
import { momentAt, reasonOf, ruleCalendars, type Choice } from "./engine";

const SPORTS = "calendar.sports";
const OTHER = "calendar.other";
const hass = topicHass([{ id: SPORTS }, { id: OTHER }]);

/** A time of the home, such as "2026-12-30T21:00". */
const at = (text: string): Date => {
  const [day, time] = text.split("T") as [string, string];
  return homeTime(hass, day, `${time}:00`);
};

const rule = (when: MomentWhen, name = "Rule"): MomentRule => ({ name, when, tiles: ["weather"] });
const time = (start: string, end: string, name?: string): MomentRule =>
  rule({ type: "time", start, end }, name);
const date = (from: string, to: string, start?: string, end?: string): MomentRule =>
  rule({ type: "date", from, to, ...(start && end ? { start, end } : {}) });
const match = (extra: Partial<Extract<MomentWhen, { type: "calendar" }>> = {}): MomentRule =>
  rule({ type: "calendar", calendar: SPORTS, ...extra });

const timed = (start: string, end: string, title = "Match"): CalendarEvent => ({
  calendar: SPORTS,
  title,
  start: at(start).toISOString(),
  end: at(end).toISOString(),
  isAllDay: false,
});
const allDay = (start: string, end: string, title = "Cup"): CalendarEvent => ({
  calendar: SPORTS,
  title,
  start,
  end,
  isAllDay: true,
});

const sports = (events: CalendarEvent[], state: FeedState = "ready"): CalendarsKnown =>
  new Map([[SPORTS, { state, entries: events }]]);

const evaluate = (moment: MomentConfig, now: string, known: CalendarsKnown = new Map()) =>
  momentAt(hass, moment, known, at(now), ({ tiles }) => (tiles?.length ?? 0) > 0);

const applies = (one: MomentRule, now: string, events: CalendarEvent[] = []): boolean =>
  evaluate({ rules: [one] }, now, sports(events)).current.key === "0";

const keys = (day: Choice[]): string[] => day.map(({ key }) => key);

describe.each(["Europe/Zurich", "America/New_York"])("in a process in %s", (processZone) => {
  beforeEach(() => void vi.stubEnv("TZ", processZone));
  afterEach(() => void vi.unstubAllEnvs());

  it("really runs there", () => {
    const offset = processZone === "Europe/Zurich" ? -60 : 300;
    expect(new Date("2026-12-30T12:00:00Z").getTimezoneOffset()).toBe(offset);
  });

  describe("a time rule", () => {
    it.each([
      ["04:59", false],
      ["05:00", true],
      ["09:59", true],
      ["10:00", false],
    ])("from 05:00 to 10:00 at %s: %s", (clock, expected) => {
      expect(applies(time("05:00", "10:00"), `2026-12-30T${clock}`)).toBe(expected);
    });

    // 2027-01-01 is a Friday.
    it.each([
      ["2027-01-02T01:00", true],
      ["2027-01-01T01:00", false],
      ["2027-01-01T23:00", true],
    ])("of Friday from 22:00 to 02:00 at %s: %s", (now, expected) => {
      const friday = rule({ type: "time", start: "22:00", end: "02:00", weekdays: ["fri"] });
      expect(applies(friday, now)).toBe(expected);
    });

    it("without any weekday applies every day", () => {
      const every = rule({ type: "time", start: "05:00", end: "10:00", weekdays: [] });
      expect(applies(every, "2026-12-30T06:00")).toBe(true);
    });

    it.each(["00:00", "05:59", "06:00", "23:59"])(
      "that starts when it ends applies all day, also at %s",
      (clock) => {
        const moment = { rules: [time("06:00", "06:00")] };
        const { current } = evaluate(moment, `2026-12-30T${clock}`);
        expect(current.span).toEqual({
          start: at("2026-12-30T00:00"),
          end: at("2026-12-31T00:00"),
          isAllDay: true,
        });
      },
    );

    // In spring 02:30 is skipped and counts as before the change, in autumn it comes twice.
    it.each([
      ["2026-03-29", "2026-03-29T01:30:00Z", "2026-03-29T02:00:00Z"],
      ["2026-10-25", "2026-10-25T00:30:00Z", "2026-10-25T03:00:00Z"],
    ])("applies in the night of %s", (day, start, end) => {
      const { current } = evaluate({ rules: [time("02:30", "04:00")] }, `${day}T03:30`);
      expect(current.key).toBe("0");
      expect(current.span?.start.toISOString()).toBe(new Date(start).toISOString());
      expect(current.span?.end.toISOString()).toBe(new Date(end).toISOString());
    });
  });

  describe("a date rule", () => {
    it.each([
      ["2026-12-20T00:00", true],
      ["2027-01-06T23:59", true],
      ["2027-01-07T00:00", false],
      ["2026-12-19T23:59", false],
    ])("over New Year at %s: %s", (now, expected) => {
      expect(applies(date("12-20", "01-06"), now)).toBe(expected);
    });

    it.each([
      ["2026-12-27T00:30", true],
      ["2026-12-01T00:30", false],
      ["2026-12-26T22:00", true],
      ["2026-12-27T22:00", false],
    ])("with times past midnight goes by the day of the start, at %s: %s", (now, expected) => {
      expect(applies(date("12-01", "12-26", "22:00", "01:00"), now)).toBe(expected);
    });

    it("with a year happens once", () => {
      const once = date("2026-12-24", "2026-12-24");
      expect(applies(once, "2026-12-24T12:00")).toBe(true);
      expect(applies(once, "2027-12-24T12:00")).toBe(false);
    });

    it("that starts when it ends applies all day", () => {
      const { current } = evaluate(
        { rules: [date("12-30", "12-30", "08:00", "08:00")] },
        "2026-12-30T01:00",
      );
      expect(current.span?.isAllDay).toBe(true);
    });
  });

  describe("a calendar rule", () => {
    const event = timed("2026-12-30T14:00", "2026-12-30T16:00");

    it.each([
      ["13:29", false],
      ["13:30", true],
      ["16:29", true],
      ["16:30", false],
    ])("runs from 30 minutes ahead to 30 behind, at %s: %s", (clock, expected) => {
      expect(applies(match(), `2026-12-30T${clock}`, [event])).toBe(expected);
    });

    it.each(["13:59", "16:00"])("can run only for the event itself, not at %s", (clock) => {
      expect(applies(match({ before: 0, after: 0 }), `2026-12-30T${clock}`, [event])).toBe(false);
      expect(applies(match({ before: 0, after: 0 }), "2026-12-30T14:00", [event])).toBe(true);
    });

    it.each([
      ["FORMULA 1: Race", true],
      ["Formula E", false],
    ])("searches the title, ignoring case: %s", (title, expected) => {
      const found = timed("2026-12-30T14:00", "2026-12-30T16:00", title);
      expect(applies(match({ search: "formula 1" }), "2026-12-30T15:00", [found])).toBe(expected);
    });

    it.each(["Formula 1 ", "  Formula 1"])("ignores spaces around the text %j", (search) => {
      const found = timed("2026-12-30T14:00", "2026-12-30T16:00", "Formula 1");
      expect(applies(match({ search }), "2026-12-30T15:00", [found])).toBe(true);
    });

    it("applies to every event when the text is only spaces", () => {
      const found = timed("2026-12-30T14:00", "2026-12-30T16:00", "Final");
      expect(applies(match({ search: "  " }), "2026-12-30T15:00", [found])).toBe(true);
    });

    it("keeps the spaces inside the text", () => {
      const found = timed("2026-12-30T14:00", "2026-12-30T16:00", "Formula1");
      expect(applies(match({ search: "Formula 1 " }), "2026-12-30T15:00", [found])).toBe(false);
    });

    it.each(["2026-12-29T23:45", "2026-12-31T00:15"])(
      "has no lead or follow for an all-day event, at %s",
      (now) => {
        expect(applies(match(), now, [allDay("2026-12-30", "2026-12-31")])).toBe(false);
      },
    );

    it.each([
      ["2026-12-31", "2026-12-30T00:00", true],
      ["2027-01-02", "2027-01-01T23:59", true],
      ["2027-01-02", "2027-01-02T00:00", false],
      ["2026-12-30", "2026-12-30T12:00", true],
      ["2026-12-30", "2026-12-31T00:00", false],
    ])("applies to an all-day event until %s, at %s: %s", (end, now, expected) => {
      expect(applies(match(), now, [allDay("2026-12-30", end)])).toBe(expected);
    });

    it("still runs after midnight for an event that ended before", () => {
      const late = timed("2026-12-30T22:00", "2026-12-30T23:50");
      expect(applies(match({ after: 30 }), "2026-12-31T00:10", [late])).toBe(true);
    });

    it("takes of several running events the earliest to start", () => {
      const events = [
        timed("2026-12-30T15:00", "2026-12-30T17:00", "Later"),
        timed("2026-12-30T14:00", "2026-12-30T16:00", "Earlier"),
        timed("2026-12-30T09:00", "2026-12-30T10:00", "Over"),
      ];
      const { current } = evaluate({ rules: [match()] }, "2026-12-30T15:00", sports(events));
      expect(current.span).toEqual({
        start: at("2026-12-30T13:30"),
        end: at("2026-12-30T16:30"),
        isAllDay: false,
        event: events[1],
      });
    });
  });

  describe("a calendar rule whose events overlap with their leads and follows", () => {
    const shown = (now: string, events: CalendarEvent[]): string | undefined =>
      evaluate({ rules: [match()] }, now, sports(events)).current.span?.event?.title;
    const first = timed("2026-12-30T14:00", "2026-12-30T15:00", "A");
    const second = timed("2026-12-30T15:00", "2026-12-30T16:00", "B");

    it.each([
      ["14:50", "A"],
      ["15:00", "B"],
      ["15:10", "B"],
    ])("takes the event that is running, at %s: %s", (clock, title) => {
      expect(shown(`2026-12-30T${clock}`, [first, second])).toBe(title);
    });

    it("takes the next one in a gap", () => {
      const next = timed("2026-12-30T15:40", "2026-12-30T16:00", "Next");
      const later = timed("2026-12-30T15:45", "2026-12-30T16:00", "Later");
      expect(shown("2026-12-30T15:20", [later, first, next])).toBe("Next");
    });

    it("takes the one that ended last once all are over", () => {
      const longer = timed("2026-12-30T14:30", "2026-12-30T15:10", "Longer");
      const shorter = timed("2026-12-30T14:45", "2026-12-30T15:05", "Shorter");
      expect(shown("2026-12-30T15:20", [first, longer, shorter])).toBe("Longer");
    });

    it("takes a running event with a time before an all-day one", () => {
      const cup = allDay("2026-12-30", "2026-12-31");
      expect(shown("2026-12-30T14:30", [cup, first])).toBe("A");
      expect(shown("2026-12-30T13:45", [first, cup])).toBe("Cup");
      expect(shown("2026-12-30T15:10", [first, cup])).toBe("Cup");
    });
  });

  describe("the order", () => {
    const both = [time("05:00", "10:00", "Upper"), time("05:00", "10:00", "Lower")];

    it("lets the upper rule win", () => {
      const { current, day } = evaluate({ rules: both }, "2026-12-30T06:00");
      expect(current.key).toBe("0");
      expect(current.rule).toBe(both[0]);
      expect(keys(day)).toEqual(["0", "1"]);
    });

    it("passes over a rule without content, which has no place in the day", () => {
      const rules = [{ ...both[0]!, tiles: [] }, both[1]!];
      const { current, day } = evaluate({ rules }, "2026-12-30T06:00");
      expect(current.key).toBe("1");
      expect(keys(day)).toEqual(["1"]);
    });

    it.each<[string, CalendarsKnown, boolean]>([
      ["loading", sports([], "loading"), true],
      ["failed", sports([], "failed"), false],
      ["missing", new Map(), false],
    ])("goes on when a calendar above is %s", (_name, known, isUndecided) => {
      const rules = [match(), time("05:00", "10:00")];
      const moment = evaluate({ rules }, "2026-12-30T06:00", known);
      expect(moment.current.key).toBe("1");
      expect(moment.isUndecided).toBe(isUndecided);
    });

    it("is decided when the loading calendar is below the rule that applies", () => {
      const rules = [time("05:00", "10:00"), match()];
      const moment = evaluate({ rules }, "2026-12-30T06:00", sports([], "loading"));
      expect(moment.isUndecided).toBe(false);
    });

    it("is undecided while a calendar loads and nothing else applies", () => {
      const moment = evaluate({ rules: [match()] }, "2026-12-30T06:00", sports([], "loading"));
      expect(moment.current.key).toBe("otherwise");
      expect(moment.isUndecided).toBe(true);
    });

    it("does not wait for a calendar rule that has nothing to show", () => {
      const rules = [{ ...match(), tiles: [] }];
      const moment = evaluate({ rules }, "2026-12-30T06:00", sports([], "loading"));
      expect(moment.isUndecided).toBe(false);
    });
  });

  describe("the day", () => {
    it("ends with otherwise while no rule applies", () => {
      const rules = [time("05:00", "10:00")];
      const { current, day } = evaluate({ rules }, "2026-12-30T12:00");
      expect(current).toEqual({ key: "otherwise" });
      expect(keys(day)).toEqual(["0", "otherwise"]);
      expect(day.at(-1)).toBe(current);
    });

    it("is only otherwise without rules", () => {
      expect(keys(evaluate({}, "2026-12-30T12:00").day)).toEqual(["otherwise"]);
    });

    it.each(["01:00", "20:00"])("has the same order at %s as all day", (clock) => {
      const rules = [time("18:00", "05:00", "Evening"), time("05:00", "10:00", "Morning")];
      const { day } = evaluate({ rules }, `2026-12-30T${clock}`);
      expect(day.map((choice) => choice.rule?.name)).toEqual(["Morning", "Evening"]);
      expect(day[1]!.span?.start).toEqual(at("2026-12-30T18:00"));
    });

    it("puts first what only remains from yesterday", () => {
      const rules = [time("05:00", "10:00"), date("12-29", "12-29", "22:00", "01:00")];
      const { day } = evaluate({ rules }, "2026-12-30T06:00");
      expect(keys(day)).toEqual(["1", "0"]);
      expect(day[0]!.span?.start).toEqual(at("2026-12-29T22:00"));
    });

    it("puts all-day rules first", () => {
      const rules = [time("00:00", "01:00"), date("12-30", "12-30")];
      expect(keys(evaluate({ rules }, "2026-12-30T00:30").day)).toEqual(["1", "0"]);
    });

    it("leaves out what does not apply today", () => {
      const rules = [date("12-29", "12-29"), date("12-31", "12-31"), time("05:00", "10:00")];
      expect(keys(evaluate({ rules }, "2026-12-30T06:00").day)).toEqual(["2"]);
    });

    it.each([
      ["a multi-day event that began earlier", allDay("2026-12-27", "2027-01-02"), true],
      [
        "an event that only follows from yesterday",
        timed("2026-12-29T22:00", "2026-12-29T23:50"),
        true,
      ],
      ["the lead of an event of tomorrow", timed("2026-12-31T00:10", "2026-12-31T01:00"), true],
      ["an all-day event of tomorrow", allDay("2026-12-31", "2027-01-01"), false],
      ["an event that ended yesterday", timed("2026-12-29T20:00", "2026-12-29T23:00"), false],
    ])("counts %s", (_name, event, isThere) => {
      const { day } = evaluate({ rules: [match()] }, "2026-12-30T12:00", sports([event]));
      expect(day.some(({ key }) => key === "0")).toBe(isThere);
    });

    it("keeps the place of an all-day event beside one that starts today", () => {
      const tournament = allDay("2026-12-28", "2027-01-03");
      const events = [timed("2026-12-30T18:00", "2026-12-30T19:00"), tournament];
      const rules = [time("05:00", "10:00"), match()];
      const { day } = evaluate({ rules }, "2026-12-30T12:00", sports(events));
      expect(keys(day)).toEqual(["1", "0"]);
      expect(day[0]!.span?.event).toBe(tournament);
    });

    it("has each calendar rule once, with its first event that starts today", () => {
      const events = [
        timed("2026-12-30T18:00", "2026-12-30T19:00"),
        timed("2026-12-30T09:00", "2026-12-30T10:00"),
        timed("2026-12-29T22:00", "2026-12-29T23:50"),
      ];
      const { day } = evaluate({ rules: [match()] }, "2026-12-30T18:00", sports(events));
      expect(keys(day)).toEqual(["0"]);
      expect(day[0]!.span?.event).toBe(events[1]);
    });
  });

  describe("the reason", () => {
    const reason = (moment: MomentConfig, now: string, events: CalendarEvent[] = []) => {
      const { current } = evaluate(moment, now, sports(events));
      return reasonOf(hass, current, true);
    };

    it("says until when the current time or date applies", () => {
      expect(reason({ rules: [time("05:00", "10:00")] }, "2026-12-30T06:00")).toBe("until 10:00");
    });

    it("says from when another one of today applies", () => {
      const rules = [time("05:00", "10:00")];
      const { day } = evaluate({ rules }, "2026-12-30T12:00");
      expect(reasonOf(hass, day[0]!, false)).toBe("from 05:00");
    });

    it("says when the event is in the calendar, not when its lead begins", () => {
      const event = timed("2026-12-30T14:00", "2026-12-30T16:00");
      expect(reason({ rules: [match()] }, "2026-12-30T13:45", [event])).toBe(
        "14:00 in the calendar",
      );
    });

    it("says that it takes all day", () => {
      expect(reason({ rules: [date("12-30", "12-30")] }, "2026-12-30T12:00")).toBe("All day");
      expect(
        reason({ rules: [match()] }, "2026-12-30T12:00", [allDay("2026-12-30", "2026-12-31")]),
      ).toBe("All day");
    });

    it("is empty for otherwise", () => {
      expect(reason({}, "2026-12-30T12:00")).toBe("");
    });

    it("speaks the language of the user", () => {
      const german = { ...hass, locale: { language: "de", time_format: "24" } };
      const { current } = evaluate({ rules: [time("05:00", "10:00")] }, "2026-12-30T06:00");
      expect(reasonOf(german, current, true)).toBe("bis 10:00");
      expect(reasonOf(german, current, false)).toBe("ab 05:00");
    });
  });
});

describe("ruleCalendars", () => {
  it("names each calendar of a rule once", () => {
    const rules = [
      match(),
      time("05:00", "10:00"),
      rule({ type: "calendar", calendar: OTHER }),
      match({ search: "cup" }),
    ];
    expect(ruleCalendars({ rules })).toEqual([SPORTS, OTHER]);
    expect(ruleCalendars({})).toEqual([]);
  });
});
