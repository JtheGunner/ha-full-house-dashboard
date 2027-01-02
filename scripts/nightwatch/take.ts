import { lstatSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { readRecord } from "./budget.ts";
import { plainFileIn } from "./confined-run.ts";
import { COSTS } from "./costs.ts";

interface Places {
  proposal: string;
  costs: string;
}

const PROPOSAL = ["proposal.json", "proposal.patch"];
/** What the proxy counts and what is written down differ by rounding alone. */
const CENT = 0.01;
/** The job ends long before. */
const LONGEST_MS = 3 * 60 * 60_000;

function read(folder: string, name: string): Buffer | undefined {
  let place: string;
  try {
    place = realpathSync(folder);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw error;
  }
  // Another place would be behind a link.
  if (place !== folder) throw new Error(`${folder} is behind a link`);
  const content = plainFileIn(place, name);
  if (!content && lstatSync(join(place, name), { throwIfNoEntry: false }))
    throw new Error(`${name} is no file to be taken`);
  return content;
}

/**
 * Claude works as a user of its own, and whatever that user leaves could be made by somebody who got out
 * of the sandbox. So it is looked at before it counts: plain files only, and a record of the costs that
 * goes on from the one before, about this very break, with at least what the proxy has counted. Without
 * such a record nothing is taken at all, and the next run then waits for a person.
 */
export function takeFrom({
  from,
  to,
  spent,
  marks,
  now = new Date(),
}: {
  from: Places;
  to: Places;
  /** Dollars, as the proxy says once it lets nothing through any more. */
  spent: number;
  marks: string[];
  now?: Date;
}): void {
  const before = readFileSync(join(to.costs, COSTS.file), "utf8");
  const after = read(from.costs, COSTS.file)?.toString("utf8") ?? before;
  if (!after.startsWith(before)) throw new Error("The record of the costs does not go on");
  const known = new Set(readRecord(before, now).map(({ id }) => id));
  const added = readRecord(after.slice(before.length), now);
  const isOwn = added.every(
    ({ id, at, marks: own }) =>
      id === added[0]!.id &&
      !known.has(id) &&
      now.getTime() - Date.parse(at) < LONGEST_MS &&
      own.length === marks.length &&
      own.every((mark, index) => mark === marks[index]),
  );
  if (!isOwn) throw new Error("The record of the costs is not about this run alone");
  if ((added.at(-1)?.dollars ?? 0) + CENT < spent)
    throw new Error("The record of the costs names less than the proxy has counted");

  const files = PROPOSAL.flatMap((name) => {
    const content = read(from.proposal, name);
    return content ? [{ name, content }] : [];
  });
  if (files.length) mkdirSync(to.proposal, { recursive: true });
  for (const { name, content } of files) writeFileSync(join(to.proposal, name), content);
  writeFileSync(join(to.costs, COSTS.file), after);
}
