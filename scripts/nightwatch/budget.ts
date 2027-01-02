import { randomUUID } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";

export interface Budget {
  /** Every run of Claude, one line each. Kept from run to run. */
  file: string;
  /** What all runs of a calendar month (UTC) may cost together, 30 dollars when left out. */
  dollarsPerMonth?: number;
}

interface Entry {
  id: string;
  at: string;
  dollars: number;
  what: string;
}

const DOLLARS_PER_MONTH = 30;

const monthOf = (at: string): string => at.slice(0, 7);

const TIME = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/;
const AHEAD_MS = 60 * 60_000;

/** Reads a record and throws when a line is not understood: it might have cost something. */
export function readRecord(text: string, now = new Date()): Entry[] {
  const lines = text.split("\n").filter(Boolean);
  return lines.map((line, index) => {
    const { id, at, dollars, what } = JSON.parse(line) as Partial<Entry>;
    const isKnown =
      [id, at, what].every((one) => typeof one === "string" && one) &&
      TIME.test(at!) &&
      // One of a month to come would be missing in this one.
      Date.parse(at!) <= now.getTime() + AHEAD_MS &&
      Number.isFinite(dollars) &&
      dollars! >= 0;
    if (!isKnown) throw new Error(`Line ${index + 1} is no record of a run`);
    return { id: id!, at: at!, dollars: dollars!, what: what! };
  });
}

/** What the runs of a month have cost. One that never ended counts with all that it was allowed. */
export function spentIn({ file }: Budget, month: string, now?: Date): number {
  if (!existsSync(file)) return 0;
  const runs = new Map<string, number>();
  for (const { id, at, dollars } of readRecord(readFileSync(file, "utf8"), now))
    if (monthOf(at) === month) runs.set(id, dollars);
  return [...runs.values()].reduce((sum, dollars) => sum + dollars, 0);
}

/**
 * Runs Claude when the month has enough left for the most it may cost, and throws otherwise. The most
 * is written down before, and what it did cost afterwards, so that nothing is lost when it breaks off.
 */
export async function withinBudget<T extends { dollars: number }>(
  budget: Budget | undefined,
  { most, what, now = new Date() }: { most: number; what: string; now?: Date },
  work: () => Promise<T>,
): Promise<T> {
  if (!budget) return work();
  const { dollarsPerMonth = DOLLARS_PER_MONTH } = budget;
  const at = now.toISOString();
  const spent = spentIn(budget, monthOf(at), now);
  if (spent + most > dollarsPerMonth)
    throw new BudgetReached(
      `The repairs of ${monthOf(at)} have cost ${spent.toFixed(2)} dollars. Another one of up to ${most.toFixed(2)} could exceed the limit of ${dollarsPerMonth.toFixed(2)}.`,
    );
  const id = randomUUID();
  const write = (dollars: number): void => {
    mkdirSync(dirname(budget.file), { recursive: true });
    appendFileSync(budget.file, `${JSON.stringify({ id, at, dollars, what } satisfies Entry)}\n`);
  };
  write(most);
  const result = await work();
  write(result.dollars);
  return result;
}

export class BudgetReached extends Error {}
