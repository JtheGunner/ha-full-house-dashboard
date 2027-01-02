import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Finished, Job, RunJob } from "../../scripts/nightwatch/confined-run";
import {
  filterFor,
  judgeBrowserTests,
  compareBrowserTests,
  filesOf,
  keyOf,
  readReport,
  runBrowserTests,
  shareOf,
  START,
  withMissing,
  type BrowserTestRun,
} from "../../scripts/nightwatch/playwright-tests";
import type { Verdict } from "../../scripts/nightwatch/types";
import { buildOf } from "./builds";

const ROOMS = { project: "desktop", file: "home.spec.ts", title: "the home view shows the rooms" };
const NOTHING = { passed: [], skipped: [], failures: [] };
const passes: BrowserTestRun = { ...NOTHING, hasStarted: true, isOutside: false, passed: [ROOMS] };
const fails: BrowserTestRun = {
  ...NOTHING,
  hasStarted: true,
  isOutside: false,
  failures: [{ ...ROOMS, message: "no rooms" }],
};
const silent: BrowserTestRun = {
  ...NOTHING,
  hasStarted: false,
  isOutside: false,
  problem: "Home Assistant did not answer at http://127.0.0.1:<port> in time",
};
const offline: BrowserTestRun = { ...silent, isOutside: true };

/** The verdict when the builds answer one after the other with these runs. */
async function judge(before: BrowserTestRun[], after: BrowserTestRun[]): Promise<Verdict> {
  const builds = { before: buildOf("2026.12.2"), after: buildOf("nightly-20270101"), subject: "x" };
  const next = (runs: BrowserTestRun[]) => async () => {
    const found = runs.shift();
    if (!found) throw new Error("One run too many");
    return found;
  };
  return judgeBrowserTests(builds, next(before), next(after));
}

describe("a Home Assistant that does not start", () => {
  it("is a break when only the new one fails, and that twice", async () => {
    const { result, reasons } = await judge([passes], [silent, silent]);
    expect(result).toBe("broken");
    expect(reasons).toEqual([
      expect.objectContaining({ kind: "test", where: START, after: silent.problem }),
    ]);
  });

  it.each([
    ["when the old one does not start either", [silent], [silent]],
    ["when it starts at the second try", [passes], [silent, passes]],
    ["when a download failed", [], [offline]],
    ["when a download failed at the second try", [passes], [silent, offline]],
  ])("is unclear %s", async (_, before, after) => {
    expect((await judge([...before], [...after])).result).toBe("unclear");
  });
});

describe("browser tests", () => {
  it("are a break when they fail again with the new build and pass with the old one", async () => {
    const { result, reasons } = await judge([passes], [fails, fails]);
    expect(result).toBe("broken");
    expect(reasons[0]!.where).toBe("home.spec.ts › the home view shows the rooms (desktop)");
  });

  it.each([
    ["pass", [], [passes]],
    ["pass when they are repeated", [], [fails, passes]],
    [
      "fail with the old build as well",
      [fails],
      [{ ...fails, passed: [{ ...ROOMS, title: "other" }] }, fails],
    ],
  ])("are fine when they %s", async (_, before, after) => {
    expect((await judge([...before], [...after])).result).toBe("fine");
  });

  it("are unclear when not one passes with either build", async () => {
    expect((await judge([fails], [fails, fails])).result).toBe("unclear");
  });

  it("are unclear when none was run", async () => {
    expect((await judge([], [{ ...passes, passed: [] }])).result).toBe("unclear");
  });

  it("fail when they are skipped or gone", () => {
    const other = { ...ROOMS, title: "other" };
    const { failures } = withMissing({ ...passes, skipped: [other] }, [ROOMS, other]);
    expect(failures).toEqual([expect.objectContaining(other)]);
    expect(withMissing(silent, [ROOMS])).toBe(silent);
  });

  describe("that are skipped on purpose", () => {
    const NARROW = { ...ROOMS, title: "on a phone" };
    const skips = (isOnPurpose = true): BrowserTestRun => ({
      ...passes,
      skipped: [{ ...NARROW, ...(isOnPurpose && { isOnPurpose }) }],
    });
    const all = [ROOMS, NARROW];
    const judgeAll = (before: BrowserTestRun, first: BrowserTestRun, again = first) =>
      judge([withMissing(before, all)], [withMissing(first, all), withMissing(again, all)]);

    it("are left out when they are skipped with both builds", async () => {
      const verdict = await judgeAll(skips(), skips());
      expect(verdict).toMatchObject({ result: "fine", reasons: [], skippedWithBoth: 1 });
      expect(verdict.comparison).not.toHaveProperty("failsWithBoth");
      expect(verdict.explanation).not.toContain("on a phone");
    });

    it("are a break when they pass with the one before", async () => {
      const verdict = await judgeAll({ ...passes, passed: all }, skips());
      expect(verdict).toMatchObject({ result: "broken", reasons: [{ where: keyOf(NARROW) }] });
      expect(verdict).not.toHaveProperty("skippedWithBoth");
    });

    const failing = { ...passes, failures: [{ ...NARROW, message: "no" }] };
    it.each([
      ["failed with the one before", failing, skips(), skips()],
      ["failed at first", skips(), failing, skips()],
      ["are gone with one of them", skips(), passes, passes],
      ["were only never begun", skips(false), skips(false), skips(false)],
    ])("are named when they %s", async (_, before, first, again) => {
      const verdict = await judgeAll(before, first, again);
      expect(verdict.comparison.failsWithBoth).toEqual([keyOf(NARROW)]);
      expect(verdict).not.toHaveProperty("skippedWithBoth");
    });
  });

  it("are chosen by their titles, whatever signs are in them", () => {
    const [project, , titles] = filterFor([{ ...ROOMS, title: "a (b) | c?" }]);
    expect(project).toBe("--project=desktop");
    expect(new RegExp(titles!).test("desktop home.spec.ts a (b) | c?")).toBe(true);
  });
});

