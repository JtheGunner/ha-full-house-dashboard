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

function readEntries(file: string): Entry[] {
  if (!existsSync(file)) return [];
  const lines = readFileSync(file, "utf8").split("\n").filter(Boolean);
  return lines.map((line, index) => {
    const entry = JSON.parse(line) as Partial<Entry>;
    const isKnown = entry.id && entry.at && typeof entry.dollars === "number" && entry.dollars >= 0;
    // What is not understood might have cost something.
    if (!isKnown) throw new Error(`Line ${index + 1} of ${file} is no record of a run`);
    return entry as Entry;
  });
}

/** What the runs of a month have cost. One that never ended counts with all that it was allowed. */
export function spentIn({ file }: Budget, month: string): number {
  const runs = new Map<string, number>();
  for (const { id, at, dollars } of readEntries(file))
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
  const spent = spentIn(budget, monthOf(at));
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
