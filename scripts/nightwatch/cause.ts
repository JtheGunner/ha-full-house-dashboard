import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { hasFailed } from "./judge.ts";
import type { Finding } from "./stages.ts";
import type { Build, Cause, Comparison, Difference, Subject, Verdict } from "./types.ts";
import {
  installedDifference,
  likelyCommits,
  partsNamedIn,
  partsUsedIn,
  type Commit,
  type Part,
  type Upstream,
} from "./upstream.ts";

export interface CauseSteps {
  install: (id: string) => Promise<Build>;
  compare: (subject: Subject, before: Build, after: Build, folder: string) => Promise<Comparison>;
  judge: (comparison: Comparison) => Verdict | Promise<Verdict>;
  subject: Subject;
  /** Where pictures and logs of the builds in between go. */
  folder: string;
  upstream: Upstream;
  /** Ids of the builds between both, the oldest first. Without it, every night in between. */
  between?: (good: Build, bad: Build) => Promise<string[]>;
  /** What differs in the installed files, for builds without commits. */
  difference?: (good: Build, bad: Build) => Promise<string>;
  /** After this time the whole search ends, and what is known by then is the answer. */
  seconds?: number;
}

/** The job `watch` on GitHub, which ends every job after 360. Everything before the search can take 340. */
export const WATCH_MINUTES = 355;
/** What the job needs before its stage starts, and to hand over what was found. */
const MINUTES_AROUND = 20;
const SEARCH_MINUTES = 60;

/** How long the search may take when the stage has run for so long: an hour, or what is left of the job. */
export const searchSeconds = (elapsed: number): number =>
  Math.max(0, Math.min(SEARCH_MINUTES * 60, (WATCH_MINUTES - MINUTES_AROUND) * 60 - elapsed));

/** Characters of the changes of Home Assistant that are handed on. */
const DIFF_LIMIT = 60_000;
const COMMITS_WITH_DIFF = 5;
const COMMITS_KEPT = 20;
const DAY_MS = 24 * 3_600_000;

const keyOf = ({ kind, where }: Difference): string => `${kind} ${where}`;

/** `20261230` for the frontend of a night, `20261125.5` for a released one. */
const frontendId = ({ frontend }: Build): string => frontend.version.replace(/\.0\.dev\d*$/, "");
const coreId = ({ id }: Build): string => id.replace(/\+frontend-.*$/, "");

/** Core of one build with the frontend of the other. */
export const mixedId = (core: Build, frontend: Build): string =>
  `${coreId(core)}+frontend-${frontendId(frontend)}`;

const dayIn = (text: string): number | undefined => {
  const [, year, month, day] = /(20\d{2})(\d{2})(\d{2})/.exec(text) ?? [];
  return year ? Date.UTC(Number(year), Number(month) - 1, Number(day)) : undefined;
};

/** Every night after the one build and before the other, as ids. */
export function nightsBetween(good: Build, bad: Build): string[] {
  // A release has the day of its frontend, and its core was split off from the nights about then.
  const first = dayIn(good.id) ?? dayIn(good.frontend.version);
  const last = dayIn(bad.id) ?? dayIn(bad.frontend.version);
  if (first === undefined || last === undefined) return [];
  const nights: string[] = [];
  for (let day = first + DAY_MS; day < last; day += DAY_MS)
    nights.push(`nightly-${new Date(day).toISOString().slice(0, 10).replaceAll("-", "")}`);
  return nights;
}

/** `late`: the time was up. */
type Result = "good" | "bad" | "unclear" | "late";

/**
 * Halves a list whose first entry works and whose last one does not. One that cannot be judged, such
 * as a night without a build, is skipped for the next one that can. Returns the last good and the first
 * bad place, which are further apart when nothing between them could be judged or the time was up.
 */
export async function halve(
  length: number,
  test: (index: number) => Promise<Result>,
): Promise<{ good: number; bad: number }> {
  let [good, bad] = [0, length - 1];
  const unclear = new Set<number>();
  for (;;) {
    const middle = (good + bad) / 2;
    const open = Array.from({ length: bad - good - 1 }, (_, index) => good + 1 + index)
      .filter((index) => !unclear.has(index))
      .sort((one, other) => Math.abs(one - middle) - Math.abs(other - middle));
    const [next] = open;
    if (next === undefined) return { good, bad };
    const result = await test(next);
    if (result === "late") return { good, bad };
    if (result === "good") good = next;
    else if (result === "bad") bad = next;
    else unclear.add(next);
  }
}

