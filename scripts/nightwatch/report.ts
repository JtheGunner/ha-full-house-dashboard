import { mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { asBlock, asCode } from "./pullRequest.ts";
import type { Difference, NightRecord, NightStep, RecordedNight, Verdict } from "./types.ts";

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

const isFine = ({ counts, isAlarm, result }: RecordedNight): boolean =>
  counts && !isAlarm && result === "fine";

/** Whether it says which build is good: a fine one is, and a break holds on to the one before it. */
export const isDecisive = (night: RecordedNight): boolean => night.isAlarm || isFine(night);

/** Sunday, in UTC. */
const PINNED_DAY = 0;
/** A week, but for the hours by which one start can be earlier than another. */
const WEEK_MS = 6.5 * 24 * 60 * 60_000;

const isNightly = (id: string): boolean => id.startsWith("nightly-");

/**
 * Whether it alone says if a break is open then. A night that is fine against a release does not, for the
 * release may have the break. On a Sunday a release is taken even while a break is open against another
 * build, so an alarm of that day does not say which build is good.
 */
export const isBeginning = (night: RecordedNight): boolean =>
  isDecisive(night) &&
  (isNightly(night.builds.before!) ||
    (night.isAlarm && new Date(night.started).getUTCDay() !== PINNED_DAY));

/**
 * The first release of the month before a nightly, to compare with when nothing better is left: releases
 * stay on PyPI, while GitHub deletes nightlies after about 90 days. It was out before that nightly, but
 * was never compared with it, so it can end a break only after the break was seen against it.
 */
function releaseBefore(nightly: string): string {
  const [, year, month] = /^nightly-(\d{4})(\d\d)/.exec(nightly)!.map(Number);
  return month === 1 ? `${year! - 1}.12.0` : `${year}.${month! - 1}.0`;
}

/** Whether a release is older than another one, by year, month and patch. */
function isBelow(release: string, other: string): boolean {
  const numbersOf = (id: string): number[] => id.split(".").map((part) => parseInt(part, 10));
  const [one, two] = [numbersOf(release), numbersOf(other)];
  const at = one.findIndex((part, index) => part !== two[index]);
  return at >= 0 && one[at]! < two[at]!;
}

/** The releases that always have to work. */
export interface SupportedReleases {
  /** The one that the tests run with. */
  pinned: string;
  /** The lowest one, see `hacs.json`. */
  lowest: string;
}

interface Known {
  /** Builds of nights that were fine, the newest first. */
  good: string[];
  /** What a break that is still open was first seen against. */
  open?: string;
  /** What nights were compared with before that break, and what it was seen against: none of them has it. */
  without: Set<string>;
}

/**
 * Goes through the nights. A break ends only with a night that is fine against a build without it: a release
 * that was pinned since may have the break itself, and nothing differs from that one.
 */
function knownFrom(nights: RecordedNight[]): Known {
  let good: string[] = [];
  let open: string | undefined;
  let without = new Set<string>();
  for (const { isAlarm, builds } of nights.filter(isDecisive)) {
    const [before, after] = [builds.before!, builds.after!];
    if (!isAlarm) {
      if (open && !without.has(before)) continue;
      open = undefined;
      good = [after, ...good];
      without.add(before);
    } else if (!open) {
      open = before;
      without.add(before);
    } else if (!isNightly(open) && isNightly(before)) {
      // What was first known of the break is a Sunday, on which it was compared with the pinned release.
      open = before;
      without = new Set([before]);
    } else if (isNightly(open) && before === releaseBefore(open)) {
      // Only now it is known that the break shows against it, so that a fine night can end it.
      without.add(before);
    }
  }
  return { good, without, ...(open && { open }) };
}

/**
 * The builds that the next night can be compared with, the best one first; the others are for when GitHub
 * no longer has it. `nights` are in their order, the oldest first.
 *
 * Usually it is the build of the last night that was fine, so that a break is looked for in one night and
 * not in weeks. Two rules keep a break from becoming the new normal:
 * - While one is open, the build from before it stays, until a night is fine with that one. A release that
 *   may have the break ends it only after the break was seen against it, and none is below the lowest
 *   version, with which the dashboard does not have to work.
 * - Every Sunday it is the pinned release, which shows what came in steps too small to be seen, or what a
 *   night did not say as it was. That is up to the calendar alone, for the Home Assistant of a night can
 *   write whatever it likes into its record. When nothing is known of a Sunday, the next night makes up
 *   for it.
 */
export function basesFor(
  nights: RecordedNight[],
  { pinned, lowest }: SupportedReleases,
  now: Date,
): string[] {
  if (!nights.some(isDecisive) || now.getUTCDay() === PINNED_DAY) return [pinned];
  const { good, open, without } = knownFrom(nights);
  if (open) {
    const older = good.includes(open) ? good.slice(good.indexOf(open)) : [];
    const releases = [...without].filter((id) => !isNightly(id)).reverse();
    const last = isNightly(open) ? [releaseBefore(open)] : [];
    const others = [...older, ...releases, ...last].filter(
      (id) => isNightly(id) || !isBelow(id, lowest),
    );
    return [...new Set([open, ...others])];
  }
  const isPinnedKnown = nights.some(
    ({ counts, builds, started }) =>
      counts && builds.before === pinned && now.getTime() - Date.parse(started) < WEEK_MS,
  );
  return isPinnedKnown ? [...new Set([...good, pinned])] : [pinned];
}

const DIFFERENCES_SHOWN = 50;
const OTHERS_SHOWN = 100;

const shorten = (lines: string[], limit: number): string[] =>
  lines.length > limit
    ? [...lines.slice(0, limit), `- ${lines.length - limit} more, see \`${RECORD}\`.`]
    : lines;

const durationOf = (seconds: number): string =>
  seconds < 90 ? `${Math.round(seconds)} seconds` : `${Math.round(seconds / 60)} minutes`;

/**
 * What the page of a run on GitHub shows about its night, in Markdown. The texts come from a job that ran
 * code of others, so they stand as code.
 */
export function describeNight(record: NightRecord | undefined): string {
  if (!record)
    return "## Night watch\n\n**This night does not count.** It left no record, so it ended before it began.\n";
  const { counts, gaps = [], result, builds, steps, tests, reasons, doubts, notes = [] } = record;
  const verdicts = {
    fine: "**Fine.** Nothing breaks.",
    broken: "**Broken.** Something no longer works.",
    unclear: doubts.length
      ? "**In doubt.** A person has to look: something may be broken. No repair was started."
      : "**Nothing is known.** The run itself failed.",
  };
  const section = (heading: string, lines: string[], limit = OTHERS_SHOWN): string[] =>
    lines.length ? [`### ${heading}`, shorten(lines, limit).join("\n")] : [];
  const asLines = (texts: string[]): string[] => texts.map((text) => `- ${asCode(text)}`);
  const describe = ({ where, before, after, pictures }: Difference): string =>
    [
      `- ${asCode(where)}: ${asCode(before)}, now ${asCode(after)}`,
      ...(pictures ? [`  - Pictures: ${asCode(pictures.before)}, ${asCode(pictures.after)}`] : []),
    ].join("\n");
  const show = (id: string | undefined): string => (id ? asCode(id) : "none");
  return `${[
    "## Night watch",
    ...(result ? [verdicts[result]] : []),
    counts ? "This night counts." : "**This night does not count.**",
    ...section("Why it does not count", asLines(gaps)),
    ...(builds.after
      ? [`Compared: ${show(builds.before)}, which is known to work, with ${show(builds.after)}.`]
      : []),
    ...section("Breaks", reasons.map(describe), DIFFERENCES_SHOWN),
    ...section("Doubts", doubts.map(describe), DIFFERENCES_SHOWN),
    ...(reasons.length + doubts.length
      ? ["The pictures are in the artifact `watch` of this run, without `watch/` in front."]
      : []),
    "### Steps",
    [
      "| Step | State | Duration |",
      "| --- | --- | --- |",
      ...steps.map(
        ({ name, state, seconds }) =>
          `| ${asCode(name)} | ${asCode(state)} | ${durationOf(seconds)} |`,
      ),
      `| Together | | ${durationOf(record.seconds)} |`,
    ].join("\n"),
    ...(tests ? [`${tests.passed} browser tests passed.`] : []),
    ...section("Browser tests that were repeated", asLines(tests?.repeated ?? [])),
    ...section("Browser tests that fail with both builds", asLines(record.failsWithBoth ?? [])),
    ...section("Home Assistant warns of", asLines(record.announced ?? [])),
    ...section("Notes", asLines(notes)),
    ...(record.explanation ? ["### In its own words", asBlock(record.explanation)] : []),
  ].join("\n\n")}\n`;
}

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
