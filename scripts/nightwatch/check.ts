import { mkdirSync, realpathSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import {
  filterFor,
  judgeBrowserTests,
  listBrowserTests,
  runBrowserTests,
  withMissing,
  type BrowserTest,
  type RunTests,
} from "./playwright-tests.ts";
import { run as runCommand, type Run } from "./command.ts";
import { guard, OWN_FILES, type ChangedFile } from "./guard.ts";
import { isTakenFromBefore, lostTests, runUnitTests, type UnitTestRun } from "./original-tests.ts";
import { jobsWith, unconfined, type RunJob } from "./confined-run.ts";
import { confine, type Confine } from "./sandbox.ts";
import {
  BASE,
  hashOf,
  OWN_BUILD,
  OWN_CHECKS,
  type Checked,
  type Finding,
  type Objection,
  type Project,
  type Proposal,
} from "./stages.ts";
import { definesChecks } from "./tests-in-source.ts";
import type { Build, Comparison, Subject, Verdict } from "./types.ts";
import {
  changesSince,
  gitIn,
  patchSince,
  worktreesOf,
  type Git,
  type Worktree,
} from "./worktrees.ts";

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
  unitTests?: typeof runUnitTests;
  runner?: { list: typeof listBrowserTests; run: typeof runBrowserTests };
  confine?: Confine;
  run?: Run;
}

/** Environments of builds that have been started once, see `warmUp`. */
const started = new Set<string>();
const CHECK_SECONDS = 20 * 60;
/** How often a comparison is repeated that failed for another reason than the repair. */
const COMPARISONS = 3;
const NEW_BROWSER_TEST = /\.spec\.[cm]?[jt]s$/;
/** Commits of this stage are only for checking: the one that is handed over is made by the next. */
const NOBODY = ["-c", "user.name=Night watch", "-c", "user.email=night-watch@localhost"];

const lastLines = (text: string): string => text.trim().split("\n").slice(-40).join("\n");

/** Puts the tests as they were before over a repair. */
async function restoreTests(git: Git, base: string, changes: ChangedFile[]): Promise<void> {
  for (const change of changes) {
    if (!isTakenFromBefore(change)) continue;
    if (change.before === undefined) await git("rm", "--quiet", "--force", "--", change.path);
    else await git("checkout", "--quiet", base, "--", change.path);
  }
}

/** Compares until the result is clear, which a download or a busy computer can prevent. */
async function settle(compareOnce: (round: number) => Promise<Verdict>): Promise<Verdict> {
  let last = await compareOnce(1);
  for (let round = 2; last.result === "unclear" && round <= COMPARISONS; round += 1)
    last = await compareOnce(round);
  return last;
}

/** Files around the tests that decide what a check means. Tests themselves are restored anyway. */
const isSetupOfChecks = (path: string, source: string): boolean =>
  /(^|\/)(tests?|e2e|dev)\//.test(path) &&
  /\.[cm]?[jt]sx?$/.test(path) &&
  !/\.(test|spec)\.[cm]?[jt]sx?$/.test(path) &&
  definesChecks(path, source);

