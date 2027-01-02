import { createHash } from "node:crypto";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { spentIn, withinBudget, type Budget, readRecord } from "../../scripts/nightwatch/budget";

const now = new Date("2027-01-31T23:00:00Z");

/** As `marksOf` makes them. */
const mark = (text: string): string => createHash("sha256").update(text).digest("hex").slice(0, 16);

describe("the limit of a month", () => {
  let folder: string;
  let budget: Budget;
  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), "night-watch-"));
    budget = { file: join(folder, "runs.jsonl"), dollarsPerMonth: 10 };
  });
  afterEach(() => rmSync(folder, { recursive: true, force: true }));

  const spend = (dollars: number, most = 5, at = now): Promise<{ dollars: number }> =>
    withinBudget(
      budget,
      { most, what: "a repair", marks: [mark(`${most} ${at.getTime()} ${dollars}`)], now: at },
      async () => ({ dollars }),
    );

  it("adds up what the runs cost, not what they were allowed", async () => {
    await spend(1);
    await spend(2);
    expect(spentIn(budget, "2027-01", now)).toBe(3);
  });

  it("stops before a run that could exceed it", async () => {
    await spend(5);
    await spend(1);
    const work = vi.fn(async () => ({ dollars: 0 }));
    await expect(
      withinBudget(budget, { most: 5, what: "x", marks: [mark("x")], now }, work),
    ).rejects.toThrow("6.00");
    expect(work).not.toHaveBeenCalled();
    await spend(4, 4);
  });

  it("begins anew with the month", async () => {
    await spend(5);
    await spend(5);
    await spend(1, 5, new Date("2027-02-01T00:00:00Z"));
    expect(spentIn(budget, "2027-02", new Date("2027-02-01T00:00:00Z"))).toBe(1);
  });

  it("counts a run that broke off with all that it was allowed", async () => {
    const work = async (): Promise<never> => Promise.reject(new Error("gone"));
    await expect(
      withinBudget(budget, { most: 4, what: "x", marks: [mark("x")], now }, work),
    ).rejects.toThrow("gone");
    expect(spentIn(budget, "2027-01", now)).toBe(4);
  });

  it("stops when the record cannot be read", async () => {
    writeFileSync(budget.file, '{"id":"a"}\n');
    await expect(spend(1)).rejects.toThrow("no record");
  });
});

describe("the limit of a break", () => {
  let budget: Budget;
  let folder: string;
  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), "night-watch-"));
    budget = { file: join(folder, "runs.jsonl"), dollarsPerMonth: 1000 };
  });
  afterEach(() => rmSync(folder, { recursive: true, force: true }));
  const repair = (marks: string[], dollars: number, day = "2027-01-05"): Promise<unknown> =>
    withinBudget(
      budget,
      { most: 5, what: "a repair", marks: marks.map(mark), now: new Date(`${day}T04:00:00Z`) },
      async () => ({ dollars }),
    );

  it("holds from night to night, when one thing about it is the same", async () => {
    await repair(["first", "picker"], 5);
    await repair(["first", "title"], 5.5, "2027-01-06");
    await repair(["other", "title"], 1, "2027-02-01");
    await expect(repair(["first"], 1, "2027-02-02")).rejects.toThrow("this break");
  });

  it("is three attempts, however little they cost", async () => {
    for (let attempt = 0; attempt < 3; attempt += 1) await repair(["a"], 0.1);
    await expect(repair(["a"], 0.1)).rejects.toThrow("3 attempts");
    await repair(["b"], 0.1);
  });

  it("is never more than 15 dollars", async () => {
    await repair(["a"], 5);
    await repair(["a"], 5.5);
    await expect(repair(["a"], 0)).rejects.toThrow("15.00");
  });

  it("begins anew for what breaks again long afterwards", async () => {
    for (let attempt = 0; attempt < 3; attempt += 1) await repair(["a"], 4);
    await repair(["a"], 1, "2027-03-20");
  });

  it("is not known without marks, so nothing is spent", async () => {
    await expect(repair([], 1)).rejects.toThrow("which break");
    const line = { id: "a", at: "2027-01-01T00:00:00.000Z", dollars: 1, what: "x" };
    writeFileSync(budget.file, `${JSON.stringify(line)}\n`);
    await expect(repair(["a"], 1)).rejects.toThrow("no record");
  });

  it.each([["a", "b"].map(mark).join(), "x", mark("a").toUpperCase(), `${mark("a")}\n`, ""])(
    "has marks of one form only, which %j has not",
    (wrong) => {
      const line = { id: "a", at: "2027-01-01T00:00:00.000Z", dollars: 1, what: "x" };
      const text = (marks: string[]): string => JSON.stringify({ ...line, marks });
      expect(readRecord(text([mark("a")]), now)).toHaveLength(1);
      expect(() => readRecord(text([mark("a"), wrong]), now)).toThrow("no record");
    },
  );
});
