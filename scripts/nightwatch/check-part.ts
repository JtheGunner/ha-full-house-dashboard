import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { commitIn, withWorktrees, type CheckOptions } from "./check.ts";
import { run as runCommand } from "./command.ts";
import { parsePart } from "./conclude.ts";
import { jobsWith, unconfined, type RunJob } from "./confined-run.ts";
import { identityOf } from "./difference.ts";
import type { ChangedFile } from "./guard.ts";
import { hasFailed } from "./judge.ts";
import {
  isTakenFromBefore,
  lostTests,
  runUnitTests,
  TestsFailed,
  type UnitTestRun,
} from "./original-tests.ts";
import {
  filesOf,
  filterFor,
  judgeBrowserTests,
  keyOf,
  listBrowserTests,
  runBrowserTests,
  shareOf,
  withMissing,
  type BrowserTest,
  type BrowserTestRun,
  type RunTests,
} from "./playwright-tests.ts";
import { confine } from "./sandbox.ts";
import {
  lastLines,
  OWN_CHECKS,
  type Assembled,
  type Finding,
  type Objection,
  type PartResult,
} from "./stages.ts";
import type { Build, Difference, Subject, Verdict } from "./types.ts";
import { changesSince, type Git, type Worktree, type worktreesOf } from "./worktrees.ts";

/** Environments of builds that have been started once, see `warmUp`. */
const started = new Set<string>();
const CHECK_SECONDS = 20 * 60;
/** How often a comparison is repeated that failed for another reason than the repair. */
const COMPARISONS = 3;

/** Puts the tests as they were before over a repair. */
async function restoreTests(git: Git, base: string, changes: ChangedFile[]): Promise<void> {
  for (const change of changes) {
    if (!isTakenFromBefore(change)) continue;
    if (change.before === undefined) await git("rm", "--quiet", "--force", "--", change.path);
    else await git("checkout", "--quiet", base, "--", change.path);
  }
}

/** Compares until the result is clear, which a download or a busy computer can prevent. */
async function settle<T extends Verdict>(compareOnce: (round: number) => Promise<T>): Promise<T> {
  let last = await compareOnce(1);
  for (let round = 2; hasFailed(last) && round <= COMPARISONS; round += 1)
    last = await compareOnce(round);
  return last;
}

const describe = (build: Build, { explanation, reasons }: Verdict): string =>
  [
    `With Home Assistant ${build.id}: ${explanation}`,
    ...reasons.map((one) => `${one.where}: ${one.before} -> ${one.after}`),
  ].join("\n  ");

/** What a part has at hand: the sources before and after, and ways to run them. */
interface Bench {
  options: CheckOptions;
  assembled: Assembled;
  /** With the tests of the repair. */
  repaired: () => Promise<Worktree>;
  /** What decides: the sources of the repair with the tests as they were before. */
  deciding: () => Promise<Worktree>;
  original: () => Promise<Worktree>;
  /** Runs what Claude wrote, each time in a new copy. */
  inSandbox: RunJob;
  /** Runs what was there before. */
  trusted: RunJob;
  output: string;
}

async function benchFor(
  assembled: Assembled,
  options: CheckOptions,
  worktrees: ReturnType<typeof worktreesOf>,
): Promise<Bench> {
  const { run = runCommand, confine: confineWith = confine } = options;
  const { base, patch, tree } = assembled;
  const output = resolve(options.folder, "output");
  mkdirSync(output, { recursive: true });
  const final = await worktrees.add("final", base, false);
  const file = join(output, "assembled.patch");
  writeFileSync(file, patch);
  await final.git("apply", "--index", "--binary", file);
  if ((await final.git("write-tree")).trim() !== tree)
    throw new Error("The patch does not make the files that were assembled");
  const changes = await changesSince(final.git, base);
  const sha = await commitIn(final.git);
  const once = (make: () => Promise<Worktree>): (() => Promise<Worktree>) => {
    let made: Promise<Worktree> | undefined;
    return () => (made ??= make());
  };
  return {
    ...{ options, assembled, output },
    repaired: once(() => worktrees.add("check", sha)),
    original: once(() => worktrees.add("original", base)),
    deciding: once(async () => {
      const deciding = await worktrees.add("deciding", sha);
      await restoreTests(deciding.git, base, changes);
      return deciding;
    }),
    inSandbox: jobsWith(confineWith, run),
    trusted: jobsWith(unconfined, run),
  };
}

type Found = Omit<PartResult, "part" | "sha256">;

