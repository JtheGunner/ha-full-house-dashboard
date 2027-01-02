import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { contradictionOf, plainEnvironment } from "./command.ts";
import { jobsWith, unconfined, type RunJob } from "./confined-run.ts";
import { BROWSERS, confine, endLeftovers, type Confine } from "./sandbox.ts";
import { stopWithUs } from "./stopping.ts";
import type { Build, Difference, TestRun, Verdict } from "./types.ts";

export interface BrowserTest {
  project: string;
  file: string;
  title: string;
}

export interface FailedTest extends BrowserTest {
  message: string;
  picture?: string;
}

export interface SkippedTest extends BrowserTest {
  /** The test itself says so, such as one that is only for a phone. Others were only never begun. */
  isOnPurpose?: true;
}

export interface BrowserTestRun {
  /** Whether Home Assistant came up, so that the tests could begin. */
  hasStarted: boolean;
  /** Why it did not. */
  problem?: string;
  /** Whether that has nothing to do with the build, such as a download that failed. */
  isOutside: boolean;
  passed: BrowserTest[];
  skipped: SkippedTest[];
  failures: FailedTest[];
}

export interface BrowserTestOptions {
  /** Arguments of Playwright that choose some of the tests. All of them when empty. */
  filter?: string[];
  /** Where the report, the log of Home Assistant and pictures of failures go. */
  output: string;
  runJob: RunJob;
}

/** Words of a failed download or a full disk, in which the build has no part. */
const OUTSIDE_CAUSES =
  /Unable to install package|Could not resolve host|No space left|ENOTFOUND|ECONNRESET|ETIMEDOUT|error sending request|Failed to fetch/;
const SECONDS = 90 * 60;
const LIST_SECONDS = 120;

interface Suite {
  suites?: Suite[];
  specs?: {
    file: string;
    title: string;
    tests: {
      projectName: string;
      status: string;
      /** How the test wants to end. `status` is "skipped" also for one that was never begun. */
      expectedStatus?: string;
      results: {
        error?: { message?: string };
        attachments?: { name: string; path?: string }[];
      }[];
    }[];
  }[];
}
interface Report extends Suite {
  errors?: { message?: string }[];
}

