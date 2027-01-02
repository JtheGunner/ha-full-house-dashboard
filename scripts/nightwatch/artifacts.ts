import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Every job of a run can leave an artifact under any name, or replace that of another one. So a file
 * counts only when the job that should have made it says so: GitHub knows which step of it has uploaded
 * something, and the hash of the archive stands in the log of that job, which no other job can write to.
 */
export const PAGE = 100;
const LARGEST_FILE = 1024 * 1024;
/** One line of a log, without `m`: then `^` would also fit after what is no end of a line there. */
const NAMED =
  /^\uFEFF?\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z (night-watch-[a-z]+) ([0-9a-f]{64})\r?$/;

/** Asks GitHub and gives back what it answers, which may be a file. On request it waits no longer than that. */
export type Api = (path: string, milliseconds?: number) => Buffer;
export const askGitHub: Api = (path, milliseconds) => {
  const program = fileURLToPath(new URL("./github-answer.ts", import.meta.url));
  const { status, stdout, stderr, error } = spawnSync(process.execPath, [program, path], {
    maxBuffer: 64 * LARGEST_FILE,
    timeout: milliseconds,
  });
  if (status === 0) return stdout;
  const why = error?.message ?? String(stderr).trim().slice(0, 500);
  throw new Error(`GitHub does not answer ${path}: ${why}`);
};
export const askJson = <T>(api: Api, repository: string, path: string): T =>
  JSON.parse(api(`repos/${repository}/actions/${path}`).toString("utf8")) as T;

export interface Artifact {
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
export interface Job {
  id: number;
  name: string;
  conclusion: string | null;
  steps?: { name: string; conclusion: string | null }[];
  /** The computer it ran on: null, 0 or an empty name as long as it has none. */
  runner_id?: number | null;
  runner_name?: string | null;
}

export interface WorkflowRun {
  id: number;
  /** Counts the runs of the workflow on every branch, from 1. */
  run_number: number;
  path: string;
  status: string;
  head_branch: string;
  created_at: string;
  repository: { id: number };
  head_repository: { id: number } | null;
}
const WORKFLOW = ".github/workflows/night-watch.yaml";
const BRANCH = "main";
/** GitHub names no more than these, a thousand runs. */
const MOST_PAGES = 10;

/**
 * The runs of this workflow before this one, the newest first, at least back to a time. Of those, `earlier`
 * are the ones on the main branch: any other branch or copy could hold a workflow of anybody. A run that began
 * later knows more than this one, and nothing that this one could go on from.
 */
export function earlierRuns(
  ask: <T>(path: string) => T,
  runId: number,
  since: number,
): { earlier: WorkflowRun[]; all: WorkflowRun[]; isAll: boolean } {
  const named = new Map<number, WorkflowRun>();
  let isAll = false;
  for (let page = 1; page <= MOST_PAGES && !isAll; page += 1) {
    const { workflow_runs: runs } = ask<{ workflow_runs: WorkflowRun[] }>(
      `workflows/night-watch.yaml/runs?per_page=${PAGE}&page=${page}`,
    );
    // While it is asked, a new run can move one to the next page.
    for (const run of runs) named.set(run.id, run);
    isAll = runs.length < PAGE || runs.some((run) => Date.parse(run.created_at) < since);
  }
  const all = [...named.values()]
    .filter(({ id }) => id < runId)
    .sort((one, other) => other.id - one.id);
  const earlier = all.filter(
    (run) =>
      run.path.split("@")[0] === WORKFLOW &&
      run.head_branch === BRANCH &&
      run.head_repository?.id === run.repository.id,
  );
  return { earlier, all, isAll };
}

/** The artifact of that name which this run itself has left and GitHub still keeps. */
export const artifactOf = (
  run: WorkflowRun,
  artifacts: Artifact[],
  wanted: string,
): Artifact | undefined =>
  artifacts.find(
    ({ name, expired, workflow_run: from }) =>
      name === wanted &&
      !expired &&
      from?.id === run.id &&
      from.repository_id === run.repository.id &&
      from.head_repository_id === run.repository.id &&
      from.head_branch === BRANCH,
  );

/** Who has to have left a file, and how. */
export interface Origin {
  job: string;
  /** The step that uploads it. */
  step: string;
  /** What stands before the hash in the log. */
  word: string;
  file: string;
}

/** Only the one file, whatever else is in the archive or wherever it would go. */
function fileIn(archive: Buffer, name: string): string {
  const folder = mkdtempSync(join(tmpdir(), "night-watch-artifact-"));
  try {
    const file = join(folder, "artifact.zip");
    writeFileSync(file, archive);
    const { status, stdout } = spawnSync("unzip", ["-p", file, name], {
      encoding: "utf8",
      maxBuffer: LARGEST_FILE,
    });
    if (status !== 0) throw new Error(`${name} is not in its archive`);
    return stdout;
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

/** The file in an artifact. Throws unless exactly the one job that should have made it did. */
export function readOwn(
  api: Api,
  repository: string,
  { artifact, jobs, origin }: { artifact: Artifact; jobs: Job[]; origin: Origin },
): string {
  const { job: name, step, word, file } = origin;
  const [job, ...more] = jobs.filter((one) => one.name === name);
  const uploads = job?.steps?.filter((one) => one.name === step) ?? [];
  if (!job || more.length || uploads.length !== 1 || uploads[0]!.conclusion !== "success")
    throw new Error(`${artifact.name} is not from the job ${name}`);
  const log = api(`repos/${repository}/actions/jobs/${job.id}/logs`).toString("utf8");
  const named = log.split("\n").flatMap((line) => {
    const [, said, hash] = NAMED.exec(line) ?? [];
    return said === word && hash ? [hash] : [];
  });
  const [own, ...others] = new Set(named);
  const archive = api(`repos/${repository}/actions/artifacts/${artifact.id}/zip`);
  const hash = createHash("sha256").update(archive).digest("hex");
  if (others.length || own !== hash || artifact.digest !== `sha256:${hash}`)
    throw new Error(`${artifact.name} is not what the job ${name} left`);
  return fileIn(archive, file);
}