describe("the report of Playwright", () => {
  it("is read without the port, which is another one every time", () => {
    const message = "\u001b[31mError: no answer at http://127.0.0.1:54321 in time\u001b[0m";
    const found = readReport({ errors: [{ message }] });
    expect(found).toMatchObject({ hasStarted: false, isOutside: false });
    expect(found.problem).toBe("Error: no answer at http://127.0.0.1:<port> in time");
    expect(readReport({ errors: [{ message }] }, "Unable to install package x").isOutside).toBe(
      true,
    );
  });

  it("tells tests that passed, failed and were skipped", () => {
    const test = (title: string, status: string, results: object[], expectedStatus = "passed") => ({
      file: ROOMS.file,
      title,
      tests: [{ projectName: "desktop", status, expectedStatus, results }],
    });
    const specs = [
      test("a", "expected", [{}]),
      test("b", "unexpected", [{ error: { message: "no" } }]),
      test("c", "skipped", []),
      test("d", "expected", []),
      test("e", "skipped", [{}], "skipped"),
    ];
    const found = readReport({ suites: [{ suites: [{ specs }] }] });
    expect(found.passed.map(({ title }) => title)).toEqual(["a"]);
    expect(found.failures.map(({ title, message }) => [title, message])).toEqual([["b", "no"]]);
    expect(found.skipped.map(({ title }) => title)).toEqual(["c", "d", "e"]);
    expect(found.skipped.map(({ isOnPurpose }) => isOnPurpose)).toEqual([
      undefined,
      undefined,
      true,
    ]);
  });
});

describe("a run of the browser tests", () => {
  const runWith = async (
    status: "expected" | "unexpected",
    ended: Partial<Finished>,
    errors: { message: string }[] = [],
  ): Promise<BrowserTestRun> => {
    const output = mkdtempSync(join(tmpdir(), "night-watch-"));
    const tests = [{ projectName: "desktop", status, results: [{}] }];
    const report = { errors, suites: [{ specs: [{ file: "a", title: "b", tests }] }] };
    const runJob = (_: Job, use: (finished: Finished) => unknown): unknown =>
      use({
        ...{ code: 0, stdout: "", stderr: "", isTimedOut: false, take: () => false },
        place: { work: "/run/work", output: "/run/output" },
        read: (path) => (path.endsWith(".json") ? JSON.stringify(report) : undefined),
        ...ended,
      });
    try {
      return await runBrowserTests("/source", buildOf("2026.12.2"), {
        output,
        runJob: runJob as RunJob,
      });
    } finally {
      rmSync(output, { recursive: true, force: true });
    }
  };

  it("fails when it ended otherwise than its report says", async () => {
    expect((await runWith("expected", {})).hasStarted).toBe(true);
    expect((await runWith("unexpected", { code: 1 })).failures).toHaveLength(1);
    for (const ended of [{ code: 1 }, { code: 137 }, { code: 1, signal: "SIGKILL" as const }])
      expect(await runWith("expected", ended)).toMatchObject({ hasStarted: false, passed: [] });
    expect(await runWith("unexpected", { code: 137 })).toMatchObject({ hasStarted: false });
    expect(await runWith("unexpected", {})).toMatchObject({ hasStarted: false });
    const cleanup = await runWith("expected", { code: 1 }, [{ message: "The worker ended" }]);
    expect(cleanup.problem).toContain("The worker ended");
  });
});

