import { join, relative } from "node:path";
import { concernsChecks } from "./tests-in-source.ts";
import { contradictionOf } from "./command.ts";
import type { RunJob } from "./confined-run.ts";
import { PATIENT } from "./stages.ts";

/** How the browser tests are set up, apart from what `test` and `expect` mean there. */
const SETUP = /^(test\/e2e\/(support\/|configuration\.yaml$)|dev\/)/;
const TESTS = /(^|\/)(tests?|__tests__|__snapshots__|e2e|cypress)\/|\.(test|spec)\.[cm]?[jt]sx?$/;
const CODE = /\.[cm]?[jt]sx?$/;

/** A file as it was before the repair and as it is now; one of both is missing if it was not there. */
export interface Versions {
  path: string;
  before?: string;
  after?: string;
}

/**
 * Whether a file is taken from before the repair when it is decided whether the repair works: every
 * test, what it compares with, and what `test` and `expect` do. So a repair cannot decide what it is
 * measured by. Only the rest of the setup comes from the repair.
 */
export function isTakenFromBefore({ path, before, after }: Versions): boolean {
  if (!TESTS.test(path) && !SETUP.test(path)) return false;
  if (!SETUP.test(path) || /(^|\/)fixtures\.[cm]?[jt]s$/.test(path)) return true;
  const versions = [before, after].filter((source) => source !== undefined);
  return CODE.test(path) && versions.some((source) => concernsChecks(path, source));
}

/** Result of every unit test, by file and title. */
export type UnitTestRun = Map<string, string>;

interface Report {
  testResults: {
    name: string;
    /** Of the file: it can fail without a test in it. */
    status?: string;
    message?: string;
    assertionResults: { fullName: string; status: string; failureMessages?: string[] | null }[];
  }[];
}

/** A title can hold the time of the run. Without it the test is found again in the next run. */
const MOMENT = /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z/g;
const SECONDS = 20 * 60;

/** The tests did not run to their end, or what they left cannot be believed. */
export class TestsFailed extends Error {}

/** Runs the unit tests of a copy of a folder. */
export const runUnitTests = (folder: string, runJob: RunJob): Promise<UnitTestRun> =>
  runJob(
    {
      source: folder,
      command: ({ output }) => [
        ...["npx", "vitest", "run", "--reporter=json", ...PATIENT],
        `--outputFile=${join(output, "units.json")}`,
      ],
      seconds: SECONDS,
    },
    ({ place, read, stderr, ...ended }) => {
      const fail = (reason: string): never => {
        throw new TestsFailed(`The unit tests could not be run: ${reason}`);
      };
      const text = read("units.json") ?? fail(stderr.slice(-1000));
      const { testResults } = JSON.parse(text) as Report;
      const hasFailures = testResults.some(
        ({ status, assertionResults }) =>
          status === "failed" || assertionResults.some((one) => one.status === "failed"),
      );
      const contradiction = contradictionOf(ended, hasFailures);
      if (contradiction) fail(contradiction);
      const results: UnitTestRun = new Map();
      for (const { name, assertionResults } of testResults) {
        const path = relative(place.work, name);
        for (const { fullName, status } of assertionResults) {
          const key = `${path} › ${fullName.replace(MOMENT, "(a moment)")}`;
          // Of several with one title the worst counts.
          if ((results.get(key) ?? "passed") === "passed") results.set(key, status);
        }
      }
      return results;
    },
  );

/** Tests that passed and no longer do, because they fail, are skipped or are gone. */
export function lostTests(before: UnitTestRun, after: UnitTestRun): string[] {
  return [...before]
    .filter(([key, status]) => status === "passed" && after.get(key) !== "passed")
    .map(([key]) => `${key}: ${after.get(key) ?? "was not run"}`);
}