/** Format, lint, types and unit tests: nothing for which Home Assistant is needed. */
async function runChecks(bench: Bench): Promise<Found> {
  const { options, inSandbox, trusted } = bench;
  const { path: source } = await bench.repaired();
  for (const command of options.checks ?? OWN_CHECKS) {
    const job = { source, command: () => command, seconds: CHECK_SECONDS };
    const first = await inSandbox(job, (finished) => finished);
    if (first.code === 0) continue;
    // Tests with a time limit fail on a busy computer. Only what fails twice costs another attempt.
    const { code, stdout, stderr, isTimedOut } = await inSandbox(job, (finished) => finished);
    const name = `\`${command.join(" ")}\``;
    if (isTimedOut) return { objections: [{ text: `${name} took too long` }] };
    if (code !== 0)
      return { objections: [{ text: `${name} fails:\n${lastLines(`${stdout}\n${stderr}`)}` }] };
  }
  if (!(options.hasUnitTests ?? true)) return { objections: [] };

  const { unitTests = runUnitTests } = options;
  /** A test that passes in one of two runs works. */
  const unitsOf = async (folder: string, runJob: RunJob): Promise<UnitTestRun> => {
    const first = await unitTests(folder, runJob).catch((error: unknown) => {
      if (error instanceof TestsFailed) return undefined;
      throw error;
    });
    if (first && [...first.values()].every((status) => status !== "failed")) return first;
    const second = await unitTests(folder, runJob);
    const passed = [...(first ?? [])].filter(([, status]) => status === "passed");
    return new Map([...second, ...passed]);
  };
  const before = await unitsOf((await bench.original()).path, trusted);
  let lost: string[];
  try {
    lost = lostTests(before, await unitsOf((await bench.deciding()).path, inSandbox));
  } catch (error) {
    if (!(error instanceof TestsFailed)) throw error;
    return { objections: [{ text: `With the tests as they were before: ${error.message}` }] };
  }
  // The tests of the repair pass, so they pass only because they were changed.
  const text = `These tests pass only when they are changed:\n  ${lost.join("\n  ")}`;
  return { objections: lost.length ? [{ text, isForPerson: true }] : [] };
}

/**
 * Starts each build once with the files as they were before, outside the sandbox: Home Assistant then
 * loads packages that it lacks, which it cannot do later. Whether a test passes does not matter.
 */
async function warmUp(bench: Bench, builds: Build[]): Promise<void> {
  const { options, output, trusted } = bench;
  if (options.browserTests === false) return;
  const { runner: browser = { list: listBrowserTests, run: runBrowserTests } } = options;
  const { path } = await bench.original();
  for (const build of builds) {
    if (started.has(build.environment)) continue;
    const [first] = await browser.list(path, options.browserTests ?? [], trusted);
    await browser.run(path, build, {
      filter: first ? filterFor([first]) : [],
      output: join(output, `${build.id}-first-start`),
      runJob: trusted,
    });
    started.add(build.environment);
  }
}

interface Pair {
  build: Build;
  /** What it is compared with: the same build, or for the new one the last that works. */
  reference: Build;
}

async function compareLooks(
  bench: Bench,
  { build, reference }: Pair,
  doubtsBefore: Difference[],
): Promise<Found> {
  const { options, output } = bench;
  const { subject, repository } = options;
  const bundle = relative(resolve(repository), resolve(subject.bundle));
  const shown: Subject = { ...subject, bundle: join((await bench.deciding()).path, bundle) };
  const verdict = await settle(async (round) => {
    const folder = join(output, `${build.id}-${round}`);
    return options.judge(await options.compare(subject, reference, build, folder, shown));
  });
  const { result, doubts = [] } = verdict;
  if (result === "fine") return { result, objections: [] };
  if (result === "broken" || hasFailed(verdict))
    return { result, objections: [{ text: describe(build, verdict) }] };
  // Nothing is broken. What was in doubt before the repair is not its fault.
  const known = new Set(doubtsBefore.map(identityOf));
  const added = doubts.filter((doubt) => !known.has(identityOf(doubt)));
  if (!added.length) return { result: "fine", objections: [] };
  const lines = added.map(({ where, before, after }) => `${where}: ${before} -> ${after}`);
  const text = `With Home Assistant ${build.id} the repair leaves doubts that were not there before:\n  ${lines.join("\n  ")}`;
  return {
    ...{ result, objections: [{ text, isForPerson: true }] },
    doubts: added.map(({ where }) => where),
  };
}

