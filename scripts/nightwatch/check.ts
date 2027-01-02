import { mkdirSync, realpathSync } from "node:fs";
import { assemble } from "./assemble.ts";
import { checkPart } from "./check-part.ts";
import { run as runCommand, type Run } from "./command.ts";
import { conclude, isInDoubt, partsOf } from "./conclude.ts";
import type { runUnitTests } from "./original-tests.ts";
import type { listBrowserTests, runBrowserTests } from "./playwright-tests.ts";
import type { Confine } from "./sandbox.ts";
import type { Checked, Finding, PartResult, Project, Proposal } from "./stages.ts";
import type { Build, Comparison, Subject, Verdict } from "./types.ts";
import { worktreesOf, type Git } from "./worktrees.ts";

export interface CheckOptions extends Project {
  /** Folder outside the repository for the worktrees, pictures and logs. */
  folder: string;
  install: (id: string) => Promise<Build>;
  /**
   * With `repaired`, the subject is shown in the first build and the repaired one in the second. That
   * runs what Claude wrote, so it has to happen in the sandbox, see `confinedCompare`.
   */
  compare: (
    subject: Subject,
    before: Build,
    after: Build,
    folder: string,
    repaired?: Subject,
  ) => Promise<Comparison>;
  judge: (comparison: Comparison) => Verdict | Promise<Verdict>;
  /** Ids of the builds it is checked with besides the new one. Read from the base if left out. */
  checkWith?: string[];
  /** Whether it has unit tests that Vitest runs. */
  hasUnitTests?: boolean;
  /** Into how many parts the browser tests with one version are divided. */
  shares?: number;
  unitTests?: typeof runUnitTests;
  runner?: { list: typeof listBrowserTests; run: typeof runBrowserTests };
  confine?: Confine;
  run?: Run;
}

/** Commits of this stage are only for checking: the one that is handed over is made by the next. */
const NOBODY = ["-c", "user.name=Night watch", "-c", "user.email=night-watch@localhost"];

/** Commits what was added in a worktree, and gives back the commit. */
export async function commitIn(git: Git): Promise<string> {
  await git(...NOBODY, "commit", "--quiet", "--allow-empty", "--message", "Checked");
  return (await git("rev-parse", "HEAD")).trim();
}

/** Lends worktrees for one step and removes them afterwards. */
export async function withWorktrees<T>(
  { repository, folder, run = runCommand }: Pick<CheckOptions, "repository" | "folder" | "run">,
  use: (worktrees: ReturnType<typeof worktreesOf>) => Promise<T>,
): Promise<T> {
  mkdirSync(folder, { recursive: true });
  const worktrees = worktreesOf(repository, realpathSync(folder), run);
  try {
    return await use(worktrees);
  } finally {
    await worktrees.removeAll();
  }
}

const isSettled = (found: PartResult): boolean =>
  ((found.result ?? "fine") === "fine" || isInDoubt(found)) &&
  found.objections.every(({ isForPerson }) => isForPerson);

/**
 * The second stage in one go, on one computer: checks a proposal without trusting anything that Claude
 * said or left behind. It needs no secrets, and everything of the proposal runs in the sandbox.
 */
export async function check(
  finding: Finding,
  proposal: Pick<Proposal, "patch" | "description">,
  options: CheckOptions,
): Promise<Checked> {
  const { shares = 1, browserTests } = options;
  const assembled = await assemble(finding, proposal, options);
  const results: PartResult[] = [];
  if (assembled.objections.every(({ isForPerson }) => isForPerson))
    for (const part of partsOf(assembled.versions.length, shares, browserTests !== false)) {
      const result = await checkPart(finding, assembled, part, options);
      results.push(result);
      // The next try is worth more than the full list.
      if (!isSettled(result)) break;
    }
  const hasEnded = results.every(isSettled);
  return conclude(assembled, results, {
    shares,
    hasBrowserTests: browserTests !== false,
    isCutShort: !hasEnded || results.length === 0,
  });
}
