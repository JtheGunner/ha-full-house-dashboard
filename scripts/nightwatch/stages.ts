import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Answer } from "./claude.ts";
import type { AllowedFiles } from "./guard.ts";
import type { Cause, Repair, Subject, Verdict } from "./types.ts";

/**
 * A repair goes through three stages, each of which can be a job of its own with its own rights. They
 * hand each other files alone:
 *
 * 1. `propose` has the sign-in of Claude and reads the repository. It leaves a patch.
 * 2. `check` has no secrets. It is made of steps that can be jobs of their own again: `assemble.ts`
 *    makes the patch that is checked, with the built file in it, and runs no code of anybody;
 *    `check-part.ts` runs the repair and Home Assistant and can leave nothing but results; `conclude.ts`
 *    puts these together.
 * 3. `publish` may write to the repository. It runs nothing of the patch and takes exactly the one that
 *    was checked.
 */
export interface Finding {
  verdict: Verdict;
  cause: Cause;
}

/** What a repair is about, for every stage. */
export interface Project {
  subject: Subject;
  /** Clone with the base. Its files stay as they are. */
  repository: string;
  /** Any branch, tag or commit to start from. The default branch as GitHub has it when left out. */
  base?: string;
  allowed?: AllowedFiles;
  /** What writes the bundle. */
  build?: string[];
  /** What has to pass besides the original tests, as in `npm run lint`. */
  checks?: string[][];
  /** Arguments of Playwright that choose the browser tests; `false` when the subject has none. */
  browserTests?: string[] | false;
}

export const BASE = "origin/main";
export const OWN_BUILD = ["npm", "run", "build"];
/** A busy computer is no fault of a repair: tests that set no time limit of their own get a minute. */
export const PATIENT = ["--testTimeout=60000", "--hookTimeout=60000"];
export const OWN_CHECKS = [
  ["npm", "run", "format:check"],
  ["npm", "run", "lint"],
  ["npm", "run", "typecheck"],
  ["npm", "test", "--", ...PATIENT],
];

/** What the first stage leaves. */
export interface Proposal extends Answer {
  /** Commit the patch is made for. */
  base: string;
  patch: string;
}

/** Why a repair is not taken. `isForPerson`: it may be right, but only a person can say so. */
export interface Objection {
  text: string;
  isForPerson?: boolean;
}

/** What is checked from then on. No code of Home Assistant or of the repair ran where it was made. */
export interface Assembled {
  /** The branch, tag or commit as it was named, and the commit it was. */
  ref: string;
  base: string;
  /** The patch that was checked, and by what the next stage recognizes it. */
  patch: string;
  sha256: string;
  /** Git's name for all files together after the patch. */
  tree: string;
  title: string;
  objections: Objection[];
  flags: string[];
  /** Every file that the patch changes. */
  files: string[];
  /** Ids of the builds it has to work with, the new one first. */
  versions: string[];
  /** New or changed browser tests of the repair, which have to pass as well. */
  ownTests: string[];
  /** Nothing of the checks is left out or replaced. */
  isComplete: boolean;
}

/** What one part of the checks found. */
export interface PartResult {
  /** See `partsOf`. */
  part: string;
  /** Hash of the patch that was checked. */
  sha256: string;
  objections: Objection[];
  /** What came out with one version; none for a part that has nothing to do with a version. */
  result?: Verdict["result"];
  /** How many browser tests had to pass, without the following. */
  tests?: number;
  /** Browser tests that fail before the repair as well. */
  failsWithBoth?: string[];
  /** The new and changed browser tests of the repair were run as they are now, and passed. */
  ownTestsPassed?: true;
  /** Those of them that were skipped while they ran, so nothing is known about what they test. */
  ownTestsSkipped?: string[];
  /** What may be broken with the repair and was not in doubt before. Nothing else is then. */
  doubts?: string[];
}

/** What the second stage leaves for one base. */
export interface Checked extends Assembled {
  checkedWith: Repair["checkedWith"];
  details: NonNullable<Repair["details"]>;
}

export const hashOf = (patch: string): string => createHash("sha256").update(patch).digest("hex");

export const lastLines = (text: string): string => text.trim().split("\n").slice(-40).join("\n");

/** Writes what a stage leaves. The patch has a file of its own, so that it can be read. */
export function save<T extends { patch: string }>(folder: string, name: string, result: T): void {
  mkdirSync(folder, { recursive: true });
  const { patch, ...rest } = result;
  writeFileSync(join(folder, `${name}.patch`), patch);
  writeFileSync(join(folder, `${name}.json`), `${JSON.stringify(rest, null, 2)}\n`);
}

/** Reads what the stage before left. */
export function load<T extends { patch: string }>(folder: string, name: string): T {
  const rest = JSON.parse(readFileSync(join(folder, `${name}.json`), "utf8")) as Omit<T, "patch">;
  return { ...rest, patch: readFileSync(join(folder, `${name}.patch`), "utf8") } as T;
}
