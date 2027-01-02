import { describe, expect, it } from "vitest";
import type { Finished, Job, RunJob } from "../../scripts/nightwatch/confined-run";
import {
  isTakenFromBefore,
  lostTests,
  runUnitTests,
  type UnitTestRun,
} from "../../scripts/nightwatch/original-tests";

describe("for the run that decides", () => {
  it.each([
    ["src/cards/room-card.test.ts", "", true],
    ["test/e2e/home.spec.ts", "", true],
    ["test/fixture.ts", "", true],
    ["test/e2e/support/fixtures.ts", "", true],
    ["test/e2e/support/a.ts", "export const expect = 1;", true],
    ["test/e2e/support/a.ts", 'export { test } from "./b";', true],
    ["test/e2e/support/a.ts", 'export { b as expect } from "./b";', true],
    ["test/e2e/support/a.ts", 'export * from "@playwright/test";', true],
    ["test/e2e/support/a.ts", 'import { expect } from "@playwright/test";', true],
    ["test/e2e/support/server.ts", "export const start = 1;", false],
    ["test/e2e/configuration.yaml", "http:", false],
    ["dev/custom_components/demo/const.py", "A = 1", false],
    ["src/cards/room-card.ts", "export const a = 1;", false],
  ])("%s with %j is taken from before: %s", (path, after, isExpected) => {
    expect(isTakenFromBefore({ path, before: "", after })).toBe(isExpected);
    expect(isTakenFromBefore({ path, before: after, after: "" })).toBe(isExpected);
  });

  it("every test that passed has to pass, and is missed when it is skipped or gone", () => {
    const before = new Map([
      ["a", "passed"],
      ["b", "passed"],
      ["c", "passed"],
      ["d", "failed"],
    ]);
    const after = new Map([
      ["a", "passed"],
      ["b", "skipped"],
      ["d", "failed"],
      ["e", "failed"],
    ]);
    expect(lostTests(before, after)).toEqual(["b: skipped", "c: was not run"]);
  });
});

describe("a unit test with the time of the run in its title", () => {
  const runAt = (time: string, status: string): Promise<UnitTestRun> => {
    const assertionResults = [{ fullName: `rejects a rule from ${time}`, status }];
    const report = { testResults: [{ name: "/run/work/src/config.test.ts", assertionResults }] };
    const runJob = (_: Job, use: (finished: Finished) => unknown): unknown =>
      use({
        ...{ code: status === "failed" ? 1 : 0, stdout: "", stderr: "", isTimedOut: false },
        ...{ take: () => false, place: { work: "/run/work", output: "/run/output" } },
        read: () => JSON.stringify(report),
      });
    return runUnitTests("/source", runJob as RunJob);
  };

  it("is the same test in the next run, and is still missed when it fails", async () => {
    const before = await runAt("2027-01-02T04:56:03.444Z", "passed");
    expect(lostTests(before, await runAt("2027-01-02T05:10:00.001Z", "passed"))).toEqual([]);
    expect(lostTests(before, await runAt("2027-01-02T05:10:00.001Z", "failed"))).toHaveLength(1);
  });
});

describe("a report that does not fit how the run ended", () => {
  const runWith = (statuses: string[], ended: Partial<Finished>): Promise<UnitTestRun> => {
    const assertionResults = statuses.map((status, index) => ({ fullName: `${index}`, status }));
    const report = { testResults: [{ name: "/run/work/a.test.ts", assertionResults }] };
    const runJob = (_: Job, use: (finished: Finished) => unknown): unknown =>
      use({
        ...{ code: 0, stdout: "", stderr: "", isTimedOut: false, take: () => false },
        place: { work: "/run/work", output: "/run/output" },
        read: () => JSON.stringify(report),
        ...ended,
      });
    return Promise.resolve().then(() => runUnitTests("/source", runJob as RunJob));
  };

  it("is that of a run that failed, as the tests themselves can write one", async () => {
    await expect(runWith(["passed"], { code: 1 })).rejects.toThrow("could not be run");
    await expect(runWith(["passed"], { code: 1, signal: "SIGKILL" })).rejects.toThrow("SIGKILL");
    await expect(runWith(["failed"], { code: 1, signal: "SIGKILL" })).rejects.toThrow("SIGKILL");
    await expect(runWith(["failed"], { code: 137 })).rejects.toThrow("137");
    await expect(runWith(["passed"], { code: 0, isTimedOut: true })).rejects.toThrow("too long");
    await expect(runWith(["failed"], { code: 0 })).rejects.toThrow("could not be run");
  });

  it("fits when a test failed", async () => {
    expect((await runWith(["passed", "failed"], { code: 1 })).size).toBe(2);
    expect((await runWith(["passed"], {})).size).toBe(1);
  });
});
