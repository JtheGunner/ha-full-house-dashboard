import { describe, expect, it } from "vitest";
import {
  filterFor,
  judgeBrowserTests,
  readReport,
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
    const test = (title: string, status: string, results: object[]) => ({
      file: ROOMS.file,
      title,
      tests: [{ projectName: "desktop", status, results }],
    });
    const specs = [
      test("a", "expected", [{}]),
      test("b", "unexpected", [{ error: { message: "no" } }]),
      test("c", "skipped", []),
      test("d", "expected", []),
    ];
    const found = readReport({ suites: [{ suites: [{ specs }] }] });
    expect(found.passed.map(({ title }) => title)).toEqual(["a"]);
    expect(found.failures.map(({ title, message }) => [title, message])).toEqual([["b", "no"]]);
    expect(found.skipped.map(({ title }) => title)).toEqual(["c", "d"]);
  });
});
