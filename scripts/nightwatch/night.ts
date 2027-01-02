import { mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { mayRepair } from "./evidence.ts";
import { findingWithCause } from "./cause.ts";
import { cleanTexts, readFinding } from "./finding.ts";
import { endsWithin, isTimeUp } from "./deadline.ts";
import {
  basesFor,
  newNight,
  readRecords,
  recordOf,
  summaryOf,
  writeRecord,
  type SupportedReleases,
} from "./report.ts";
import type { Finding } from "./stages.ts";
import type {
  Build,
  Cause,
  Comparison,
  NightRecord,
  NightStep,
  RecordedNight,
  Subject,
  Verdict,
} from "./types.ts";

/** What a night is made of. Tests put in their own. */
export interface NightTools {
  subject: Subject;
  /** Id of the build of last night. Fails when there is none: an older one proves nothing. */
  newest: () => Promise<string>;
  /** The pinned one is known to work: it is for the first night and once a week, see `basesFor`. */
  versions: () => Promise<SupportedReleases>;
  install: (id: string) => Promise<Build>;
  compare: (subject: Subject, before: Build, after: Build, folder: string) => Promise<Comparison>;
  judge: (comparison: Comparison) => Verdict;
  findCause: (verdict: Verdict, folder: string) => Promise<Cause>;
  now?: () => Date;
}

export interface NightOptions {
  /** Instead of the last build that was fine, and of the one of last night. */
  before?: string;
  after?: string;
  /**
   * The nights before, the oldest first, when they are kept elsewhere. Then `root` is the folder of this
   * night itself. Otherwise they are the other folders in it.
   */
  earlier?: RecordedNight[];
  /** What is to be written down as well, such as why one of them is not known. */
  notes?: string[];
  /** Milliseconds for both builds together, instead of `BUILDS_MINUTES`. */
  buildsWithin?: number;
}

/**
 * For finding and installing both builds, with every older one that is tried. The job has no time for
 * more, see the table in docs/night-watch.md.
 */
export const BUILDS_MINUTES = 20;

/**
 * Runs one night and writes its record into a folder of its own below `root`. It repairs nothing: of a
 * break it leaves `watch/finding.json`, where the repair looks for it (`stage.ts`).
 *
 * The record is written before the first step and after each one. Whatever ends the night, even the power,
 * it says how far it got, and that it does not count.
 */
export async function runNight(
  root: string,
  tools: NightTools,
  options: NightOptions = {},
): Promise<{ record: NightRecord; folder: string }> {
  const { now = () => new Date() } = tools;
  const started = now();
  const date = started.toISOString().slice(0, 10);
  const folder = options.earlier ? root : newNight(root, date);
  mkdirSync(join(folder, "watch"), { recursive: true });
  const names = ["builds", "compare", "judge", "browser tests", "cause"] as const;
  const steps: NightStep[] = names.map((name) => ({ name, state: "not reached", seconds: 0 }));
  const builds: NightRecord["builds"] = {};
  const notes: string[] = [...(options.notes ?? [])];
  let verdict: Verdict | undefined;

  const secondsSince = (time: Date): number =>
    Math.round((now().getTime() - time.getTime()) / 1000);
  const write = (): NightRecord => {
    // Watching costs nothing. What a repair costs is in its own record, see `budget.ts`.
    const spent = { seconds: secondsSince(started), dollars: 0 };
    const facts = { date, started: started.toISOString(), builds, steps, ...spent };
    const record = recordOf(folder, { ...facts, ...(notes.length && { notes }) }, verdict);
    writeRecord(folder, record);
    return record;
  };
  const run = async <T>(name: (typeof names)[number], act: () => Promise<T>): Promise<T> => {
    const step = steps.find((one) => one.name === name)!;
    const begin = now();
    step.state = "running";
    write();
    try {
      const result = await act();
      step.state = "done";
      return result;
    } catch (error) {
      step.state = "failed";
      step.problem = (error as Error).message;
      throw error;
    } finally {
      step.seconds = secondsSince(begin);
      write();
    }
  };
  const leaveOut = (name: (typeof names)[number]): void => {
    steps.splice(
      steps.findIndex((one) => one.name === name),
      1,
    );
  };

  /**
   * The newest good build that can still be had: GitHub deletes the ones of a night after a while. Without
   * any the night does not count, and a break stays open. All of it has one limit, see `BUILDS_MINUTES`.
   */
  const installGood = async (): Promise<Build> => {
    if (options.before) return tools.install(options.before);
    const versions = await tools.versions();
    let last: unknown;
    // The record of this night is there already, and says nothing yet.
    for (const id of basesFor(options.earlier ?? readRecords(root), versions, started)) {
      if (id === builds.after && id !== versions.pinned) continue;
      try {
        // GitHub may just have been silent for a moment.
        return await tools.install(id).catch((error: unknown) => {
          if (isTimeUp()) throw error;
          return tools.install(id);
        });
      } catch (error) {
        last = error;
        notes.push(`${id} was fine, but cannot be had: ${(error as Error).message}`);
        if (isTimeUp()) throw new Error("The time for both builds was up", { cause: error });
      }
    }
    throw new Error("No build without a break can be had to compare with", { cause: last });
  };

  try {
    const findBuilds = async (): Promise<{ before: Build; after: Build }> => {
      builds.after = options.after ?? (await tools.newest());
      const after = await tools.install(builds.after);
      const before = await installGood();
      builds.before = before.id;
      if (before.id === after.id) throw new Error(`${after.id} cannot be compared with itself`);
      return { before, after };
    };
    const { buildsWithin = BUILDS_MINUTES * 60_000 } = options;
    const { before, after } = await run("builds", () => endsWithin(buildsWithin, findBuilds));
    const comparison = await run("compare", () =>
      tools.compare(tools.subject, before, after, join(folder, "watch/pictures")),
    );
    verdict = await run("judge", () => {
      const found = tools.judge(comparison);
      writeFileSync(join(folder, "watch/verdict.json"), JSON.stringify(found, null, 2));
      return Promise.resolve(found);
    });
    if (!tools.subject.hasBrowserTests) leaveOut("browser tests");
    else
      await run("browser tests", () =>
        comparison.tests
          ? Promise.resolve()
          : Promise.reject(new Error("They did not run to their end")),
      );
    if (mayRepair(verdict).length) leaveOut("cause");
    else
      await run("cause", async () => {
        const leave = (finding: Finding): void => {
          const text = JSON.stringify(cleanTexts(finding), null, 2);
          // Better now than when the repair reads it.
          readFinding(text, join(folder, "watch/pictures"));
          writeFileSync(join(folder, "watch/finding.json"), text);
        };
        const problem = await findingWithCause(
          verdict!,
          () => tools.findCause(verdict!, join(folder, "work/cause")),
          leave,
        );
        // The repair can begin without it, but the night has not done all that it should.
        if (problem) throw problem;
      });
  } catch (error) {
    // The step says why already, unless it happened between two of them.
    if (!steps.some(({ state }) => state === "failed"))
      notes.push(`Ended by: ${(error as Error).message}`);
  }
  return { record: write(), folder };
}

/** 0: fine. 1: a break. 2: the night does not count. 3: a person has to look at a doubt. */
export function exitCodeOf({ counts, isAlarm, doubts }: NightRecord): number {
  if (isAlarm) return 1;
  if (!counts) return 2;
  return doubts.length ? 3 : 0;
}

/** Everything that runs here, loaded only when it is needed. */
export async function ownTools(work: string, seconds?: () => number): Promise<NightTools> {
  const { installBuild, listBuilds, requireLastNightly } = await import("./builds.ts");
  const { findCause } = await import("./cause.ts");
  const { run } = await import("./command.ts");
  const { judge } = await import("./judge.ts");
  const { upstreamIn } = await import("./upstream.ts");
  const { compare, DASHBOARD } = await import("./watch.ts");
  const { gitIn, supportedVersions } = await import("./worktrees.ts");
  const repository = fileURLToPath(new URL("../../", import.meta.url));
  const WEEK_MS = 7 * 24 * 60 * 60_000;
  return {
    ...{ subject: DASHBOARD, install: installBuild, compare, judge },
    newest: async () => requireLastNightly(await listBuilds(new Date(Date.now() - WEEK_MS))),
    versions: async () => {
      const [pinned, lowest] = await supportedVersions(gitIn(run, repository), "HEAD");
      return { pinned, lowest };
    },
    findCause: (verdict, folder) =>
      findCause(verdict, {
        ...{ install: installBuild, compare, judge, subject: DASHBOARD, folder },
        upstream: upstreamIn(join(work, "upstream")),
        seconds: seconds?.(),
      }),
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const { parseArgs } = await import("node:util");
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { before: { type: "string" }, after: { type: "string" } },
  });
  const cache = process.env.NIGHT_WATCH_CACHE || join(homedir(), ".cache/full-house-night-watch");
  const root = resolve(positionals[0] ?? join(cache, "nights"));
  const { record, folder } = await runNight(root, await ownTools(cache), values);
  const { counts, gaps = [], explanation, notes = [] } = record;
  console.log(explanation ?? "No verdict");
  for (const note of notes) console.log(note);
  if (!counts) console.log(`This night does not count:\n${gaps.join("\n")}`);
  const { counted, lost, alarms, doubtful } = summaryOf(readRecords(root));
  console.log(
    `${folder}\nUntil now: ${counted.length} nights that count, ${lost.length} that do not, ` +
      `${alarms.length} with an alarm, ${doubtful.length} to be looked at`,
  );
  process.exitCode = exitCodeOf(record);
}
