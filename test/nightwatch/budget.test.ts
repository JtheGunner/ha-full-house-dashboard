import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { spentIn, withinBudget, type Budget } from "../../scripts/nightwatch/budget";

const now = new Date("2027-01-31T23:00:00Z");

describe("the limit of a month", () => {
  let folder: string;
  let budget: Budget;
  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), "night-watch-"));
    budget = { file: join(folder, "runs.jsonl"), dollarsPerMonth: 10 };
  });
  afterEach(() => rmSync(folder, { recursive: true, force: true }));

  const spend = (dollars: number, most = 5, at = now): Promise<{ dollars: number }> =>
    withinBudget(budget, { most, what: "a repair", now: at }, async () => ({ dollars }));

  it("adds up what the runs cost, not what they were allowed", async () => {
    await spend(1);
    await spend(2);
    expect(spentIn(budget, "2027-01", now)).toBe(3);
  });

  it("stops before a run that could exceed it", async () => {
    await spend(5);
    await spend(1);
    const work = vi.fn(async () => ({ dollars: 0 }));
    await expect(withinBudget(budget, { most: 5, what: "x", now }, work)).rejects.toThrow("6.00");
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
    await expect(withinBudget(budget, { most: 4, what: "x", now }, work)).rejects.toThrow("gone");
    expect(spentIn(budget, "2027-01", now)).toBe(4);
  });

  it("stops when the record cannot be read", async () => {
    writeFileSync(budget.file, '{"id":"a"}\n');
    await expect(spend(1)).rejects.toThrow("no record");
  });
});
