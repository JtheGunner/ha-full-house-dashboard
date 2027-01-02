import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { differencesBetween, identityOf } from "./difference.ts";
import { installBuild } from "./builds.ts";
import { HAND_MADE } from "./hand-made.ts";
import { isBreak, isDoubt, judge } from "./judge.ts";
import { compareBrowserTests } from "./playwright-tests.ts";
import { record } from "./record.ts";
import { exitOnSignals } from "./stopping.ts";
import type { Recording } from "./recording.ts";
import type { Build, Comparison, Difference, Subject } from "./types.ts";

const REPOSITORY = fileURLToPath(new URL("../../", import.meta.url));

/** Our own dashboard, whose browser tests are run as well. Build it before. */
export const DASHBOARD: Subject = {
  name: "full-house-dashboard",
  bundle: fileURLToPath(new URL("../../dist/ha-full-house-dashboard.js", import.meta.url)),
  dashboard: { strategy: { type: "custom:full-house" } },
  handMade: HAND_MADE,
  hasBrowserTests: true,
};

interface Round {
  before: Recording;
  after: Recording;
  failures: string[];
  differences: Difference[];
}

/** Whether there was anything of the subject to see. */
const hasShown = ({ looks, around }: Recording): boolean =>
  Object.values(looks).some(({ items }) =>
    items.some(({ visible, painted }) => visible && painted),
  ) ||
  Object.entries(around).some(([screen, names]) =>
    names.some((name) => !looks[`${screen} at rest`]?.around.includes(name)),
  );

/**
 * Both builds at the same time, so that clock, sun and load are the same. A busy computer can have them
 * one after the other instead, with `NIGHT_WATCH_ONE_AT_A_TIME=1`.
 */
async function watchBoth(
  subject: Subject,
  builds: { before: Build; after: Build },
  folder: string,
  repaired: Subject,
): Promise<Round> {
  const recordBefore = record(subject, builds.before, join(folder, "before"));
  if (process.env.NIGHT_WATCH_ONE_AT_A_TIME) await recordBefore;
  const recordAfter = record(repaired, builds.after, join(folder, "after"));
  const [before, after] = await Promise.all([recordBefore, recordAfter]);
  writeFileSync(join(folder, "before", "recording.json"), JSON.stringify(before));
  writeFileSync(join(folder, "after", "recording.json"), JSON.stringify(after));
  const failures = [
    ...before.failures.map((failure) => `${builds.before.id}: ${failure}`),
    ...after.failures.map((failure) => `${builds.after.id}: ${failure}`),
  ];
  if (!failures.length && !hasShown(before))
    failures.push(`${builds.before.id}: nothing of ${subject.name} to see, so nothing to compare`);
  return {
    before,
    after,
    failures,
    differences: failures.length ? [] : differencesBetween(before, after),
  };
}

/** Two that succeed are needed for a break, and one may fail. */
const ROUNDS = ["first", "second", "third"];

const isSuspicious = (one: Difference): boolean => isBreak(one) || isDoubt(one);

async function compareTwice(
  subject: Subject,
  before: Build,
  after: Build,
  folder: string,
  repaired = subject,
): Promise<Comparison> {
  mkdirSync(folder, { recursive: true });
  const good: Round[] = [];
  const failed: Round[] = [];
  for (const name of ROUNDS) {
    const round = await watchBoth(subject, { before, after }, join(folder, name), repaired);
    (round.failures.length ? failed : good).push(round);
    const [first, second] = good;
    if (second || (first && !first.differences.some(isSuspicious)) || failed.length > 1) break;
  }
  const [first, second] = good;
  const isKnown = second !== undefined || (first && !first.differences.some(isSuspicious));
  const last = (isKnown ? undefined : failed.at(-1)) ?? second ?? first!;
  let differences = (isKnown && first?.differences) || [];
  if (first && second)
    // Also across the rounds: what one build shows now this way, now that way, is no difference.
    for (const [old, now] of [
      [second.before, second.after],
      [first.before, second.after],
      [second.before, first.after],
    ] as const) {
      const again = new Set(differencesBetween(old, now).map(identityOf));
      differences = differences.filter((difference) => again.has(identityOf(difference)));
    }
  const failures = isKnown ? [] : [...last.failures];
  let failsWithBoth: string[] = [];
  let ran: Comparison["tests"];
  if (subject.hasBrowserTests) {
    const builds = { before, after, subject: subject.name };
    const tests = await compareBrowserTests(REPOSITORY, builds, join(folder, "browser-tests"), {
      only: subject.onlyTests,
    });
    ({ failsWithBoth } = tests);
    differences = [...differences, ...tests.differences];
    failures.push(...tests.failures);
    ran = tests.tests;
  }
  const seen = { before: last.before.unseen, after: last.after.unseen };
  return {
    subject: subject.name,
    before,
    after,
    differences,
    failures,
    unseen: [...new Set([...seen.before, ...seen.after])],
    announced: last.after.announced,
    ...(failsWithBoth.length && { failsWithBoth }),
    ...(ran && { tests: ran }),
  };
}

/**
 * Shows the subject in two builds and notes what differs. What looks like a break, and a run that failed,
 * is watched again from the start: only what is seen in two runs that did not fail counts. With `repaired`, that is what
 * the second build shows; it runs code of a repair, see `confinedCompare`.
 */
export async function compare(
  subject: Subject,
  before: Build,
  after: Build,
  folder: string,
  repaired = subject,
): Promise<Comparison> {
  // Whoever calls this may be stopped: Home Assistant, the browsers and the tests end as well.
  const takeBack = exitOnSignals();
  try {
    return await compareTwice(subject, before, after, folder, repaired);
  } finally {
    takeBack();
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [before, after, folder = "test-results/night-watch"] = process.argv.slice(2);
  if (!before || !after) throw new Error("Usage: watch.ts <build before> <build after> [folder]");
  const builds = [await installBuild(before), await installBuild(after)] as const;
  const verdict = judge(await compare(DASHBOARD, ...builds, folder));
  writeFileSync(join(folder, "verdict.json"), JSON.stringify(verdict, null, 2));
  console.log(`${verdict.result}: ${verdict.explanation}`);
  process.exitCode = { fine: 0, broken: 1, unclear: 2 }[verdict.result];
}
