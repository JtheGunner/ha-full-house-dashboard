import { describe, expect, it } from "vitest";
import { validateConfig, type MomentWhen } from "../config";
import { changeWhen } from "./edit";
import { fieldsOf, memoryAfter, whenOf, type FormMemory } from "./when-fields";

const TODAY = "2026-12-30";

/** What is stored after the form reported these changed fields. */
function after(when: object, changed: Record<string, unknown>, memory?: FormMemory): MomentWhen {
  const rules = [{ name: "A", when: when as MomentWhen }];
  const moment = changeWhen({ rules }, 0, whenOf(when as MomentWhen, changed, TODAY, memory));
  return moment.rules![0]!.when;
}
const isValid = (when: MomentWhen): boolean => {
  try {
    validateConfig({ type: "x", moment: { rules: [{ name: "A", when }] } });
    return true;
  } catch {
    return false;
  }
};
const date = (from: string, to: string, extra: object = {}): MomentWhen => ({
  type: "date",
  from,
  to,
  ...extra,
});

describe("the fields of a time", () => {
  const time = { type: "time", start: "18:00", end: "22:00" } as const;

  it("drop the seconds", () => {
    expect(after(time, { start: "17:30:00" })).toEqual({ ...time, start: "17:30" });
    expect(fieldsOf(time, TODAY)).toEqual({ start: "18:00", end: "22:00", weekdays: [] });
  });

  it("are not valid while one is empty", () => {
    expect(isValid(after(time, { end: undefined }))).toBe(false);
  });
});

