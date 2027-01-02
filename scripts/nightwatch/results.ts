import {
  askGitHub,
  askJson,
  PAGE,
  readOwn,
  type Api,
  type Artifact,
  type Job,
} from "./artifacts.ts";
import { readPartResult } from "./conclude.ts";
import type { PartResult } from "./stages.ts";

const PREFIX = "result-";

/**
 * The results of the parts in this run, each from the job that ran it. A part runs the repair, which can
 * lie about that part; it cannot speak for another one. What is missing, doubled, not understood or from
 * elsewhere is a problem, and then the repair does not pass.
 */
export function collectResults({
  repository,
  runId,
  attempt,
  parts,
  api = askGitHub,
}: {
  repository: string;
  runId: number;
  attempt: number;
  parts: string[];
  api?: Api;
}): { results: PartResult[]; problems: string[] } {
  // Jobs and files of both attempts would lie side by side.
  if (attempt !== 1) throw new Error("The results of a run that is repeated are not clear");
  const ask = <T>(what: string): T =>
    askJson<T>(api, repository, `runs/${runId}/${what}?per_page=${PAGE}`);
  const { jobs } = ask<{ jobs: Job[] }>("jobs");
  const { artifacts } = ask<{ artifacts: Artifact[] }>("artifacts");
  const left = artifacts.filter(({ name }) => name.startsWith(PREFIX));
  const results: PartResult[] = [];
  const problems = left
    .filter(({ name }) => !parts.includes(name.slice(PREFIX.length)))
    .map(({ name }) => `Nobody asked for ${name}`);
  for (const part of parts)
    try {
      const [artifact, ...more] = left.filter(({ name }) => name === PREFIX + part);
      if (!artifact || artifact.expired) throw new Error("It left no result");
      if (more.length || artifact.workflow_run?.id !== runId)
        throw new Error("It is not clear which result is its own");
      const job = `test (${part})`;
      if (jobs.find(({ name }) => name === job)?.conclusion !== "success")
        throw new Error("Its job did not end well");
      const step = "Hand over the result";
      const origin = { job, step, word: "night-watch-result", file: "result.json" };
      const result = readPartResult(readOwn(api, repository, { artifact, jobs, origin }));
      if (result.part !== part) throw new Error("Its result is about another part");
      results.push(result);
    } catch (error) {
      problems.push(`${part}: ${(error as Error).message}`);
    }
  return { results, problems };
}
