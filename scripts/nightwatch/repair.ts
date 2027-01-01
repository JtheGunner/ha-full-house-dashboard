import { copyFileSync, existsSync, lstatSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import { join, relative, resolve } from "node:path";
import {
  filterFor,
  judgeBrowserTests,
  listBrowserTests,
  runBrowserTests,
  startBrowser,
  withMissing,
  type BrowserTest,
  type RunTests,
} from "./browser-tests.ts";
import { askClaude, type Answer, type Request } from "./claude.ts";
import { outputOf, plainEnvironment, run as runCommand, type Run } from "./command.ts";
import { guard, OWN_FILES, type AllowedFiles, type ChangedFile } from "./guard.ts";
import { isTakenFromBefore, lostTests, runUnitTests, type UnitTestRun } from "./original-tests.ts";
import { confine, confinedRun, type Confine } from "./sandbox.ts";
import { describeRejection, describeTask } from "./task.ts";
import { definesChecks } from "./tests-in-source.ts";
import type { Build, Cause, Comparison, Repair, Subject, Verdict } from "./types.ts";
import { installedSource } from "./upstream.ts";

export interface RepairSteps {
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
  ask?: (request: Request) => Promise<Answer>;
  run?: Run;
  unitTests?: typeof runUnitTests;
  browserTests?: { list: typeof listBrowserTests; run: typeof runBrowserTests };
  browser?: typeof startBrowser;
  confine?: Confine;
}

export interface RepairTarget {
  subject: Subject;
  /** Clone that the repair starts from. Its files stay as they are. */
  repository: string;
  /** Where to start from; the default branch of the repository as GitHub has it. */
  base?: string;
  branch: string;
  /** Folder outside the repository for the worktrees, pictures and logs of this repair. */
  folder: string;
  steps: RepairSteps;
  /** Ids of the builds it is checked with besides the new one. Read from the repository if left out. */
  checkWith?: string[];
  /** What writes the bundle. */
  build?: string[];
  /** What has to pass besides the original tests, as in `npm run lint`. */
  checks?: string[][];
  allowed?: AllowedFiles;
  /** Whether it has unit tests that Vitest runs. */
  hasUnitTests?: boolean;
  /** Arguments of Playwright that choose the browser tests; `false` when the subject has none. */
  browserTests?: string[] | false;
  attempts?: number;
  /** For all attempts together, without the checks. */
  limits?: { seconds: number; dollars: number };
  isSealed?: boolean;
  model?: string;
}

const OWN_BUILD = ["npm", "run", "build"];
const OWN_CHECKS = [
  ["npm", "run", "format:check"],
  ["npm", "run", "lint"],
  ["npm", "run", "typecheck"],
  ["npm", "test"],
];
const ATTEMPTS = 3;
const LIMITS = { seconds: 60 * 60, dollars: 10 };
const LEAST_DOLLARS = 0.25;
const CHECK_SECONDS = 20 * 60;
/** How often a comparison is repeated that failed for another reason than the repair. */
const COMPARISONS = 3;
const PLAIN_FILE = "100644";
const ABSENT = "000000";
const NEW_BROWSER_TEST = /\.spec\.[cm]?[jt]s$/;

type Git = (...args: string[]) => Promise<string>;
interface Worktree {
  path: string;
  git: Git;
}
/** Why a repair is not taken. `isForPerson`: it may be right, but only a person can say so. */
interface Objection {
  text: string;
  isForPerson?: boolean;
}

/** Every file that differs from `base`, those that were never added included. */
async function changesSince(git: Git, base: string): Promise<ChangedFile[]> {
  await git("add", "--all");
  const raw = await git("diff", "--cached", "--raw", "--no-renames", "--no-abbrev", "-z", base);
  const parts = raw.split("\0").filter(Boolean);
  const changes: ChangedFile[] = [];
  for (let index = 0; index + 1 < parts.length; index += 2) {
    const [modeBefore, mode, before, after] = parts[index]!.slice(1).split(" ");
    const read = (fileMode: string, blob: string): Promise<string | undefined> =>
      [ABSENT, "160000"].includes(fileMode)
        ? Promise.resolve(undefined)
        : git("cat-file", "blob", blob);
    changes.push({
      path: parts[index + 1]!,
      before: await read(modeBefore!, before!),
      after: await read(mode!, after!),
      isPlain: mode === ABSENT || mode === PLAIN_FILE,
    });
  }
  return changes;
}

const lastLines = (text: string): string => text.trim().split("\n").slice(-40).join("\n");

/** Worktrees of a repository, each with a copy of its packages of its own. */
function worktreesOf(repository: string, folder: string, run: Run) {
  const open: string[] = [];
  const remove = async (path: string): Promise<void> => {
    // It may not be there yet.
    await run(["git", "-C", repository, "worktree", "remove", "--force", path]);
    rmSync(path, { recursive: true, force: true });
  };
  const addPackages = async (path: string): Promise<void> => {
    const lock = join(path, "package-lock.json");
    if (!existsSync(lock)) return;
    const packages = join(repository, "node_modules");
    const ownLock = join(repository, "package-lock.json");
    const isSame =
      existsSync(packages) &&
      existsSync(ownLock) &&
      readFileSync(lock, "utf8") === readFileSync(ownLock, "utf8");
    if (isSame) {
      // Copies share their space until one of them changes.
      const how = process.platform === "darwin" ? ["-Rc"] : ["-R", "--reflink=auto"];
      await outputOf(run, ["cp", ...how, packages, join(path, "node_modules")]);
      return;
    }
    const install = ["npm", "ci", "--ignore-scripts", "--no-audit", "--no-fund"];
    await outputOf(run, install, { folder: path, environment: plainEnvironment() });
  };
  return {
    async add(name: string, commit: string, hasPackages = true): Promise<Worktree> {
      const path = join(folder, name);
      await remove(path);
      mkdirSync(folder, { recursive: true });
      const safe = ["-c", "core.hooksPath=/dev/null"];
      const create = ["worktree", "add", "--detach", "--force", path, commit];
      await outputOf(run, ["git", "-C", repository, ...safe, ...create]);
      open.push(path);
      // Asked for now: later a file in the worktree could name another repository.
      const ask = ["git", "-C", path, "rev-parse", "--absolute-git-dir"];
      const gitFolder = (await outputOf(run, ask)).trim();
      if (hasPackages) await addPackages(path);
      const place = [`--git-dir=${gitFolder}`, `--work-tree=${path}`];
      return {
        path,
        git: (...args) => outputOf(run, ["git", ...safe, ...place, ...args], { folder: path }),
      };
    },
    async removeAll(): Promise<void> {
      for (const path of open) await remove(path);
    },
  };
}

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

/** Checks a commit without trusting anything that Claude said or left behind. */
function checkerOf(
  target: RepairTarget,
  ends: { good: Build; bad: Build },
  start: string,
  worktrees: ReturnType<typeof worktreesOf>,
) {
  const { subject, repository, steps, browserTests = [], checks = OWN_CHECKS } = target;
  const { run = runCommand, unitTests = runUnitTests, confine: confineWith = confine } = steps;
  const { build: buildCommand = OWN_BUILD, allowed = OWN_FILES } = target;
  const { browserTests: browser = { list: listBrowserTests, run: runBrowserTests } } = steps;
  const { good, bad } = ends;
  const show = (path: string): Promise<string> =>
    outputOf(run, ["git", "-C", repository, "show", `${start}:${path}`]);

  let original: Worktree | undefined;
  /** The subject as it was, built anew only when something has to be run with it. */
  const originalWorktree = async (): Promise<Worktree> =>
    (original ??= await worktrees.add("original", start));
  let unitsBefore: UnitTestRun | undefined;
  let expectedTests: BrowserTest[] | undefined;

  /** The lowest supported version and the one the tests run with. */
  const idsToCheck = async (): Promise<string[]> => {
    if (target.checkWith) return target.checkWith;
    const lowest = JSON.parse(await show("hacs.json")) as { homeassistant: string };
    const pinned = await show("test/e2e/home-assistant-version.txt");
    return [pinned.trim(), lowest.homeassistant];
  };

  /** Runs what Claude wrote: it reaches its own worktree, the output and this computer's network. */
  const runIn = (folder: string, output: string, readable: string[] = []): Run =>
    confinedRun(
      run,
      { writable: [folder, output], readable, home: join(output, "home") },
      confineWith,
    );

  const runChecks = async (
    folder: string,
    output: string,
    commands: string[][],
  ): Promise<Objection[]> => {
    for (const command of commands) {
      const { code, stdout, stderr, isTimedOut } = await runIn(folder, output)(command, {
        folder,
        seconds: CHECK_SECONDS,
      });
      const name = `\`${command.join(" ")}\``;
      if (isTimedOut) return [{ text: `${name} took too long` }];
      if (code !== 0) return [{ text: `${name} fails:\n${lastLines(`${stdout}\n${stderr}`)}` }];
    }
    return [];
  };

  /** Every browser test there was before. Those skipped even then are sorted out by running them. */
  const expected = async (): Promise<BrowserTest[]> =>
    (expectedTests ??= await browser.list(
      (await originalWorktree()).path,
      browserTests || [],
      run,
    ));

  const warm = new Set<string>();
  /**
   * Starts a build once with the files as they were before, outside the sandbox: Home Assistant then
   * loads packages that it lacks, which it cannot do later. Whether a test passes does not matter.
   */
  const warmUp = async (build: Build, output: string): Promise<void> => {
    if (warm.has(build.id)) return;
    const [first] = await expected();
    const filter = first ? filterFor([first]) : [];
    const where = join(output, `${build.id}-first-start`);
    await browser.run((await originalWorktree()).path, build, { filter, output: where, run });
    warm.add(build.id);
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
    await warmUp(reference, output);
    await warmUp(build, output);
    const testsIn =
      (folder: string, one: Build): RunTests =>
      async (tests) => {
        runs += 1;
        const found = await browser.run(folder, one, {
          filter: tests ? filterFor(tests) : only,
          output: join(output, `${build.id}-tests-${runs}`),
          run: runIn(folder, output, [one.environment]),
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

  return async (
    commit: string,
    output: string,
  ): Promise<{
    commit: string;
    flags: string[];
    objections: Objection[];
    checkedWith: Repair["checkedWith"];
  }> => {
    const checkedWith: Repair["checkedWith"] = [];
    mkdirSync(output, { recursive: true });
    const nothing = { commit, flags: [], checkedWith };

    // Built before anything else of the repair runs, and only the bundle is taken from there.
    const bundle = relative(resolve(repository), resolve(subject.bundle));
    const building = await worktrees.add("building", commit);
    const notBuilt = await runChecks(building.path, output, [buildCommand]);
    if (notBuilt.length) return { ...nothing, objections: notBuilt };
    const built = join(building.path, bundle);
    if (!existsSync(built) || !lstatSync(built).isFile())
      return { ...nothing, objections: [{ text: `The build did not write ${bundle}` }] };
    const final = await worktrees.add("final", commit, false);
    copyFileSync(built, join(final.path, bundle));
    await final.git("add", "--", bundle);
    await final.git("commit", "--quiet", "--amend", "--no-edit");
    const sha = (await final.git("rev-parse", "HEAD")).trim();
    // From here on the commit is never touched again: what is checked is what is handed over.
    const changes = await changesSince(final.git, start);
    const { rejections, flags } = guard(changes, allowed);
    const result = { commit: sha, flags, checkedWith };
    if (rejections.length) return { ...result, objections: rejections.map((text) => ({ text })) };

    const check = await worktrees.add("check", sha);
    const failed = await runChecks(check.path, output, checks);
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
    if (target.hasUnitTests ?? true) {
      const { path } = await originalWorktree();
      unitsBefore ??= await unitTests(path, runIn(path, output));
      const units = await unitTests(deciding.path, runIn(deciding.path, output));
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
    for (const id of new Set([bad.id, ...(await idsToCheck())])) {
      const build = [bad, good].find((one) => one.id === id) ?? (await steps.install(id));
      // What works there is compared with the same build, the new one with the last that works.
      const reference = build.id === bad.id ? good : build;
      const verdicts: Verdict[] = [
        await settle(async (round) => {
          const folder = join(output, `${id}-${round}`);
          return steps.judge(await steps.compare(subject, reference, build, folder, shownIn));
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
          const found = await browser.run(check.path, build, {
            filter: changedSpecs,
            output: join(output, `${id}-new-tests`),
            run: runIn(check.path, output, [build.environment]),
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
  };
}

/** Files around the tests that decide what a check means. Tests themselves are restored anyway. */
const isSetupOfChecks = (path: string, source: string): boolean =>
  /(^|\/)(tests?|e2e|dev)\//.test(path) &&
  /\.[cm]?[jt]sx?$/.test(path) &&
  !/\.(test|spec)\.[cm]?[jt]sx?$/.test(path) &&
  definesChecks(path, source);

/**
 * Lets Claude repair what is broken and checks the result itself, up to three times. Returns a commit
 * on a branch of the repository; nothing is pushed.
 */
export async function repair(
  verdict: Verdict,
  cause: Cause,
  target: RepairTarget,
): Promise<Repair> {
  const { repository, branch, steps, browserTests = [], isSealed = false, model } = target;
  const { base = "origin/main", attempts = ATTEMPTS, limits = LIMITS } = target;
  const { build = OWN_BUILD, checks = OWN_CHECKS, allowed = OWN_FILES } = target;
  const { ask = askClaude, run = runCommand, browser = startBrowser } = steps;
  const { before: good, after: bad } = verdict.comparison;
  const folder = resolve(target.folder);
  const worktrees = worktreesOf(repository, folder, run);
  const git: Git = (...args) => outputOf(run, ["git", "-C", repository, ...args]);
  const start = (await git("rev-parse", `${base}^{commit}`)).trim();
  const check = checkerOf(target, { good, bad }, start, worktrees);

  const result: Repair = {
    branch,
    commit: start,
    checkedWith: [],
    rejected: "Nothing was tried",
    seconds: 0,
    dollars: 0,
    attempts: 0,
  };
  let remote: Awaited<ReturnType<typeof startBrowser>> | undefined;
  try {
    const work = await worktrees.add("work", start);
    const common = ["rev-parse", "--path-format=absolute", "--git-common-dir"];
    const commonGit = (await git(...common)).trim();
    const sources = [good, bad].flatMap((build) => {
      const source = installedSource(build.environment);
      return source ? [{ build, folder: source }] : [];
    });
    const pictures = verdict.reasons.flatMap(({ pictures: both }) =>
      both ? [resolve(both.before, ".."), resolve(both.after, "..")] : [],
    );
    const rules = ["CLAUDE.md", "CONTRIBUTING.md"]
      .map((name) => join(work.path, name))
      .filter((file) => existsSync(file))
      .map((file) => readFileSync(file, "utf8"))
      .join("\n\n");
    if (browserTests !== false) {
      // Not the packages in the worktree: Claude can change those.
      const playwright = join((await worktrees.add("browser", start)).path, "node_modules");
      const profile = join(folder, "browser-profile");
      remote = await browser({ playwright, profile }, steps.confine);
    }
    const task = describeTask({
      verdict,
      cause,
      rules,
      sources,
      isSealed,
      checks: [build, ...checks].map((command) => command.join(" ")),
      ...(browserTests !== false && {
        browserTests: "npx playwright test --project=desktop <file> -g <title>",
      }),
    });
    let prompt = task;
    let session: string | undefined;

    /** One look at what is in the worktree. */
    const review = async (attempt: number): Promise<Objection[]> => {
      result.checkedWith = [];
      const changes = await changesSince(work.git, start);
      if (!changes.length) return [{ text: "Nothing was changed" }];
      const { rejections, flags } = guard(changes, allowed);
      result.flags = flags;
      if (rejections.length) return rejections.map((text) => ({ text }));
      // The commit is made of the files alone and checked where Claude never was.
      const title = result.description?.title ?? `Work with Home Assistant ${bad.core.version}`;
      await work.git("commit", "--quiet", "--message", `fix: ${title}`);
      const commit = (await work.git("rev-parse", "HEAD")).trim();
      await work.git("reset", "--quiet", "--soft", start);
      const checked = await check(commit, join(folder, `attempt-${attempt}`));
      result.commit = checked.commit;
      result.flags = checked.flags.length ? checked.flags : flags;
      result.checkedWith = checked.checkedWith;
      return checked.objections;
    };

    for (let attempt = 1; attempt <= attempts; attempt += 1) {
      const left = {
        seconds: limits.seconds - result.seconds,
        dollars: limits.dollars - result.dollars,
      };
      if (left.seconds <= 0 || left.dollars < LEAST_DOLLARS) {
        result.rejected = `The limit was reached. Before that: ${result.rejected}`;
        break;
      }
      const answer = await ask({
        prompt,
        folder: work.path,
        readable: [...sources.map((source) => source.folder), ...new Set(pictures)],
        needed: [
          bad.environment,
          // Not the folder above: it may hold a sign-in.
          join(homedir(), ".local/share/uv/python"),
          join(homedir(), "Library/Caches/ms-playwright"),
          join(homedir(), ".cache/ms-playwright"),
          // Other branches may hold the solution.
          ...(isSealed ? [] : [commonGit]),
        ],
        environment: {
          HOME_ASSISTANT_ENVIRONMENT: bad.environment,
          HOME_ASSISTANT_VERSION: bad.id,
          ...(remote && { PW_TEST_CONNECT_WS_ENDPOINT: remote.url }),
        },
        limits: left,
        isSealed,
        session,
        model,
      });
      result.attempts = attempt;
      result.seconds += answer.seconds;
      result.dollars += answer.dollars;
      result.description = answer.description ?? result.description;
      session = answer.session ?? session;

      const objections = await review(attempt);
      if (!objections.length) {
        delete result.rejected;
        delete result.needsPerson;
        await git("branch", "--force", branch, result.commit);
        break;
      }
      result.needsPerson = objections.every(({ isForPerson }) => isForPerson);
      const reasons = objections.map(({ text }) => text);
      result.rejected = [
        ...(result.needsPerson ? ["A person has to decide"] : []),
        ...reasons,
        ...(answer.problem ? [`The work ended early: ${answer.problem}`] : []),
      ].join("\n");
      // What a person is to look at is kept under the name of the branch, everything else is not.
      if (result.needsPerson) await git("branch", "--force", branch, result.commit);
      else result.commit = start;
      prompt = describeRejection(reasons);
      if (!session) prompt = `${task}\n\n${prompt}`;
    }
  } finally {
    remote?.stop();
    await worktrees.removeAll();
  }
  return result;
}
