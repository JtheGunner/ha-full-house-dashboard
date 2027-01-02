import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { MOST_VERSIONS, partsOf, readPartResult, SHARES } from "../conclude.ts";
import { asBlock } from "../pullRequest.ts";
import { problemsWithRecords } from "./records.ts";

/** What a trial left, and as GitHub gives it each job with its result. */
export interface Trial {
  needs: Record<string, { result: string }>;
  limits?: string;
  api?: string;
  pullRequest?: string;
  branches?: string;
  /** What each part of `test` has left. */
  parts?: Record<string, string | undefined>;
  /** What is wrong with the records that the next night would read. */
  records?: string[];
}

/** A part ends green whatever it finds, for its result is what counts. */
function problemWith(part: string, text: string | undefined): string[] {
  if (text === undefined) return [`The part ${part} left no result`];
  try {
    const { result = "fine", objections } = readPartResult(text);
    if (result === "fine" && !objections.length) return [];
    return [`The part ${part} came out as ${result}: ${objections[0]?.text ?? "it says no more"}`];
  } catch {
    return [`The part ${part} left no result that is understood`];
  }
}

const LAST_LINES = { limits: "outside: all tried", api: "inside: all tried" };

function pullRequestIn(text = "{}"): { draft?: unknown; base?: unknown; body?: unknown } {
  try {
    return (JSON.parse(text) ?? {}) as ReturnType<typeof pullRequestIn>;
  } catch {
    // Counts like one that is missing.
    return {};
  }
}

/** Every way in which a trial did not go as it should. */
export function problemsOf(trial: Trial): string[] {
  const { needs, pullRequest, branches = "", parts = {}, records = [], ...logs } = trial;
  const { draft, base } = pullRequestIn(pullRequest);
  const pushed = branches.split("\n").filter(Boolean);
  const [repair = ""] = pushed;
  const isPushed =
    pushed.length === 2 &&
    /^fix\/night-watch-[0-9a-f]{10}$/.test(repair) &&
    pushed[1] === `${repair}-pictures`;
  return [
    ...(Object.keys(needs).length ? [] : ["No job is known"]),
    ...Object.entries(needs).flatMap(([name, { result }]) =>
      result === "success" ? [] : [`The job ${name} ended with ${result}`],
    ),
    ...partsOf(MOST_VERSIONS, SHARES).flatMap((part) => problemWith(part, parts[part])),
    ...records,
    ...(["limits", "api"] as const).flatMap((name) => {
      const lines = (logs[name] ?? "").split("\n").map((line) => line.replace(/^\| /, ""));
      return [
        ...(lines.includes(LAST_LINES[name]) ? [] : [`Not everything was tried: see ${name}.log`]),
        ...lines.filter((line) => /^(POSSIBLE|stopped): /.test(line)),
      ];
    }),
    ...(/^(refused|POSSIBLE): go on after the end$/m.test(logs.limits ?? "")
      ? []
      : ["It is not known whether everything ended with Claude"]),
    ...(draft === true && base === "main" ? [] : ["There is no draft of a pull request"]),
    ...(isPushed ? [] : ["Not exactly the repair and its pictures were pushed"]),
  ];
}

function recordsNow(): string[] {
  const { GITHUB_REPOSITORY: repository = "", GITHUB_RUN_ID: id } = process.env;
  try {
    return problemsWithRecords({ repository, runId: Number(id) });
  } catch (error) {
    return [`The records cannot be read: ${(error as Error).message}`];
  }
}

if (import.meta.main) {
  const folder = process.argv[2] ?? ".";
  const read = (path: string): string | undefined => {
    const file = join(folder, path);
    return existsSync(file) ? readFileSync(file, "utf8") : undefined;
  };
  const trial: Trial = {
    needs: JSON.parse(process.env.NEEDS ?? "{}") as Trial["needs"],
    ...{ limits: read("trial-limits/limits.log"), api: read("trial-limits/api.log") },
    pullRequest: read("trial-pull-request/pull-request.json"),
    branches: read("trial-pull-request/branches.txt"),
    parts: Object.fromEntries(
      partsOf(MOST_VERSIONS, SHARES).map((part) => [part, read(`result-${part}/result.json`)]),
    ),
    records: recordsNow(),
  };
  const problems = problemsOf(trial);
  const { body } = pullRequestIn(trial.pullRequest);
  const page = [
    `# ${problems.length ? "The trial found problems" : "The trial went as it should"}`,
    ...(problems.length ? [asBlock(problems.join("\n"))] : []),
    ...(typeof body === "string" ? ["# The pull request it would have opened", body] : []),
  ].join("\n\n");
  const { GITHUB_STEP_SUMMARY: summary } = process.env;
  if (summary) appendFileSync(summary, `${page}\n`);
  // With a mark, so that no line of it can be an order to GitHub.
  for (const line of problems.length ? problems : ["All went as it should"])
    console.log(`| ${line}`);
  process.exitCode = problems.length ? 1 : 0;
}