async function compareTests(bench: Bench, pair: Pair, share: number): Promise<Found> {
  const { options, assembled, inSandbox, output } = bench;
  const { build, reference } = pair;
  const { runner: browser = { list: listBrowserTests, run: runBrowserTests }, shares = 1 } =
    options;
  const only = options.browserTests || [];
  const [original, deciding] = [await bench.original(), await bench.deciding()];
  const all = await browser.list(original.path, only, bench.trusted);
  const own = shareOf(all, share, shares);
  // So few files that there is nothing left for this one. The first always has one.
  if (!own.length && all.length) return { result: "fine", objections: [], tests: 0 };
  const filter = shares > 1 ? [...only, ...filesOf(own)] : only;
  let runs = 0;
  const testsIn =
    ({ path }: Worktree, one: Build): RunTests =>
    async (tests) => {
      const where = join(output, `${build.id}-tests-${share}-${(runs += 1)}`);
      const how = { filter: tests ? filterFor(tests) : filter, output: where, runJob: inSandbox };
      return withMissing(await browser.run(path, one, how), tests ?? own);
    };
  const builds = { before: reference, after: build, subject: options.subject.name };
  const verdict = await settle(() =>
    judgeBrowserTests(builds, testsIn(original, reference), testsIn(deciding, build)),
  );
  const { result, reasons, skippedWithBoth = 0 } = verdict;
  const { ownTests } = assembled;
  const objections: Objection[] = [];
  if (result !== "fine") {
    // Only tests that the repair changed: whether they may change is for a person to say.
    const isForPerson =
      result === "broken" &&
      ownTests.length > 0 &&
      reasons.every(
        ({ kind, where }) =>
          kind === "test" && ownTests.some((path) => path.endsWith(where.split(" › ")[0] ?? "")),
      );
    objections.push({ text: describe(build, verdict), isForPerson });
  }
  // Whatever the tests say as they were before, and for all shares: none knows of a changed test that
  // fails in another one.
  const isAsked = share === 1 && objections.every(({ isForPerson }) => isForPerson);
  const found =
    isAsked && ownTests.length ? await runOwnTests(bench, pair, browser.run) : undefined;
  if (found?.objection) objections.push({ text: found.objection });
  const { failsWithBoth = [] } = verdict.comparison;
  const silent = [...new Set([...failsWithBoth, ...(found?.failsBefore ?? [])])];
  const tests = Math.max(own.length - failsWithBoth.length - skippedWithBoth, 0);
  return {
    ...{ result, objections, tests },
    ...(silent.length && { failsWithBoth: silent }),
    ...(found && !found.objection && { ownTestsPassed: true as const }),
    ...(found?.skipped.length && { ownTestsSkipped: found.skipped }),
  };
}

interface OwnTests {
  /** Why they did not pass. */
  objection?: string;
  /** Failed before the repair with both builds as well, so they say nothing about it. */
  failsBefore: string[];
  skipped: string[];
}

/** Runs the new and changed browser tests of the repair as they are now. */
async function runOwnTests(
  bench: Bench,
  { build, reference }: Pair,
  run: typeof runBrowserTests,
): Promise<OwnTests> {
  const { assembled, inSandbox, output } = bench;
  const { ownTests } = assembled;
  let runs = 0;
  const runIn = ({ path }: Worktree, one: Build, only?: BrowserTest[]): Promise<BrowserTestRun> => {
    const filter = only ? [...ownTests, ...filterFor(only)] : ownTests;
    const where = join(output, `${build.id}-new-tests-${(runs += 1)}`);
    return run(path, one, { filter, output: where, runJob: inSandbox });
  };
  const repaired = await bench.repaired();
  let first = await runIn(repaired, build);
  if (!first.hasStarted) first = await runIn(repaired, build);
  const passed = new Set(first.passed.map(keyOf));
  let failures = first.failures;
  if (failures.length) {
    // One that fails once may have met a busy computer. Only having passed counts, not having been skipped.
    for (const test of (await runIn(repaired, build, failures)).passed) passed.add(keyOf(test));
    failures = failures.filter((test) => !passed.has(keyOf(test)));
  }
  let failsBefore: string[] = [];
  if (failures.length) {
    const original = await bench.original();
    const failing: Set<string>[] = [];
    for (const one of [reference, build])
      failing.push(new Set((await runIn(original, one, failures)).failures.map(keyOf)));
    failsBefore = failures.map(keyOf).filter((name) => failing.every((all) => all.has(name)));
    failures = failures.filter((test) => !failsBefore.includes(keyOf(test)));
  }
  const skipped = first.skipped.map(keyOf);
  if (first.hasStarted && passed.size && !failures.length) return { failsBefore, skipped };
  const titles = failures.map(({ title, message }) => `${title}: ${message}`);
  const nothing = first.problem ?? "none of them was run and passed";
  return {
    objection: `The new or changed browser tests of the repair fail with ${build.id}:\n  ${titles.join("\n  ") || nothing}`,
    ...{ failsBefore, skipped },
  };
}

/** One part of the checks, see `partsOf`. It runs the repair, and with it Home Assistant. */
export const checkPart = (
  { verdict }: Finding,
  assembled: Assembled,
  name: string,
  options: CheckOptions,
): Promise<PartResult> =>
  withWorktrees(options, async (worktrees) => {
    const part = parsePart(name);
    const answer = (found: Found): PartResult => ({
      part: name,
      sha256: assembled.sha256,
      ...found,
    });
    if (part.kind !== "checks" && part.version > assembled.versions.length)
      // Two of the versions are the same one.
      return answer({ objections: [] });
    const bench = await benchFor(assembled, options, worktrees);
    if (part.kind === "checks") return answer(await runChecks(bench));

    const { before: good, after: bad } = verdict.comparison;
    const id = assembled.versions[part.version - 1]!;
    const build = [bad, good].find((one) => one.id === id) ?? (await options.install(id));
    const pair = { build, reference: id === bad.id ? good : build };
    // The finding knows only this pair. With any other version the repair itself has raised the doubt.
    const doubtsBefore = id === bad.id ? (verdict.doubts ?? []) : [];
    // Before anything of the repair runs, for this happens without the sandbox.
    await warmUp(bench, [...new Set([pair.reference, build])]);
    return answer(
      part.kind === "looks"
        ? await compareLooks(bench, pair, doubtsBefore)
        : await compareTests(bench, pair, part.share),
    );
  });
