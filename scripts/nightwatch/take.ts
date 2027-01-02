import { randomUUID } from "node:crypto";
import { appendFileSync, lstatSync, mkdirSync, realpathSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { lineOf, readRecord } from "./budget.ts";
import { plainFileIn } from "./confined-run.ts";
import { COSTS } from "./costs.ts";

const PROPOSAL = ["proposal.json", "proposal.patch"];
/** The limit that the proxy is started with, see `night-watch.yaml`. */
const MOST_DOLLARS = 5;
/** Sums of dollars differ by rounding alone. */
const CENT = 0.01;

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
 * of the sandbox. So nothing that it says about the costs is used: the record gets one line for this run,
 * with what the proxy has counted. Of the proposal only plain files are taken; `assemble.ts` looks at
 * what they say.
 */
export function takeFrom({
  from,
  to,
  spent,
  what,
  marks,
  now = new Date(),
}: {
  /** Folder in which Claude's user left the proposal. */
  from: string;
  to: { proposal: string; costs: string };
  /** Dollars, as the proxy says once it lets nothing through any more. */
  spent: number;
  what: string;
  marks: string[];
  now?: Date;
}): void {
  if (!(spent >= 0 && spent <= MOST_DOLLARS + CENT))
    throw new Error(`The proxy says ${spent} dollars, which cannot be`);
  // Without any costs Claude was never asked, as when the limit of the month was reached: that is no
  // attempt.
  if (spent > 0) {
    const dollars = Math.min(spent, MOST_DOLLARS);
    const line = lineOf({ id: randomUUID(), at: now.toISOString(), dollars, what, marks });
    readRecord(line, now);
    appendFileSync(join(to.costs, COSTS.file), line);
  }
  const files = PROPOSAL.flatMap((name) => {
    const content = read(from, name);
    return content ? [{ name, content }] : [];
  });
  if (files.length) mkdirSync(to.proposal, { recursive: true });
  for (const { name, content } of files) writeFileSync(join(to.proposal, name), content);
}
