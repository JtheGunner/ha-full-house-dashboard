import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { BudgetReached, readRecord } from "./budget.ts";

/**
 * What the runs of Claude have cost so far, as the last run on GitHub left it. Artifacts of any other
 * run could be made by anybody who opens a pull request, so only those of this very workflow on the
 * main branch count. Every job of a run can leave or replace an artifact, also one that ran code of
 * others: so the archive has to be the one whose hash the job with the proxy wrote into its own log.
 * Whatever is missing or not understood means that nothing is left to spend.
 */
export const COSTS = { artifact: "night-watch-costs", file: "runs.jsonl" };
const WORKFLOW = ".github/workflows/night-watch.yaml";
const BRANCH = "main";
const JOB = "propose";
/** Name of the step that uploads the record, and the word before its hash in the log. */
const STEP = "Hand over the costs";
/** One line of a log, without `m`: then `^` would also fit after what is no end of a line there. */
const HASH_IN_LOG =
  /^\uFEFF?\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z night-watch-costs ([0-9a-f]{64})\r?$/;
const PAGE = 100;
const LARGEST_RECORD = 1024 * 1024;
const DAY_MS = 24 * 60 * 60_000;

/** Asks GitHub and gives back what it answers, which may be a file. */
export type Api = (path: string) => Buffer;
const askGitHub: Api = (path) => {
  const { status, stdout } = spawnSync("gh", ["api", path], { maxBuffer: 64 * LARGEST_RECORD });
  if (status !== 0) throw new Error(`GitHub does not answer ${path}`);
  return stdout;
};

interface WorkflowRun {
  id: number;
  path: string;
  head_branch: string;
  created_at: string;
  repository: { id: number };
  head_repository: { id: number } | null;
}
interface Artifact {
  id: number;
  name: string;
  expired: boolean;
  digest?: string;
  workflow_run: {
    id: number;
    repository_id: number;
    head_repository_id: number;
    head_branch: string;
  } | null;
}

interface Job {
  id: number;
  name: string;
  conclusion: string | null;
  steps?: { name: string; conclusion: string | null }[];
}

export interface CostOptions {
  /** As in `owner/name`. */
  repository: string;
  /** The run that asks. */
  runId: number;
  attempt: number;
  /** Said by a person: there was no run before, so there is no record. */
  isFirst: boolean;
  now?: Date;
  api?: Api;
}

/** Only the one file, whatever else is in the archive or wherever it would go. */
function fileIn(archive: Buffer): string {
  const folder = mkdtempSync(join(tmpdir(), "night-watch-costs-"));
  try {
    const file = join(folder, "costs.zip");
    writeFileSync(file, archive);
    const { status, stdout } = spawnSync("unzip", ["-p", file, COSTS.file], {
      encoding: "utf8",
      maxBuffer: LARGEST_RECORD,
    });
    if (status !== 0) throw new Error("The record is not in its archive");
    return stdout;
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

function readLast(options: CostOptions): string {
  const { repository, runId, attempt, isFirst, now = new Date(), api = askGitHub } = options;
  const ask = <T>(path: string): T =>
    JSON.parse(api(`repos/${repository}/actions/${path}`).toString("utf8")) as T;
  // The attempt before has the same number, and what it spent would be overlooked.
  if (attempt !== 1) throw new Error("A run that is repeated does not know what it has spent");
  const { workflow_runs: all } = ask<{ workflow_runs: WorkflowRun[] }>(
    `workflows/night-watch.yaml/runs?branch=${BRANCH}&per_page=${PAGE}`,
  );
  const earlier = all
    .filter((run) => run.id !== runId)
    .filter(
      (run) =>
        run.path.split("@")[0] === WORKFLOW &&
        run.head_branch === BRANCH &&
        run.head_repository?.id === run.repository.id,
    )
    .sort((one, other) => other.id - one.id);
  if (!earlier.length) {
    if (isFirst) return "";
    throw new Error("There is no run before, and nobody said that this is the first one");
  }
  // A run may go on into the next month: the day before the month still counts.
  const start = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1) - DAY_MS;
  let last: string | undefined;
  for (const run of earlier) {
    const { artifacts } = ask<{ artifacts: Artifact[] }>(
      `runs/${run.id}/artifacts?name=${COSTS.artifact}&per_page=${PAGE}`,
    );
    const record = artifacts.find(
      ({ name, expired, workflow_run: from }) =>
        name === COSTS.artifact &&
        !expired &&
        from?.id === run.id &&
        from.repository_id === run.repository.id &&
        from.head_repository_id === run.repository.id &&
        from.head_branch === BRANCH,
    );
    if (!record && Date.parse(run.created_at) < start)
      // Nothing was spent in this month when its first run is reached without a record.
      return last ?? "";
    // Runs before the last record were looked at when that one was made.
    if (!record && last !== undefined) continue;
    const { jobs } = ask<{ jobs: Job[] }>(`runs/${run.id}/jobs?per_page=${PAGE}`);
    const job = jobs.find(({ name }) => name === JOB);
    if (!record) {
      if (job?.conclusion === "skipped") continue;
      throw new Error(`Run ${run.id} may have spent something and left no record`);
    }
    if (!job?.steps?.some(({ name, conclusion }) => name === STEP && conclusion === "success"))
      throw new Error(`The record of run ${run.id} is not from the job that spends`);
    const log = api(`repos/${repository}/actions/jobs/${job.id}/logs`).toString("utf8");
    const named = log.split("\n").flatMap((line) => HASH_IN_LOG.exec(line)?.[1] ?? []);
    const [own, ...others] = new Set(named);
    const archive = api(`repos/${repository}/actions/artifacts/${record.id}/zip`);
    const hash = createHash("sha256").update(archive).digest("hex");
    if (others.length || own !== hash || record.digest !== `sha256:${hash}`)
      throw new Error(`The record of run ${run.id} is not the one that its job left`);
    const text = fileIn(archive);
    if (last === undefined) last = text;
    else if (last.startsWith(text)) return last;
    else throw new Error(`The last record does not go on from that of run ${run.id}`);
  }
  if (last !== undefined) return last;
  throw new Error("No record was found");
}

/** The record to go on with. Throws when it is not certain, as when the month had nothing left. */
export function costsSoFar(options: CostOptions): string {
  try {
    const text = readLast(options);
    readRecord(text, options.now);
    return text;
  } catch (error) {
    throw new BudgetReached(
      `What was spent is not known, so nothing more is: ${(error as Error).message}`,
      { cause: error },
    );
  }
}