async function checkWith(
  { verdict }: Finding,
  proposal: Pick<Proposal, "patch" | "description">,
  options: CheckOptions,
  worktrees: ReturnType<typeof worktreesOf>,
): Promise<Checked> {
  const { subject, repository, base = BASE, browserTests = [], checks = OWN_CHECKS } = options;
  const { build: buildCommand = OWN_BUILD, allowed = OWN_FILES } = options;
  const { run = runCommand, unitTests = runUnitTests, confine: confineWith = confine } = options;
  const { runner: browser = { list: listBrowserTests, run: runBrowserTests } } = options;
  const { before: good, after: bad } = verdict.comparison;
  const output = resolve(options.folder, "output");
  mkdirSync(output, { recursive: true });
  const start = (await gitIn(run, repository)("rev-parse", `${base}^{commit}`)).trim();
  const show = (path: string): Promise<string> =>
    gitIn(run, repository)("show", `${start}:${path}`);

  let original: Worktree | undefined;
  /** The subject as it was, built anew only when something has to be run with it. */
  const originalWorktree = async (): Promise<Worktree> =>
    (original ??= await worktrees.add("original", start));
  let expectedTests: BrowserTest[] | undefined;

  /** The lowest supported version and the one the tests run with. */
  const idsToCheck = async (): Promise<string[]> => {
    if (options.checkWith) return options.checkWith;
    const lowest = JSON.parse(await show("hacs.json")) as { homeassistant: string };
    const pinned = await show("test/e2e/home-assistant-version.txt");
    return [pinned.trim(), lowest.homeassistant];
  };

  /** Runs what Claude wrote, each time in a new copy. */
  const inSandbox = jobsWith(confineWith, run);
  /** Runs what was there before. */
  const trusted = jobsWith(unconfined, run);

  const runChecks = async (source: string, commands: string[][]): Promise<Objection[]> => {
    for (const command of commands) {
      const job = { source, command: () => command, seconds: CHECK_SECONDS };
      const first = await inSandbox(job, (finished) => finished);
      if (first.code === 0) continue;
      // Tests with a time limit fail on a busy computer. Only what fails twice costs another attempt.
      const { code, stdout, stderr, isTimedOut } = await inSandbox(job, (finished) => finished);
      const name = `\`${command.join(" ")}\``;
      if (isTimedOut) return [{ text: `${name} took too long` }];
      if (code !== 0) return [{ text: `${name} fails:\n${lastLines(`${stdout}\n${stderr}`)}` }];
    }
    return [];
  };

  /** The unit tests of a folder. A test that passes in one of two runs works. */
  const unitsOf = async (folder: string, runJob: RunJob): Promise<UnitTestRun> => {
    const first = await unitTests(folder, runJob);
    if ([...first.values()].every((status) => status !== "failed")) return first;
    const second = await unitTests(folder, runJob);
    const passed = [...first].filter(([, status]) => status === "passed");
    return new Map([...second, ...passed]);
  };

  /** Every browser test there was before. Those skipped even then are sorted out by running them. */
  const expected = async (): Promise<BrowserTest[]> =>
    (expectedTests ??= await browser.list(
      (await originalWorktree()).path,
      browserTests || [],
      trusted,
    ));

  /**
   * Starts each build once with the files as they were before, outside the sandbox: Home Assistant then
   * loads packages that it lacks, which it cannot do later. Whether a test passes does not matter.
   */
  const warmUp = async (builds: Build[]): Promise<void> => {
    const [first] = await expected();
    const filter = first ? filterFor([first]) : [];
    const { path } = await originalWorktree();
    for (const build of builds) {
      if (started.has(build.environment)) continue;
      await browser.run(path, build, {
        filter,
        output: join(output, `${build.id}-first-start`),
        runJob: trusted,
      });
      started.add(build.environment);
    }
  };

  const judgeTests = async (
    build: Build,
    reference: Build,
    folders: { original: string; repaired: string },
    output: string,
    only: string[],
  ): Promise<Verdict> => {
    let runs = 0;
    const all = await expected();
    const testsIn =
      (folder: string, one: Build): RunTests =>
      async (tests) => {
        runs += 1;
        const where = join(output, `${build.id}-tests-${runs}`);
        const found = await browser.run(folder, one, {
          filter: tests ? filterFor(tests) : only,
          output: where,
          runJob: inSandbox,
        });
        return withMissing(found, tests ?? all);
      };
    return settle(() =>
      judgeBrowserTests(
        { before: reference, after: build, subject: subject.name },
        testsIn(folders.original, reference),
        testsIn(folders.repaired, build),
      ),
    );
  };

  const describe = (build: Build, { explanation, reasons }: Verdict): string =>
    [
      `With Home Assistant ${build.id}: ${explanation}`,
      ...reasons.map((one) => `${one.where}: ${one.before} -> ${one.after}`),
    ].join("\n  ");

  const bundle = relative(resolve(repository), resolve(subject.bundle));
  const final = await worktrees.add("final", start, false);
  /** Builds in a copy and takes the bundle alone. Returns what went wrong. */
  const buildBundle = (source: string): Promise<string | undefined> =>
    inSandbox(
      { source, command: () => buildCommand, seconds: CHECK_SECONDS },
      ({ code, stdout, stderr, place, take }) => {
        const name = `\`${buildCommand.join(" ")}\``;
        if (code !== 0) return `${name} fails:\n${lastLines(`${stdout}\n${stderr}`)}`;
        const isTaken = take(join(place.work, bundle), join(final.path, bundle));
        return isTaken ? undefined : `${name} did not write ${bundle}`;
      },
    );

  const title = proposal.description?.title ?? `Work with Home Assistant ${bad.core.version}`;
  const result: Checked = {
    ...{ ref: base, base: start, patch: "", sha256: hashOf(""), tree: "", title },
    ...{ objections: [], flags: [], checkedWith: [] },
    isComplete:
      browserTests !== false &&
      !browserTests.length &&
      (options.hasUnitTests ?? true) &&
      !options.checks &&
      !options.build &&
      !options.checkWith,
  };
  const { checkedWith } = result;
  const turnDown = (texts: string[]): Checked => ({
    ...result,
    objections: texts.map((text) => ({ text })),
  });
  if (!proposal.patch.trim()) return turnDown(["Nothing was changed"]);

  const file = join(output, "proposal.patch");
  writeFileSync(file, proposal.patch);
  try {
    await final.git("apply", "--index", "--binary", "--3way", file);
  } catch (error) {
    return turnDown([`The change does not fit ${base}: ${(error as Error).message}`]);
  }
  const commit = async (): Promise<string> => {
    await final.git(...NOBODY, "commit", "--quiet", "--allow-empty", "--message", title);
    return (await final.git("rev-parse", "HEAD")).trim();
  };
  // Before anything of it is run: how it is built and checked has to be as it was.
  const first = guard(await changesSince(final.git, start), allowed);
  result.flags = first.flags;
  if (first.rejections.length) return turnDown(first.rejections);

  // Built before any test runs, and only the bundle is taken from there.
  const building = await worktrees.add("building", await commit());
  const ids = [...new Set([bad.id, ...(await idsToCheck())])];
  const builds: Build[] = [];
  for (const id of ids)
    builds.push([bad, good].find((one) => one.id === id) ?? (await options.install(id)));
  // Before anything of the repair runs, for this happens without the sandbox.
  if (browserTests !== false) await warmUp([good, ...builds]);

  const notBuilt = await buildBundle(building.path);
  if (notBuilt) return turnDown([notBuilt]);
  // From here on nothing is added any more: what is checked is what is handed over.
  const changes = await changesSince(final.git, start);
  const { rejections, flags } = guard(changes, allowed);
  result.flags = flags;
  if (rejections.length) return turnDown(rejections);
  const sha = await commit();
  result.tree = (await final.git("rev-parse", "HEAD^{tree}")).trim();
  result.patch = await patchSince(final.git, start);
  result.sha256 = hashOf(result.patch);

  const check = await worktrees.add("check", sha);
  const failed = await runChecks(check.path, checks);
  if (failed.length) return { ...result, objections: failed };

  const objections: Objection[] = changes
    .filter(({ path, before, after }) =>
      [before, after].some((source) => source !== undefined && isSetupOfChecks(path, source)),
    )
    .map(({ path }) => ({
      text: `${path} says what \`test\` or \`expect\` do, which only a person may change`,
      isForPerson: true,
    }));

  // What decides: the tests as they were before, over the sources of the repair.
  const deciding = await worktrees.add("deciding", sha);
  await restoreTests(deciding.git, start, changes);
  if (options.hasUnitTests ?? true) {
    const unitsBefore = await unitsOf((await originalWorktree()).path, trusted);
    const units = await unitsOf(deciding.path, inSandbox);
    const lost = lostTests(unitsBefore, units);
    // The tests of the repair pass, so they pass only because they were changed.
    if (lost.length)
      objections.push({
        text: `These tests pass only when they are changed:\n  ${lost.join("\n  ")}`,
        isForPerson: true,
      });
  }

  const shownIn: Subject = {
    ...subject,
    bundle: join(deciding.path, relative(resolve(repository), resolve(subject.bundle))),
  };
  const changedSpecs = changes
    .filter(({ path, after }) => NEW_BROWSER_TEST.test(path) && after !== undefined)
    .map(({ path }) => path);
  for (const build of builds) {
    const { id } = build;
    // What works there is compared with the same build, the new one with the last that works.
    const reference = build.id === bad.id ? good : build;
    const verdicts: Verdict[] = [
      await settle(async (round) => {
        const folder = join(output, `${id}-${round}`);
        return options.judge(await options.compare(subject, reference, build, folder, shownIn));
      }),
    ];
    if (verdicts[0]!.result === "fine" && browserTests !== false) {
      const folders = {
        original: (await originalWorktree()).path,
        repaired: deciding.path,
      };
      verdicts.push(await judgeTests(build, reference, folders, output, browserTests));
      // New tests of the repair have to pass, too.
      if (verdicts[1]!.result === "fine" && changedSpecs.length) {
        const where = join(output, `${id}-new-tests`);
        const found = await browser.run(check.path, build, {
          filter: changedSpecs,
          output: where,
          runJob: inSandbox,
        });
        const titles = found.failures.map(({ title, message }) => `${title}: ${message}`);
        if (!found.hasStarted || titles.length)
          objections.push({
            text: `New browser tests fail with ${id}:\n  ${titles.join("\n  ") || found.problem}`,
          });
      }
    }
    const last = verdicts.at(-1)!;
    checkedWith.push({ build: id, result: last.result });
    if (last.result === "fine") continue;
    const isForPerson =
      last.result === "broken" &&
      changedSpecs.length > 0 &&
      last.reasons.every(
        ({ kind, where }) =>
          kind === "test" &&
          changedSpecs.some((path) => path.endsWith(where.split(" › ")[0] ?? "")),
      );
    objections.push({ text: describe(build, last), isForPerson });
    // The next try is worth more than the full list.
    break;
  }
  return { ...result, objections };
}

/**
 * The second stage: checks a proposal without trusting anything that Claude said or left behind. It
 * needs no secrets, and everything of the proposal runs in the sandbox.
 */
export async function check(
  finding: Finding,
  proposal: Pick<Proposal, "patch" | "description">,
  options: CheckOptions,
): Promise<Checked> {
  const { repository, folder, run = runCommand } = options;
  mkdirSync(folder, { recursive: true });
  const worktrees = worktreesOf(repository, realpathSync(folder), run);
  try {
    return await checkWith(finding, proposal, options, worktrees);
  } finally {
    await worktrees.removeAll();
  }
}
