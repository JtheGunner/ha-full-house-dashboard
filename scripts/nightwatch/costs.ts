import {
  askGitHub,
  askJson,
  PAGE,
  readOwn,
  type Api,
  type Artifact,
  type Job,
} from "./artifacts.ts";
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
const ORIGIN = {
  job: JOB,
  step: "Hand over the costs",
  word: "night-watch-costs",
  file: COSTS.file,
};
const DAY_MS = 24 * 60 * 60_000;

interface WorkflowRun {
  id: number;
  path: string;
  head_branch: string;
  created_at: string;
  repository: { id: number };
  head_repository: { id: number } | null;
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

function readLast(options: CostOptions): string {
  const { repository, runId, attempt, isFirst, now = new Date(), api = askGitHub } = options;
  const ask = <T>(path: string): T => askJson<T>(api, repository, path);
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
    const text = readOwn(api, repository, { artifact: record, jobs, origin: ORIGIN });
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
