import {
  askGitHub,
  askJson,
  PAGE,
  readOwn,
  type Api,
  type Artifact,
  type Job,
  type Origin,
} from "../artifacts.ts";
import { readRecord } from "../budget.ts";
import { COSTS } from "../costs.ts";
import { NIGHT, readNight } from "../past.ts";

/**
 * Reads the two records that the next night would read, from the logs and the files of this trial. Nothing
 * else tries that on GitHub before it matters: without them a break is paid for no more.
 */
export function problemsWithRecords({
  repository,
  runId,
  now = new Date(),
  api = askGitHub,
}: {
  repository: string;
  runId: number;
  now?: Date;
  api?: Api;
}): string[] {
  const ask = <T>(what: string): T =>
    askJson<T>(api, repository, `runs/${runId}/${what}?per_page=${PAGE}`);
  const { jobs } = ask<{ jobs: Job[] }>("jobs");
  const { artifacts } = ask<{ artifacts: Artifact[] }>("artifacts");
  const problemWith = (
    { artifact: wanted, origin }: { artifact: string; origin: Origin },
    read: (text: string) => void,
  ): string[] => {
    try {
      const [artifact, ...more] = artifacts.filter(({ name }) => name === wanted);
      if (!artifact || more.length) throw new Error("It is not there once");
      read(readOwn(api, repository, { artifact, jobs, origin }));
      return [];
    } catch (error) {
      return [`The record ${wanted} cannot be read: ${(error as Error).message}`];
    }
  };
  return [
    ...problemWith(NIGHT, (text) => readNight(text, now)),
    ...problemWith(COSTS, (text) => {
      if (!readRecord(text, now).length) throw new Error("It has no line about this run");
    }),
  ];
}
