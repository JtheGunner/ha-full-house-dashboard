import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { stripVTControlCharacters } from "node:util";
import { endGroupWithUs } from "./stopping.ts";
import type { Build, Difference } from "./types.ts";

const REPOSITORY = fileURLToPath(new URL("../../", import.meta.url));

/** What Playwright writes with its JSON reporter, as far as it is used here. */
export interface Report {
  suites?: Suite[];
  errors?: { message?: string }[];
}

interface Suite {
  title: string;
  suites?: Suite[];
  specs?: {
    title: string;
    file: string;
    tests: {
      projectName: string;
      status: "expected" | "unexpected" | "flaky" | "skipped";
      results: { error?: { message?: string } }[];
    }[];
  }[];
}

interface Outcome {
  passed: Set<string>;
  failed: Map<string, string>;
  /** Why no test could begin. */
  setup?: string;
}

const shorten = (text: string): string =>
  stripVTControlCharacters(text)
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 4)
    .join(" ")
    .slice(0, 400);

export function outcomeOf(report: Report): Outcome {
  const passed = new Set<string>();
  const failed = new Map<string, string>();
  const visit = ({ suites = [], specs = [] }: Suite): void => {
    suites.forEach(visit);
    for (const { title, file, tests } of specs)
      for (const { projectName, status, results } of tests) {
        const name = `${projectName}: ${file}: ${title}`;
        if (status === "expected" || status === "flaky") passed.add(name);
        if (status === "unexpected")
          failed.set(name, shorten(results.at(-1)?.error?.message ?? "failed"));
      }
  };
  report.suites?.forEach(visit);
  const error = report.errors?.[0]?.message;
  const hasBegun = passed.size + failed.size > 0;
  return { passed, failed, ...(!hasBegun && { setup: shorten(error ?? "no test was run") }) };
}

/** Runs the browser tests against a build, all of them or those that failed in the run before. */
async function run(build: Build, folder: string, isRepeated = false): Promise<Outcome> {
  const report = join(folder, "report.json");
  mkdirSync(folder, { recursive: true });
  rmSync(report, { force: true });
  const repeat = isRepeated ? ["--last-failed"] : [];
  const output = `--output=${join(folder, "results")}`;
  const child = spawn(
    "npx",
    ["playwright", "test", "--reporter=json", "--global-timeout=0", output, ...repeat],
    {
      cwd: REPOSITORY,
      detached: true,
      stdio: ["ignore", "ignore", "inherit"],
      env: {
        ...process.env,
        HOME_ASSISTANT_ENVIRONMENT: build.environment,
        HOME_ASSISTANT_VERSION: build.core.version,
        PLAYWRIGHT_JSON_OUTPUT_FILE: report,
      },
    },
  );
  endGroupWithUs(child);
  await new Promise((resolve, reject) => child.once("exit", resolve).once("error", reject));
  return outcomeOf(JSON.parse(readFileSync(report, "utf8")) as Report);
}

/**
 * The tests of this dashboard. One that fails is run again, and then with the build before: only what
 * fails twice with the new build and passes with the old one differs.
 */
export async function browserTests(
  before: Build,
  after: Build,
  folder: string,
): Promise<{ differences: Difference[]; failures: string[] }> {
  const place = join(folder, "after");
  const first = await run(after, place);
  if (!first.setup && !first.failed.size) return { differences: [], failures: [] };
  const second = await run(after, place, !first.setup);
  if (!second.setup && !second.failed.size) return { differences: [], failures: [] };
  const old = await run(before, join(folder, "before"));
  return testDifferences(first, second, old, before.id);
}

export function testDifferences(
  first: Outcome,
  second: Outcome,
  old: Outcome,
  oldBuild: string,
): { differences: Difference[]; failures: string[] } {
  if (old.setup)
    return { differences: [], failures: [`Browser tests with ${oldBuild}: ${old.setup}`] };
  if (second.setup) {
    const where = "setup of the browser tests";
    const before = "Home Assistant is ready";
    return {
      differences: [{ kind: "test", aspect: "setup", where, before, after: second.setup }],
      failures: [],
    };
  }
  const differences = [...second.failed]
    .filter(([name]) => (first.setup || first.failed.has(name)) && old.passed.has(name))
    .map(([where, after]): Difference => ({
      kind: "test",
      aspect: "test",
      where,
      before: "passes",
      after,
    }));
  return { differences, failures: [] };
}
