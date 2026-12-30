import { describe, expect, it } from "vitest";
import { validateConfig, type MomentWhen } from "../config";
import { changeWhen } from "./edit";
import { fieldsOf, whenOf } from "./when-fields";

const TODAY = "2026-12-30";

/** What is stored after the form reported these changed fields. */
function after(when: object, changed: Record<string, unknown>): MomentWhen {
  const rules = [{ name: "A", when: when as MomentWhen }];
  const moment = changeWhen({ rules }, 0, whenOf(when as MomentWhen, changed, TODAY));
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
