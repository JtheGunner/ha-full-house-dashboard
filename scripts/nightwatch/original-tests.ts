import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { concernsChecks } from "./tests-in-source.ts";
import { plainEnvironment, run as runCommand, type Run } from "./command.ts";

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
    message?: string;
    assertionResults: { fullName: string; status: string; failureMessages?: string[] | null }[];
  }[];
}

const SECONDS = 20 * 60;

/** Runs the unit tests of a folder. */
export async function runUnitTests(folder: string, run: Run = runCommand): Promise<UnitTestRun> {
  const file = join(folder, "node_modules/.night-watch-units.json");
  rmSync(file, { force: true });
  const command = ["npx", "vitest", "run", "--reporter=json", `--outputFile=${file}`];
  const { stderr } = await run(command, {
    folder,
    environment: plainEnvironment(),
    seconds: SECONDS,
  });
  if (!existsSync(file)) throw new Error(`The unit tests could not be run: ${stderr.slice(-1000)}`);
  const { testResults } = JSON.parse(readFileSync(file, "utf8")) as Report;
  const results: UnitTestRun = new Map();
  for (const { name, assertionResults } of testResults) {
    const path = name.slice(name.indexOf(folder) + folder.length + 1);
    for (const { fullName, status } of assertionResults) {
      const key = `${path} › ${fullName}`;
      // Of several with one title the worst counts.
      if ((results.get(key) ?? "passed") === "passed") results.set(key, status);
    }
  }
  return results;
}

/** Tests that passed and no longer do, because they fail, are skipped or are gone. */
export function lostTests(before: UnitTestRun, after: UnitTestRun): string[] {
  return [...before]
    .filter(([key, status]) => status === "passed" && after.get(key) !== "passed")
    .map(([key]) => `${key}: ${after.get(key) ?? "was not run"}`);
}