/** Cuts long changes, and says so. */
function shorten(text: string, limit: number): string {
  return text.length <= limit
    ? text
    : `${text.slice(0, limit)}\n[... ${text.length - limit} more characters]`;
}

async function differenceOf(
  commits: Commit[],
  ends: { good: Build; bad: Build },
  steps: CauseSteps,
): Promise<string> {
  const likely = commits.filter(({ isLikely }) => isLikely);
  if (!likely.length) {
    // Whatever changed is in what is installed, also when no commit points to it.
    const difference = await (steps.difference ?? installedDifference)(ends.good, ends.bad);
    if (difference || !commits.length) return shorten(difference, DIFF_LIMIT);
  }
  const top = (likely.length ? likely : commits).slice(0, COMMITS_WITH_DIFF);
  const patches: string[] = [];
  for (const commit of top) {
    const patch = shorten(await steps.upstream.patch(commit), DIFF_LIMIT / top.length);
    patches.push(`${commit.repository}@${commit.sha} ${commit.title}\n${patch}`);
  }
  return patches.join("\n\n");
}

interface Clock {
  isLate: () => boolean;
  /** Nobody waits for the work any more when the time is up. */
  inTime: <T>(work: () => Promise<T>, late: T) => Promise<T>;
  stop: () => void;
}

/** One deadline for all that is done with it, or none. */
function clockFor(seconds?: number): Clock {
  let isLate = false;
  let timer: NodeJS.Timeout | undefined;
  const timeIsUp = new Promise<void>((resolve) => {
    if (seconds === undefined) return;
    timer = setTimeout(() => {
      isLate = true;
      resolve();
    }, seconds * 1000);
  });
  return {
    isLate: () => isLate,
    async inTime(work, late) {
      if (isLate) return late;
      const working = work();
      working.catch(() => undefined);
      return Promise.race([working, timeIsUp.then(() => late)]);
    },
    stop: () => clearTimeout(timer),
  };
}

/**
 * Finds what changed in Home Assistant: first whether the core or the frontend did it, then between
 * which builds, then which commits of these have to do with what is broken.
 */
export async function findCause(verdict: Verdict, given: CauseSteps): Promise<Cause> {
  const clock = clockFor(given.seconds);
  try {
    return await searchWith(clock, verdict, given);
  } finally {
    clock.stop();
  }
}

