import { mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import type { Difference, NightRecord, NightStep, Verdict } from "./types.ts";

/** Reads and writes the record of each night. A night has a folder, `2027-01-02`, and keeps all in it. */
export const RECORD = "night.json";

/** Why a night does not count. Empty: it does. Only what ran to its end proves anything. */
export function gapsOf(steps: NightStep[], verdict?: Verdict): string[] {
  const gaps = steps
    .filter(({ state }) => state !== "done")
    .map(({ name, state, problem }) => `${name}: ${problem ?? state}`);
  const failures = verdict?.comparison.failures ?? [];
  return [
    ...(steps.length ? gaps : ["Nothing was run"]),
    ...(verdict ? failures : gaps.length ? [] : ["There is no verdict"]),
  ];
}

const picturesIn = (folder: string): string[] =>
  readdirSync(folder, { recursive: true, encoding: "utf8" })
    .filter((path) => path.endsWith(".png"))
    .sort();

const inside = (folder: string, { pictures, ...rest }: Difference): Difference => ({
  ...rest,
  ...(pictures && {
    pictures: {
      before: relative(folder, pictures.before),
      after: relative(folder, pictures.after),
    },
  }),
});

/** What is written down about a night, with paths inside its folder, so that it can be moved. */
export function recordOf(
  folder: string,
  night: Pick<NightRecord, "date" | "started" | "builds" | "steps" | "seconds" | "dollars"> & {
    notes?: string[];
  },
  verdict?: Verdict,
): NightRecord {
  const gaps = gapsOf(night.steps, verdict);
  const { reasons = [], doubts = [], comparison } = verdict ?? {};
  return {
    ...night,
    counts: !gaps.length,
    ...(gaps.length && { gaps }),
    ...(verdict && { result: verdict.result, explanation: verdict.explanation }),
    isAlarm: verdict?.result === "broken",
    reasons: reasons.map((difference) => inside(folder, difference)),
    doubts: doubts.map((difference) => inside(folder, difference)),
    ...(comparison?.unseen?.length && { unseen: comparison.unseen }),
    ...(comparison?.failsWithBoth?.length && { failsWithBoth: comparison.failsWithBoth }),
    ...(comparison?.announced?.length && { announced: comparison.announced }),
    ...(comparison?.tests && { tests: comparison.tests }),
    pictures: picturesIn(folder),
  };
}

/** In one go: who is stopped while writing leaves the record from before, not half a one. */
export function writeRecord(folder: string, record: NightRecord): void {
  const draft = join(folder, `${RECORD}.new`);
  writeFileSync(draft, `${JSON.stringify(record, null, 2)}\n`);
  renameSync(draft, join(folder, RECORD));
}

/** A folder for a run. Another one in the same night gets its own and hides nothing: `2027-01-02-2`. */
export function newNight(root: string, date: string): string {
  mkdirSync(root, { recursive: true });
  for (let run = 1; ; run += 1) {
    const folder = join(root, run === 1 ? date : `${date}-${run}`);
    try {
      mkdirSync(folder);
      return folder;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
    }
  }
}

/** All records, the oldest first. One that cannot be read fails, as a night would be missing. */
export function readRecords(root: string): NightRecord[] {
  const names = readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && /^\d{4}-\d{2}-\d{2}(?:-\d+)?$/.test(entry.name))
    .map(({ name }) => name);
  const records = names.map((name) => {
    try {
      return JSON.parse(readFileSync(join(root, name, RECORD), "utf8")) as NightRecord;
    } catch (error) {
      throw new Error(`The record of ${name} cannot be read`, { cause: error });
    }
  });
  return records.sort((one, other) => one.started.localeCompare(other.started));
}

/** The newest builds that were found to be fine in a night that counts, each once. */
export const goodBuilds = (records: NightRecord[]): string[] => [
  ...new Set(
    records
      .filter(({ counts, result, builds }) => counts && result === "fine" && builds.after)
      .map(({ builds }) => builds.after!)
      .reverse(),
  ),
];

export interface Summary {
  /** Nights with at least one run that counts. */
  counted: string[];
  /** Nights of which nothing is known, because no run got to its end. */
  lost: string[];
  alarms: string[];
  /** Nights in which something may have been missed. A person has to look. */
  doubtful: string[];
}

/** What can be said about a number of nights. Several runs of a night are one night. */
export function summaryOf(records: NightRecord[]): Summary {
  const nightsWith = (isMeant: (record: NightRecord) => boolean): string[] => [
    ...new Set(records.filter(isMeant).map(({ date }) => date)),
  ];
  const counted = nightsWith(({ counts }) => counts);
  return {
    counted,
    lost: nightsWith(() => true).filter((date) => !counted.includes(date)),
    // Also of a run that did not get to its end afterwards: nobody may overlook it.
    alarms: nightsWith(({ isAlarm }) => isAlarm),
    doubtful: nightsWith(({ doubts }) => doubts.length > 0),
  };
}
