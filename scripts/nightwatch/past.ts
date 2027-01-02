import {
  artifactOf,
  askGitHub,
  askJson,
  earlierRuns,
  PAGE,
  readOwn,
  type Api,
  type Artifact,
  type Job,
} from "./artifacts.ts";
import { isBuildId } from "./finding.ts";
import { isBeginning, isDecisive, RECORD } from "./report.ts";
import type { RecordedNight } from "./types.ts";

/**
 * What earlier runs on GitHub have recorded about their nights. A night ran the Home Assistant of others,
 * which could have written its record: it decides with what the next night is compared, and so against which
 * build a repair of that night is checked. Every Sunday the calendar decides instead, see `basesFor`.
 * Whatever is missing or not understood is left out and said, for without it the pinned release is taken.
 */
export const NIGHT = {
  artifact: "night",
  origin: {
    ...{ job: "watch", step: "Hand over the record", word: "night-watch-record" },
    file: RECORD,
  },
};
const DAY_MS = 24 * 60 * 60_000;
/** Long enough to find the last comparison with the pinned release, see `basesFor`. */
const DAYS = 8;
/** As many as GitHub keeps a record of: they expire after 90 days. */
const MOST_RUNS = 90;
/** For all of them together: GitHub can be slow, and the night has to go on with what is known by then. */
const MINUTES = 5;
const RESULTS = ["fine", "broken", "unclear"];
const TIME = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/;

export function readNight(source: string, now: Date): RecordedNight {
  const found = (JSON.parse(source) ?? {}) as Partial<Record<keyof RecordedNight, unknown>>;
  const { started, counts, isAlarm, result, builds } = found;
  const { before, after } = (builds ?? {}) as Record<"before" | "after", unknown>;
  const isKnown =
    typeof started === "string" &&
    TIME.test(started) &&
    Date.parse(started) <= now.getTime() &&
    [counts, isAlarm].every((one) => typeof one === "boolean") &&
    (result === undefined || RESULTS.includes(result as string)) &&
    [before, after].every((one) => one === undefined || isBuildId(one));
  if (!isKnown) throw new Error("its record is not understood");
  const night = { started, counts, isAlarm, result, builds: { before, after } } as RecordedNight;
  if (isDecisive(night) && !(before && after)) throw new Error("its record names no builds");
  return night;
}

export function earlierNights({
  repository,
  runId,
  now = new Date(),
  api = askGitHub,
  clock = Date.now,
}: {
  /** As in `owner/name`. */
  repository: string;
  /** The run that asks. */
  runId: number;
  now?: Date;
  api?: Api;
  clock?: () => number;
}): { nights: RecordedNight[]; notes: string[] } {
  const end = clock() + MINUTES * 60_000;
  const isTimeUp = (): boolean => clock() >= end;
  const limited: Api = (path) => {
    const left = end - clock();
    if (left <= 0) throw new Error("The time was up");
    return api(path, left);
  };
  const ask = <T>(path: string): T => askJson<T>(limited, repository, path);
  const nights: RecordedNight[] = [];
  const notes: string[] = [];
  const start = now.getTime() - DAYS * DAY_MS;
  try {
    const { earlier } = earlierRuns(ask, runId, start);
    const runs = earlier.slice(0, MOST_RUNS);
    for (const [index, run] of runs.entries()) {
      // The last one that decides has to say by itself whether a break is open. Otherwise an older one would
      // be forgotten, and the next build that has it taken for a good one.
      const first = nights.filter(isDecisive).at(-1);
      if (Date.parse(run.created_at) < start && first && isBeginning(first)) break;
      const stop = (): void => {
        const open =
          first && isBeginning(first)
            ? ""
            : ", and whether a break was open before them is not known";
        notes.push(
          `The time for the nights before was up after ${index} of ${runs.length} earlier runs${open}`,
        );
      };
      if (isTimeUp()) {
        stop();
        break;
      }
      try {
        const { artifacts } = ask<{ artifacts: Artifact[] }>(
          `runs/${run.id}/artifacts?name=${NIGHT.artifact}&per_page=${PAGE}`,
        );
        const artifact = artifactOf(run, artifacts, NIGHT.artifact);
        if (!artifact) throw new Error("it left no record");
        const { jobs } = ask<{ jobs: Job[] }>(`runs/${run.id}/jobs?per_page=${PAGE}`);
        const { origin } = NIGHT;
        nights.push(readNight(readOwn(limited, repository, { artifact, jobs, origin }), now));
      } catch (error) {
        // Then it is not the fault of this night.
        if (isTimeUp()) {
          stop();
          break;
        }
        notes.push(`The night of run ${run.id} is not known: ${(error as Error).message}`);
      }
    }
  } catch (error) {
    notes.push(`The nights before are not known: ${(error as Error).message}`);
  }
  return { nights: nights.reverse(), notes };
}