async function searchWith(
  { isLate, inTime }: Clock,
  verdict: Verdict,
  given: CauseSteps,
): Promise<Cause> {
  const { before: knownGood, after: knownBad } = verdict.comparison;
  const reasons = new Set(verdict.reasons.map(keyOf));
  const builds = new Map<string, Build>([
    [knownGood.id, knownGood],
    [knownBad.id, knownBad],
  ]);
  const notes: string[] = [];

  // Nearly half an hour for each build, unless one of them was the break.
  const tests = verdict.reasons.filter(({ kind }) => kind === "test").map(({ where }) => where);
  const subject: Subject = {
    ...given.subject,
    hasBrowserTests: tests.length > 0,
    ...(tests.length > 0 && { onlyTests: tests }),
  };

  const { upstream, difference = installedDifference, between: listBetween } = given;
  const steps = {
    ...given,
    upstream: {
      commits: (...all) => inTime(() => upstream.commits(...all), []),
      patch: (commit) => inTime(() => upstream.patch(commit), ""),
    } satisfies Upstream,
    difference: (good: Build, bad: Build) => inTime(() => difference(good, bad), ""),
  };

  /** Whether the same is broken in this build. Another break does not count: it has another cause. */
  const look = async (id: string): Promise<Result> => {
    let build: Build;
    try {
      build = await steps.install(id);
    } catch (error) {
      notes.push(`${id} could not be installed: ${(error as Error).message.split("\n")[0]}`);
      return "unclear";
    }
    builds.set(id, build);
    const folder = join(steps.folder, id);
    const found = await steps.judge(await steps.compare(subject, knownGood, build, folder));
    if (hasFailed(found)) {
      notes.push(`${id} could not be judged`);
      return "unclear";
    }
    return found.reasons.some((reason) => reasons.has(keyOf(reason))) ? "bad" : "good";
  };

  const test = (id: string): Promise<Result> => inTime(() => look(id), "late");

  const isSameFrontend = knownGood.frontend.version === knownBad.frontend.version;
  // Every night of a month has the same version; only its commit tells it from the others.
  const isSameCore = /dev/.test(knownGood.core.version)
    ? knownGood.core.commit !== undefined && knownGood.core.commit === knownBad.core.commit
    : knownGood.core.version === knownBad.core.version;

  /** The half that is enough to break it; both when it takes the two together. */
  const findHalf = async (): Promise<Part | undefined> => {
    if (isSameFrontend) return "core";
    if (isSameCore) return "frontend";
    const frontend = await test(mixedId(knownGood, knownBad));
    if (frontend === "bad") return "frontend";
    const core = await test(mixedId(knownBad, knownGood));
    if (core === "bad") return "core";
    // One half works and the other could not be judged, or cannot run with its counterpart.
    if (frontend === "good" && core === "unclear") return "core";
    if (core === "good" && frontend === "unclear") return "frontend";
    return undefined;
  };
  const half = await findHalf();

  const isHalfLate = isLate();
  const between = await inTime(
    async () => (listBetween ?? nightsBetween)(knownGood, knownBad),
    [] as string[],
  );
  /** The other half stays the one that works, so that only one thing changes. */
  const idOf = (night: string): string => {
    const day = dayIn(night);
    if (isSameFrontend || isSameCore || !half || day === undefined) return night;
    if (half === "core") return `${night}+frontend-${frontendId(knownGood)}`;
    return `${coreId(knownGood)}+frontend-${night.replace("nightly-", "")}`;
  };
  const ids = [knownGood.id, ...between.map(idOf), knownBad.id];
  const ends = await halve(ids.length, (index) => test(ids[index]!));
  const good = builds.get(ids[ends.good]!)!;
  const bad = builds.get(ids[ends.bad]!)!;

  const { bundle } = steps.subject;
  const parts = {
    named: partsNamedIn(verdict.reasons, ["fh-"]),
    used: existsSync(bundle) ? partsUsedIn(readFileSync(bundle, "utf8")) : [],
  };
  const commits: Commit[] = [];
  for (const part of half ? [half] : (["frontend", "core"] as const)) {
    try {
      commits.push(
        ...(await likelyCommits(steps.upstream, part, { from: good, to: bad }, parts)).slice(
          0,
          COMMITS_KEPT,
        ),
      );
    } catch (error) {
      notes.push(`The commits of the ${part} could not be read: ${(error as Error).message}`);
    }
  }
  const diff = await differenceOf(commits, { good, bad }, steps);
  if (isLate()) notes.unshift("the time was up before the search had ended");

  const both = isHalfLate ? "The core or the frontend" : "The core and the frontend together";
  const what = half ? `The ${half}` : both;
  const span =
    ends.bad - ends.good > 1
      ? `, with ${ends.bad - ends.good - 1} builds between them not judged`
      : "";
  const nothing = commits.length
    ? ` None of the ${commits.length} commits names what is affected.`
    : " No commit is known for it.";
  const likeliest = commits[0]?.isLikely
    ? ` Of ${commits.length} commits the likeliest is ${commits[0].repository}@${commits[0].sha.slice(0, 10)}, "${commits[0].title}".`
    : nothing;
  return {
    lastGood: good,
    firstBad: bad,
    commits,
    diff,
    explanation:
      `${what} changed it: ${good.id} works, ${bad.id} does not${span}.${likeliest}` +
      (notes.length ? ` Notes: ${[...new Set(notes)].join("; ")}.` : ""),
  };
}

/**
 * Writes a break down before its cause is looked for, and again with the cause. So it is not lost when
 * the search fails or the job is ended. Gives back why the search failed, if it did.
 */
export async function findingWithCause(
  verdict: Verdict,
  search: () => Promise<Cause>,
  write: (finding: Finding) => void,
): Promise<Error | undefined> {
  const { before: lastGood, after: firstBad } = verdict.comparison;
  const unknown = (why: string): Cause => ({ lastGood, firstBad, commits: [], explanation: why });
  write({ verdict, cause: unknown("The cause was not looked for yet") });
  let cause: Cause;
  let problem: Error | undefined;
  try {
    cause = await search();
  } catch (error) {
    problem = error as Error;
    cause = unknown(`The search for the cause failed: ${problem.message}`);
  }
  write({ verdict, cause });
  return problem;
}
