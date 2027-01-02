import {
  askGitHub,
  askJson,
  PAGE,
  readOwn,
  type Api,
  type Artifact,
  type Job,
} from "./artifacts.ts";
import { BudgetReached, readRecord, SAME_BREAK_MS } from "./budget.ts";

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
/** Nothing can be spent before this step: the proxy is the only one that has the key. */
const PROXY_STEP = "Start the proxy that has the key";
/** Every step of the job before that one, by the names that GitHub gives them. */
const STEPS_BEFORE =
  /^(Look whether there is a key|Run actions\/(checkout|setup-node|download-artifact)@[0-9a-f]{40}|Run npm ci --ignore-scripts|Install the sandbox|Install Claude Code|Fetch the sources and read what was spent|Keep what runs later out of reach|Give Claude a user of its own|Make up the word that the proxy asks for)$/;
export const isBeforeProxy = (name: string): boolean => STEPS_BEFORE.test(name);
/** GitHub's own steps around ours. The last one is there only when the list has come to its end. */
const FIRST_STEP = "Set up job";
const LAST_STEP = "Complete job";
const DAY_MS = 24 * 60 * 60_000;

interface WorkflowRun {
  id: number;
  path: string;
  status: string;
  head_branch: string;
  created_at: string;
  repository: { id: number };
  head_repository: { id: number } | null;
}

/**
 * Whether a job could not spend anything: it did not run, it was stopped before it had a computer, or its
 * proxy has never started. A list of steps without its end does not show that.
 */
function isFree({ conclusion, steps, runner_id: runner, runner_name: name }: Job): boolean {
  if (!conclusion) return false;
  if (conclusion === "skipped") return true;
  if (!steps) return false;
  // On a computer something may have run, even if GitHub lists no step.
  if (!steps.length) return (runner === null || runner === 0) && (name === null || name === "");
  const [start, ...more] = steps.filter(({ name }) => name === PROXY_STEP);
  if (start) return !more.length && Boolean(start.conclusion) && start.conclusion !== "success";
  const own = steps.filter(({ name }) => ![FIRST_STEP, LAST_STEP].includes(name));
  return (
    steps.some(({ name, conclusion: end }) => name === LAST_STEP && end) &&
    own.every(({ name }) => isBeforeProxy(name) || name.startsWith("Post Run "))
  );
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
  // So long a break is remembered, whatever month it is. A run may go on into the next day.
  const start = now.getTime() - SAME_BREAK_MS - DAY_MS;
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
    // Whatever was spent before does not count any more.
    if (!record && Date.parse(run.created_at) < start) return last ?? "";
    // Runs before the last record were looked at when that one was made.
    if (!record && last !== undefined) continue;
    // Of every attempt: when a run was repeated, the one before may have spent something.
    const { jobs, total_count: count } = ask<{ jobs: Job[]; total_count?: number }>(
      `runs/${run.id}/jobs?filter=all&per_page=${PAGE}`,
    );
    const own = jobs.filter(({ name }) => name === JOB);
    const spending = own.filter((job) => !isFree(job));
    if (!record) {
      const isAll = run.status === "completed" && count === jobs.length;
      if (isAll && !spending.length) continue;
      throw new Error(`Run ${run.id} may have spent something and left no record`);
    }
    const text = readOwn(api, repository, { artifact: record, jobs: spending, origin: ORIGIN });
    if (last === undefined) last = text;
    else if (last.startsWith(text)) return last;
    else throw new Error(`The last record does not go on from that of run ${run.id}`);
  }
  if (last !== undefined) return last;
  if (all.length >= PAGE) throw new Error("There are more runs than GitHub names at once");
  if (isFirst) return "";
  throw new Error(
    "No run has spent anything yet, and nobody said that this is the first one: tick first-run",
  );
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