describe("the browser tests in shares", () => {
  const tests = ["a", "b", "c", "d", "e"].flatMap((file, index) =>
    Array.from({ length: 2 + index * 3 }, (_, title) => ({
      ...{ project: "desktop", file: `${file}.spec.ts`, title: `${title}` },
    })),
  );

  it("are all there, each once, in whole files and about as many in each", () => {
    const shares = [1, 2, 3].map((index) => shareOf(tests, index, 3));
    expect(shares.flat()).toHaveLength(tests.length);
    expect(new Set(shares.flat())).toEqual(new Set(tests));
    const files = shares.map((share) => new Set(share.map(({ file }) => file)));
    expect(files.reduce((sum, { size }) => sum + size, 0)).toBe(5);
    for (const share of shares) expect(share.length).toBeGreaterThan(tests.length / 6);
    expect(shareOf(tests, 1, 1)).toEqual(tests);
  });

  it("are chosen by file, and no other file fits", () => {
    const [filter, ...more] = filesOf(shareOf(tests.slice(0, 2), 1, 1));
    expect(more).toEqual([]);
    expect("/x/test/e2e/a.spec.ts").toMatch(new RegExp(filter!));
    expect("/x/test/e2e/aa.spec.ts").not.toMatch(new RegExp(filter!));
    expect("/x/test/e2e/a-spec.ts").not.toMatch(new RegExp(filter!));
  });
});

describe("the browser tests of the watch", () => {
  const NEW = buildOf("nightly-20270101");
  const builds = { before: buildOf("2026.12.2"), after: NEW, subject: "Full House Dashboard" };
  const test = { project: "desktop", file: "home.spec.ts", title: "shows the rooms" };
  const passed: BrowserTestRun = {
    ...{ hasStarted: true, isOutside: false, skipped: [], failures: [], passed: [test] },
  };
  const failed: BrowserTestRun = {
    ...{ ...passed, passed: [], failures: [{ ...test, message: "no rooms" }] },
  };
  const none = { ...passed, hasStarted: false, passed: [], problem: "no start" };
  const compareWith = (before: BrowserTestRun, after: BrowserTestRun) =>
    compareBrowserTests("/repository", builds, "/results", {
      run: async (_, build) => (build.id === NEW.id ? after : before),
    });

  it("name what fails only with the new one", async () => {
    expect(await compareWith(passed, passed)).toEqual({
      ...{ differences: [], failures: [], failsWithBoth: [] },
      tests: { passed: 1, repeated: [] },
    });
    const { differences, failures, tests } = await compareWith(passed, failed);
    expect(tests).toEqual({ passed: 0, repeated: [keyOf(test)] });
    expect(differences).toMatchObject([{ kind: "test", aspect: "test", after: "no rooms" }]);
    expect(failures).toEqual([]);
    expect((await compareWith(passed, none)).differences).toMatchObject([{ aspect: "setup" }]);
  });

  it("say nothing when they fail with the one before, too, or for a reason outside", async () => {
    // With another one that passes, so that it is not the computer.
    const other = { ...test, title: "shows the lights" };
    const mostly = { ...failed, passed: [other] };
    const both = await compareWith(mostly, mostly);
    expect(both).toMatchObject({ differences: [], failures: [] });
    expect(both.failsWithBoth).toEqual(["home.spec.ts › shows the rooms (desktop)"]);
    const outside = await compareWith(passed, { ...none, isOutside: true });
    expect(outside.differences).toEqual([]);
    expect(outside.failures.join()).toContain("Browser tests");
    expect(outside).not.toHaveProperty("tests");
  });

  it("are only those that are asked for", async () => {
    const filters: string[][] = [];
    const ask = (only: string[]) =>
      compareBrowserTests("/repository", builds, "/results", {
        only,
        list: async () => [test, { ...test, title: "another" }],
        run: async (_, __, { filter = [] }) => {
          filters.push(filter);
          return passed;
        },
      });
    await ask(["home.spec.ts › shows the rooms (desktop)"]);
    await ask([START]);
    expect(filters).toEqual(Array(2).fill(["--project=desktop", "-g", "shows the rooms"]));
  });
});