describe("the fields of a date", () => {
  it("show days of every year in this one, and over New Year in the next", () => {
    expect(fieldsOf(date("12-01", "12-26"), TODAY)).toMatchObject({
      yearly: true,
      from: "2026-12-01",
      to: "2026-12-26",
    });
    expect(fieldsOf(date("12-20", "01-06"), TODAY)).toMatchObject({
      from: "2026-12-20",
      to: "2027-01-06",
    });
  });

  it("show 29 February in a year that has it", () => {
    expect(fieldsOf(date("02-29", "03-01"), TODAY)).toMatchObject({
      from: "2028-02-29",
      to: "2028-03-01",
    });
  });

  it("store a day without its year while it comes every year", () => {
    expect(after(date("12-01", "12-26"), { from: "2026-12-06" })).toEqual(date("12-06", "12-26"));
    expect(after(date("12-01", "12-26"), { to: "2028-02-29" })).toEqual(date("12-01", "02-29"));
  });

  it("change both days together with every year", () => {
    expect(after(date("12-01", "12-26"), { yearly: false })).toEqual(
      date("2026-12-01", "2026-12-26"),
    );
    expect(after(date("12-20", "01-06"), { yearly: false })).toEqual(
      date("2026-12-20", "2027-01-06"),
    );
    expect(after(date("2026-12-20", "2027-01-06"), { yearly: true })).toEqual(
      date("12-20", "01-06"),
    );
  });

  it("never make a day that does not exist out of 29 February", () => {
    const once = after(date("02-29", "02-29"), { yearly: false });
    expect(once).toEqual(date("2026-02-28", "2026-02-28"));
    expect(isValid(once)).toBe(true);
    expect(after(date("2028-02-29", "2028-02-29"), { yearly: true })).toEqual(
      date("02-29", "02-29"),
    );
  });

  it("take the other day along when it would end before it starts", () => {
    const once = date("2026-12-01", "2026-12-26");
    expect(after(once, { from: "2026-12-28" })).toEqual(date("2026-12-28", "2026-12-28"));
    expect(after(once, { to: "2026-11-20" })).toEqual(date("2026-11-20", "2026-11-20"));
  });

  it.each([
    ["later", "2026-12-31", date("12-31", "12-31")],
    ["earlier", "2026-01-05", date("01-05", "01-05")],
  ])("move both days while they are the same: a %s first day", (_, from, expected) => {
    expect(after(date("12-30", "12-30"), { from })).toEqual(expected);
  });

  it("take the first day along rather than cover most of the year", () => {
    const today = date("12-30", "12-30");
    expect(after(today, { to: "2026-12-26" })).toEqual(date("12-26", "12-26"));
    // A few days, also over New Year, are what was meant.
    expect(after(today, { to: "2026-12-31" })).toEqual(date("12-30", "12-31"));
    expect(after(today, { to: "2027-01-06" })).toEqual(date("12-30", "01-06"));
    expect(after(date("2026-12-30", "2026-12-30"), { from: "2026-12-24" })).toEqual(
      date("2026-12-24", "2026-12-24"),
    );
  });

  it.each([
    ["01-05", "2026-12-31", "12-31"],
    ["01-05", "2026-12-20", "12-20"],
    ["01-01", "2026-12-31", "12-31"],
    ["12-31", "2026-12-30", "12-30"],
    ["03-01", "2028-02-29", "02-29"],
    ["02-29", "2028-02-28", "02-28"],
    // The longest way back that moves both: 59 days, with 29 February among them.
    ["03-10", "2026-01-11", "01-11"],
  ])("take the first day along from %s to %s, also over New Year", (day, to, expected) => {
    expect(after(date(day, day), { to })).toEqual(date(expected, expected));
  });

  it.each([
    ["12-30", "2027-01-06", "01-06"],
    ["12-31", "2027-01-01", "01-01"],
    ["01-05", "2026-01-06", "01-06"],
    ["02-28", "2028-02-29", "02-29"],
    ["02-29", "2028-03-01", "03-01"],
    ["03-10", "2026-01-10", "01-10"],
  ])("make a range from %s to %s", (day, to, expected) => {
    expect(after(date(day, day), { to })).toEqual(date(day, expected));
  });

  it("need no New Year where they have years", () => {
    const once = date("2026-01-05", "2026-01-05");
    expect(after(once, { to: "2026-12-31" })).toEqual(date("2026-01-05", "2026-12-31"));
    expect(after(once, { to: "2025-12-31" })).toEqual(date("2025-12-31", "2025-12-31"));
  });

  it("can be chosen in either order", () => {
    /** Chooses one day after the other in the same open row. */
    const choose = (start: string, ...steps: Record<string, unknown>[]): MomentWhen => {
      let when = date(start, start);
      let memory: FormMemory = {};
      for (const changed of steps) {
        const next = after(when, changed, memory);
        memory = memoryAfter(when, changed, memory);
        when = next;
      }
      return when;
    };
    const [first, last] = [{ from: "2026-12-01" }, { to: "2026-12-26" }];
    for (const steps of [
      [first, last],
      [last, first],
    ]) {
      expect(choose("12-30", ...steps)).toEqual(date("12-01", "12-26"));
      expect(choose("2026-12-30", ...steps)).toEqual(date("2026-12-01", "2026-12-26"));
    }
    // Chosen, but before the first day: nothing that happens once can end before it starts.
    expect(choose("2026-12-30", last, { from: "2026-12-28" })).toEqual(
      date("2026-12-28", "2026-12-28"),
    );
    // Emptied, it is not chosen any more.
    expect(choose("12-30", last, { to: undefined }, { from: undefined }, first)).toEqual(
      date("12-01", "12-01"),
    );
  });

  it("let every range be chosen, the first day before the last", () => {
    for (const [from, to] of [
      ["2026-12-01", "2026-12-26"],
      ["2026-03-01", "2026-10-31"],
      ["2026-10-01", "2027-05-31"],
    ]) {
      const first = after(date("12-30", "12-30"), { from });
      expect(after(first, { to })).toEqual(date(from!.slice(5), to!.slice(5)));
    }
  });

  it("stay days of one year when both are emptied", () => {
    let when = date("2026-12-01", "2026-12-26");
    let memory: FormMemory = {};
    const change = (changed: Record<string, unknown>): void => {
      const next = after(when, changed, memory);
      memory = memoryAfter(when, changed, memory);
      when = next;
    };
    change({ from: undefined });
    change({ to: undefined });
    expect(fieldsOf(when, TODAY, memory)).toMatchObject({ yearly: false });
    change({ from: "2027-02-01" });
    expect(when).toEqual(date("2027-02-01", "2027-02-01"));
    change({ from: undefined });
    change({ to: undefined });
    change({ yearly: true });
    expect(fieldsOf(when, TODAY, memory)).toMatchObject({ yearly: true });
    change({ to: "2027-02-03" });
    expect(when).toEqual(date("02-03", "02-03"));
  });

  it("set and clear both times together", () => {
    const evening = after(date("12-01", "12-26"), { start: "17:00:00" });
    expect(evening).toEqual(date("12-01", "12-26", { start: "17:00", end: "00:00" }));
    expect(isValid(evening)).toBe(true);
    expect(after(evening, { end: "22:00:00" })).toMatchObject({ start: "17:00", end: "22:00" });
    expect(after(evening, { end: undefined })).toEqual(date("12-01", "12-26"));
    expect(after(date("12-01", "12-26"), { end: "09:00" })).toMatchObject({ start: "00:00" });
  });

  it("can be emptied and filled in again", () => {
    const empty = after(date("12-01", "12-26"), { from: undefined });
    expect(isValid(empty)).toBe(false);
    expect(fieldsOf(empty, TODAY)).toMatchObject({ yearly: true, to: "2026-12-26" });
    expect(after(empty, { from: "2026-12-03" })).toEqual(date("12-03", "12-26"));
    expect(() => after(empty, { yearly: false })).not.toThrow();
  });
});

describe("the fields of a calendar", () => {
  const match = { type: "calendar", calendar: "calendar.sports" } as const;

  it("show the usual minutes", () => {
    expect(fieldsOf(match, TODAY)).toMatchObject({ before: 30, after: 30 });
  });

  it("store what was typed", () => {
    expect(after(match, { search: "Formula ", before: 0 })).toEqual({
      ...match,
      search: "Formula ",
      before: 0,
    });
    expect(after({ ...match, search: "x" }, { search: "  " })).toEqual(match);
    expect(isValid(after(match, { calendar: "" }))).toBe(false);
  });
});
