import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { listBuilds, requireLastNightly } from "../builds.ts";
import { run } from "../command.ts";
import { readFinding } from "../finding.ts";
import { sealOf } from "../handover.ts";
import type { Finding } from "../stages.ts";
import { writeRecord } from "../report.ts";
import type { Build, Difference, NightRecord } from "../types.ts";
import { gitIn, supportedVersions } from "../worktrees.ts";

/**
 * A finding as `watch` would leave it, about a break that is none. Its builds are real, for the checks
 * install them: the repair, which changes nothing that can be seen, has to pass with each.
 */
const WEEK_MS = 7 * 24 * 60 * 60_000;
/** One pixel. */
const PICTURE =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
const REPOSITORY = fileURLToPath(new URL("../../../", import.meta.url));

const buildOf = (id: string): Build => ({
  ...{ id, environment: "/none" },
  ...{ core: { version: "0" }, frontend: { version: "0" } },
});

/** Writes it into the folder and gives back what the jobs after it are told. */
export function makeUp(folder: string, good: string, bad: string): { seal: string } {
  const pictures = join(folder, "pictures");
  mkdirSync(pictures, { recursive: true });
  const both = { before: join(pictures, "before.png"), after: join(pictures, "after.png") };
  for (const path of Object.values(both)) writeFileSync(path, Buffer.from(PICTURE, "base64"));
  const [before, after] = [buildOf(good), buildOf(bad)];
  const reason: Difference = {
    ...{ kind: "look", aspect: "gone", where: "a card that was made up for this trial" },
    ...{ before: "there", after: "gone", pictures: both },
  };
  const finding: Finding = {
    verdict: {
      comparison: { subject: "full-house-dashboard", before, after, differences: [reason] },
      ...{ result: "broken", reasons: [reason], explanation: "Made up: nothing is broken." },
    },
    cause: { lastGood: before, firstBad: after, commits: [], explanation: "Made up: a trial." },
  };
  const text = JSON.stringify(finding, null, 2);
  readFinding(text, pictures);
  writeFileSync(join(folder, "finding.json"), text);
  return { seal: sealOf(folder) };
}

/** The record of a night that found it. */
export const madeUpNight = (before: string, after: string, now = new Date()): NightRecord => ({
  ...{
    date: now.toISOString().slice(0, 10),
    started: now.toISOString(),
    builds: { before, after },
  },
  ...{ counts: true, isAlarm: true, result: "broken", explanation: "Made up: a trial." },
  ...{ steps: [], reasons: [], doubts: [], pictures: [], seconds: 0, dollars: 0 },
});

if (import.meta.main) {
  const [pinned] = await supportedVersions(gitIn(run, REPOSITORY), "HEAD");
  const last = requireLastNightly(await listBuilds(new Date(Date.now() - WEEK_MS)));
  const { seal } = makeUp(join(resolve(process.argv[2]!), "watch"), pinned!, last);
  writeRecord(resolve(process.argv[2]!), madeUpNight(pinned!, last));
  const { GITHUB_OUTPUT: output } = process.env;
  if (output) appendFileSync(output, `broken=true\nseal=${seal}\n`);
  console.log(`Made up a break between ${pinned} and ${last}`);
}
