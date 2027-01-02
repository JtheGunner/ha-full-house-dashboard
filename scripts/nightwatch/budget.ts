import { createHash, randomUUID } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";
import type { Finding } from "./stages.ts";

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
  /** What the break is recognized by in another night, see `withinBudget`. */
  marks: string[];
}

/** For each attempt, without the checks. The proxy is started with the same number of dollars. */
export const ATTEMPT_LIMITS = { seconds: 40 * 60, dollars: 5 };
const DOLLARS_PER_MONTH = 30;
/** What all attempts to repair one break may cost together, and how many there are. */
const DOLLARS_PER_BREAK = 15;
const ATTEMPTS_PER_BREAK = 3;
/** What breaks again after that is another break. */
export const SAME_BREAK_MS = 60 * 24 * 60 * 60_000;

const monthOf = (at: string): string => at.slice(0, 7);

const TIME = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/;
/** As `marksOf` makes them. */
const MARK = /^[0-9a-f]{16}$/;
const AHEAD_MS = 60 * 60_000;

/** Reads a record and throws when a line is not understood: it might have cost something. */
export function readRecord(text: string, now = new Date()): Entry[] {
  const lines = text.split("\n").filter(Boolean);
  return lines.map((line, index) => {
    const { id, at, dollars, what, marks } = JSON.parse(line) as Partial<Entry>;
    const isKnown =
      [id, at, what].every((one) => typeof one === "string" && one) &&
      TIME.test(at!) &&
      // One of a month to come would be missing in this one.
      Date.parse(at!) <= now.getTime() + AHEAD_MS &&
      Number.isFinite(dollars) &&
      dollars! >= 0 &&
      Array.isArray(marks) &&
      marks.length > 0 &&
      marks.every((mark) => typeof mark === "string" && MARK.test(mark));
    if (!isKnown) throw new Error(`Line ${index + 1} is no record of a run`);
    return { id: id!, at: at!, dollars: dollars!, what: what!, marks: marks! };
  });
}

/** One line of a record. */
export const lineOf = (entry: Entry): string => `${JSON.stringify(entry)}\n`;

/** Every run with its last line. One that never ended counts with all that it was allowed. */
function runsIn({ file }: Budget, now?: Date): Entry[] {
  if (!existsSync(file)) return [];
  const all = readRecord(readFileSync(file, "utf8"), now);
  return [...new Map(all.map((entry) => [entry.id, entry])).values()];
}
const sumOf = (entries: Entry[]): number => entries.reduce((sum, { dollars }) => sum + dollars, 0);

/** What the runs of a month have cost. */
export const spentIn = (budget: Budget, month: string, now?: Date): number =>
  sumOf(runsIn(budget, now).filter(({ at }) => monthOf(at) === month));

interface Planned {
  /** The most it may cost, in dollars. */
  most: number;
  marks: string[];
  now?: Date;
}

/**
 * Throws when the month or the break has not enough left for the most that a run may cost. Two runs are about the same break when they share a mark: from night to night it can look a
 * little different, and rather too much is counted than too little.
 */
export function requireEnough(budget: Budget, { most, marks, now = new Date() }: Planned): void {
  const { dollarsPerMonth = DOLLARS_PER_MONTH } = budget;
  const month = monthOf(now.toISOString());
  const spent = spentIn(budget, month, now);
  if (spent + most > dollarsPerMonth)
    throw new BudgetReached(
      `The repairs of ${month} have cost ${spent.toFixed(2)} dollars. Another one of up to ${most.toFixed(2)} could exceed the limit of ${dollarsPerMonth.toFixed(2)}.`,
    );
  if (!marks.length) throw new BudgetReached("It is not known which break this is");
  const earlier = runsIn(budget, now).filter(
    (one) =>
      now.getTime() - Date.parse(one.at) < SAME_BREAK_MS &&
      one.marks.some((mark) => marks.includes(mark)),
  );
  if (earlier.length >= ATTEMPTS_PER_BREAK)
    throw new BudgetReached(`There were ${earlier.length} attempts to repair this break`);
  if (sumOf(earlier) + most > DOLLARS_PER_BREAK)
    throw new BudgetReached(
      `To repair this break has cost ${sumOf(earlier).toFixed(2)} dollars. Another attempt of up to ${most.toFixed(2)} could exceed the limit of ${DOLLARS_PER_BREAK.toFixed(2)}.`,
    );
}

/**
 * Runs Claude when enough is left, and throws otherwise. The most is written down before, and what it did
 * cost afterwards, so that nothing is lost when it breaks off.
 */
export async function withinBudget<T extends { dollars: number }>(
  budget: Budget | undefined,
  { most, what, marks, now = new Date() }: Planned & { what: string },
  work: () => Promise<T>,
): Promise<T> {
  if (!budget) return work();
  requireEnough(budget, { most, marks, now });
  const at = now.toISOString();
  const id = randomUUID();
  const write = (dollars: number): void => {
    mkdirSync(dirname(budget.file), { recursive: true });
    appendFileSync(budget.file, lineOf({ id, at, dollars, what, marks }));
  };
  write(most);
  const result = await work();
  write(result.dollars);
  return result;
}

export class BudgetReached extends Error {}

/** So many things that a break affects are named, and no more. */
export const MOST_MARKS = 50;

const markFor = (text: string): string =>
  createHash("sha256").update(text).digest("hex").slice(0, 16);

export const markOf = ({ kind, where }: Finding["verdict"]["reasons"][number]): string =>
  markFor(`${kind} ${where}`);

/** What a break is recognized by in the record of the costs: when it began, and each thing it breaks. */
export const marksOf = ({ verdict, cause }: Finding): string[] => [
  markFor(`since ${cause.firstBad.id}`),
  ...verdict.reasons.slice(0, MOST_MARKS).map(markOf),
];

/** What a run was about, for a person who reads the record. */
export const whatOf = ({ verdict }: Finding): string =>
  `${verdict.comparison.subject} with ${verdict.comparison.after.id}`;