// eslint-disable-next-line no-control-regex
const withoutColors = (text: string): string => text.replace(/\u001b\[[\d;]*m/g, "");
/** The port is another one every time. */
const withoutPort = (text: string): string =>
  text.replace(/(127\.0\.0\.1|localhost):\d+/g, "$1:<port>");
const clean = (text: string | undefined): string => withoutPort(withoutColors(text ?? "")).trim();

/** Reads the report of Playwright together with the log of Home Assistant. */
export function readReport(report: Report, log = ""): BrowserTestRun {
  const passed: BrowserTest[] = [];
  const skipped: SkippedTest[] = [];
  const failures: FailedTest[] = [];
  const visit = ({ suites = [], specs = [] }: Suite): void => {
    for (const { file, title, tests } of specs)
      for (const { projectName: project, status, expectedStatus, results } of tests) {
        const test = { project, file, title };
        const last = results.at(-1);
        // Only listed, or never begun.
        if (status === "expected" && last) passed.push(test);
        else if (status !== "unexpected" && status !== "flaky")
          skipped.push({ ...test, ...(expectedStatus === "skipped" && { isOnPurpose: true }) });
        else {
          const picture = last?.attachments?.find(({ name }) => name === "screenshot")?.path;
          failures.push({ ...test, message: clean(last?.error?.message), picture });
        }
      }
    suites.forEach(visit);
  };
  visit(report);
  const problem = (report.errors ?? []).map(({ message }) => clean(message)).join("\n");
  const hasStarted = passed.length + failures.length > 0 || (!problem && skipped.length > 0);
  return {
    hasStarted,
    ...(problem && { problem }),
    isOutside: !hasStarted && OUTSIDE_CAUSES.test(`${problem}\n${log}`),
    passed,
    skipped,
    failures,
  };
}

/** Every browser test of a folder, without running one. */
export const listBrowserTests = (
  folder: string,
  filter: string[],
  runJob: RunJob,
): Promise<BrowserTest[]> =>
  runJob(
    {
      source: folder,
      command: () => ["npx", "playwright", "test", "--list", "--reporter=json", ...filter],
      seconds: LIST_SECONDS,
    },
    ({ code, stdout, stderr }) => {
      if (code !== 0) throw new Error(`The browser tests cannot be listed: ${stdout}\n${stderr}`);
      const report = JSON.parse(stdout.slice(stdout.indexOf("{"))) as Report;
      const { passed, skipped, failures } = readReport(report);
      return [...passed, ...skipped, ...failures];
    },
  );

/** Runs the browser tests of a copy of a folder with a build. The dashboard has to be built before. */
export const runBrowserTests = (
  folder: string,
  build: Build,
  { filter = [], output, runJob }: BrowserTestOptions,
): Promise<BrowserTestRun> =>
  runJob(
    {
      source: folder,
      readable: [build.environment],
      command: (place) => [
        ...["npx", "playwright", "test", "--reporter=json", "--global-timeout=0"],
        ...[`--output=${join(place.output, "results")}`, ...filter],
      ],
      environment: (place) => ({
        HOME_ASSISTANT_ENVIRONMENT: build.environment,
        HOME_ASSISTANT_VERSION: build.id,
        PLAYWRIGHT_JSON_OUTPUT_FILE: join(place.output, "report.json"),
      }),
      seconds: SECONDS,
    },
    ({ stderr, read, take, place, ...ended }) => {
      const text = read("report.json");
      const log = read("results/home-assistant.log") ?? "";
      mkdirSync(output, { recursive: true });
      writeFileSync(join(output, "home-assistant.log"), log);
      const nothing = { hasStarted: false, passed: [], skipped: [], failures: [] };
      if (ended.isTimedOut || !text) {
        const problem = ended.isTimedOut
          ? "The browser tests took too long"
          : stderr.trim().slice(-1000);
        return { ...nothing, problem, isOutside: true };
      }
      const found = readReport(JSON.parse(text) as Report, log);
      const contradiction = contradictionOf(ended, found.failures.length > 0);
      if (found.hasStarted && contradiction) {
        const problem = [contradiction, found.problem].filter(Boolean).join(": ");
        return { ...nothing, problem, isOutside: !found.problem };
      }
      const failures = found.failures.map(({ picture, ...failure }, index) => {
        const to = join(output, `failure-${index + 1}.png`);
        const isTaken = picture && take(resolve(place.work, picture), to);
        return isTaken ? { ...failure, picture: to } : failure;
      });
      return { ...found, failures };
    },
  );

export const keyOf = ({ project, file, title }: BrowserTest): string =>
  `${file} › ${title} (${project})`;

/** Turns every expected test that did not pass into a failure, one that was skipped or is gone, too. */
export function withMissing(found: BrowserTestRun, expected: BrowserTest[]): BrowserTestRun {
  if (!found.hasStarted) return found;
  const known = new Set([...found.passed, ...found.failures].map(keyOf));
  const missing = expected
    .filter((test) => !known.has(keyOf(test)))
    .map((test) => ({ ...test, message: "The test was skipped or is gone" }));
  return { ...found, failures: [...found.failures, ...missing] };
}

/** Arguments of Playwright for exactly these tests. */
export function filterFor(tests: BrowserTest[]): string[] {
  const escape = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const titles = [...new Set(tests.map(({ title }) => escape(title)))];
  const projects = [...new Set(tests.map(({ project }) => `--project=${project}`))];
  return [...projects, "-g", titles.join("|")];
}

/**
 * One of several shares of the tests, for jobs that run at the same time. Whole files, so that each share
 * can be asked for by its files, whatever the titles of its tests are.
 */
export function shareOf(tests: BrowserTest[], index: number, shares: number): BrowserTest[] {
  const sizes = new Map<string, number>();
  for (const { file } of tests) sizes.set(file, (sizes.get(file) ?? 0) + 1);
  const filled = Array.from({ length: shares }, () => ({ size: 0, files: new Set<string>() }));
  const largestFirst = [...sizes].sort(([a, one], [b, two]) => two - one || (a < b ? -1 : 1));
  for (const [file, size] of largestFirst) {
    const smallest = filled.reduce((least, one) => (one.size < least.size ? one : least));
    smallest.size += size;
    smallest.files.add(file);
  }
  return tests.filter(({ file }) => filled[index - 1]!.files.has(file));
}

/** Arguments of Playwright for the files of these tests. */
export const filesOf = (tests: BrowserTest[]): string[] =>
  [...new Set(tests.map(({ file }) => file))].map(
    (file) => `(^|/)${file.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
  );

const firstLines = (text: string): string => text.split("\n").slice(0, 6).join("\n");

export const START = "Home Assistant starts for the browser tests";

/** Runs the browser tests, on request only some of them. */
export type RunTests = (only?: BrowserTest[]) => Promise<BrowserTestRun>;

export interface TestVerdict extends Verdict {
  /** How many tests say themselves that they are not for this case, with both builds. */
  skippedWithBoth?: number;
}

/**
 * Compares the browser tests with both builds. A Home Assistant that does not come up is a break when
 * it fails again with the new build while the other one starts in between: then neither a busy computer
 * nor a download is to blame.
 */
export async function judgeBrowserTests(
  { before, after, subject }: { before: Build; after: Build; subject: string },
  withBefore: RunTests,
  withAfter: RunTests,
): Promise<TestVerdict> {
  const verdict = (
    result: Verdict["result"],
    explanation: string,
    reasons: Difference[] = [],
    failsWithBoth: string[] = [],
  ): Verdict => ({
    comparison: {
      ...{ subject, before, after, differences: reasons },
      ...(failsWithBoth.length && { failsWithBoth }),
    },
    result,
    reasons,
    explanation,
  });
  const unclear = (what: string, { problem }: BrowserTestRun): Verdict =>
    verdict("unclear", `${what}: ${problem ?? "no reason is known"}`);

  const first = await withAfter();
  if (!first.hasStarted) {
    if (first.isOutside) return unclear(`The tests could not begin with ${after.id}`, first);
    const reference = await withBefore();
    if (!reference.hasStarted)
      return unclear(`Home Assistant did not start with ${before.id} either`, reference);
    const second = await withAfter();
    if (second.hasStarted || second.isOutside)
      return unclear(`Home Assistant did not start with ${after.id} every time`, first);
    const reason: Difference = {
      kind: "test",
      aspect: "setup",
      where: START,
      before: `starts with ${before.id}`,
      after: first.problem ?? "does not start",
    };
    const explanation = `Home Assistant did not start twice with ${after.id}, and did with ${before.id} in between.`;
    return verdict("broken", explanation, [reason]);
  }
  const { passed, failures } = first;
  const nothing = `Not one browser test passed with ${after.id}, nor with ${before.id}`;
  if (!failures.length)
    return passed.length
      ? verdict("fine", `${passed.length} browser tests pass with ${after.id}`)
      : unclear(`No browser test was run with ${after.id}`, first);

  const again = await withAfter(failures);
  if (!again.hasStarted) return unclear("The failed tests could not be repeated", again);
  if (!again.failures.length)
    return verdict("fine", `The tests that failed with ${after.id} passed when they were repeated`);
  const reference = await withBefore(again.failures);
  if (!reference.hasStarted)
    return unclear(`The failed tests could not be run with ${before.id}`, reference);
  const passes = new Set(reference.passed.map(keyOf));
  const reasons = again.failures
    .filter((failure) => passes.has(keyOf(failure)))
    .map((failure): Difference => ({
      kind: "test",
      aspect: "test",
      where: keyOf(failure),
      before: `passes with ${before.id}`,
      after: firstLines(failure.message),
    }));
  // When all fail with both, it is rather the computer than the tests, and nothing is known.
  if (!reasons.length && !passed.length && !again.passed.length)
    return unclear(nothing, { ...first, problem: failures[0]?.message });
  const skips = [first, again, reference].map(
    ({ skipped }) => new Set(skipped.filter((test) => test.isOnPurpose).map(keyOf)),
  );
  const [skipped, both] = [new Set<string>(), new Set<string>()];
  for (const name of again.failures.map(keyOf).filter((one) => !passes.has(one)))
    (skips.every((names) => names.has(name)) ? skipped : both).add(name);
  const known = both.size ? `. These fail with both: ${[...both].join("; ")}` : "";
  const only = `Browser tests that fail with ${after.id} only: ${reasons.length}`;
  const found = reasons.length
    ? verdict("broken", only + known, reasons, [...both])
    : verdict("fine", `No browser test fails with ${after.id} only${known}`, [], [...both]);
  return { ...found, ...(skipped.size && { skippedWithBoth: skipped.size }) };
}

/** The test with a name as `keyOf` gives it. */
function testNamed(name: string): BrowserTest {
  const [, file, title, project] = /^(.+?) › (.*) \(([^()]+)\)$/s.exec(name) ?? [];
  if (!file || !title || !project) throw new Error(`${name} names no browser test`);
  return { file, title, project };
}

/** What the browser tests of our own sources, as they are here, say about both builds. */
export async function compareBrowserTests(
  repository: string,
  builds: { before: Build; after: Build; subject: string },
  folder: string,
  {
    only,
    run = runBrowserTests,
    list = listBrowserTests,
  }: {
    /** See `onlyTests` of a subject. */
    only?: string[];
    run?: typeof runBrowserTests;
    list?: typeof listBrowserTests;
  } = {},
): Promise<{
  differences: Difference[];
  failures: string[];
  failsWithBoth: string[];
  tests?: TestRun;
}> {
  const runJob = jobsWith(unconfined, undefined, true);
  const named = (only ?? []).filter((name) => name !== START).map(testNamed);
  // Whether Home Assistant starts, any one of them shows.
  const wanted = only && !named.length ? (await list(repository, [], runJob)).slice(0, 1) : named;
  const { before, after } = builds;
  const passed = new Set<string>();
  let repeated: string[] = [];
  let runs = 0;
  const testsWith =
    (build: Build): RunTests =>
    async (again) => {
      const output = join(folder, `${(runs += 1)}-${build.id}`);
      const tests = again ?? wanted;
      const filter = tests.length ? filterFor(tests) : [];
      const found = await run(repository, build, { filter, output, runJob });
      if (build === after) {
        for (const test of found.passed) passed.add(keyOf(test));
        if (again) repeated = again.map(keyOf);
      }
      return found;
    };
  const verdict = await judgeBrowserTests(builds, testsWith(before), testsWith(after));
  const isUnclear = verdict.result === "unclear";
  return {
    differences: verdict.reasons,
    failures: isUnclear ? [`Browser tests: ${verdict.explanation}`] : [],
    failsWithBoth: verdict.comparison.failsWithBoth ?? [],
    ...(!isUnclear && { tests: { passed: passed.size, repeated } }),
  };
}

/**
 * A browser for the tests that Claude runs, for a Mac: its sandbox does not let Chromium start. Only
 * this computer can reach it, and it runs in a sandbox of its own, in a new folder that is thrown away.
 * On Linux none is needed.
 */
export async function startBrowser(
  packages: string,
  confineWith: Confine = confine,
): Promise<{ url: string; stop: () => void } | undefined> {
  if (process.platform !== "darwin") return undefined;
  const parent = mkdtempSync(join(realpathSync(tmpdir()), "night-watch-"));
  const folder = join(parent, "browser");
  mkdirSync(join(folder, "tmp"), { recursive: true });
  const server = [join(packages, ".bin/playwright"), "run-server"];
  const where = ["--host", "127.0.0.1", "--port", "0"];
  const limits = { writable: folder, readable: [packages] };
  const [program, ...args] = confineWith([process.execPath, ...server, ...where], limits);
  const child = spawn(program!, args, {
    cwd: folder,
    env: {
      ...plainEnvironment(),
      HOME: folder,
      TMPDIR: join(folder, "tmp"),
      PLAYWRIGHT_BROWSERS_PATH: BROWSERS,
    },
    stdio: ["ignore", "pipe", "inherit"],
  });
  const stop = (): void => {
    takeBack();
    child.kill("SIGKILL");
    endLeftovers(folder);
    rmSync(parent, { recursive: true, force: true });
  };
  const takeBack = stopWithUs(stop);
  const url = await new Promise<string>((found, reject) => {
    child.once("error", reject).once("exit", () => reject(new Error("The browser did not start")));
    child.stdout.setEncoding("utf8").on("data", (text: string) => {
      const [address] = /ws:\/\/\S+/.exec(text) ?? [];
      if (address) found(address);
    });
  });
  return { url, stop };
}
