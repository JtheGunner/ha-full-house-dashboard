import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { run } from "./command.ts";
import { load, save, type Checked, type Finding, type Project, type Proposal } from "./stages.ts";
import type { Build, Repair } from "./types.ts";
import { gitIn, supportedVersions } from "./worktrees.ts";

/**
 * Each stage as a job of its own, as in docs/night-watch-workflow.yaml. What a stage needs is loaded only
 * there: `publish` has the right to write and runs without a single installed package.
 */
const REPOSITORY = fileURLToPath(new URL("../../", import.meta.url));
const WATCH = fileURLToPath(new URL("./watch.ts", import.meta.url));
const LIMITS = { seconds: 40 * 60, dollars: 5 };
const BRANCH = "fix/night-watch";

const project = async (): Promise<Project> => {
  const { DASHBOARD } = await import("./watch.ts");
  return { subject: DASHBOARD, repository: REPOSITORY, base: "HEAD" };
};
const git = gitIn(run, REPOSITORY);

/** For the jobs after this one. */
function tell(name: string, value: string): void {
  console.log(`${name}: ${value}`);
  const { GITHUB_OUTPUT: file } = process.env;
  if (file) appendFileSync(file, `${name}=${value}\n`);
}

const findingIn = (folder: string): Finding =>
  JSON.parse(readFileSync(join(folder, "finding.json"), "utf8")) as Finding;

/** The builds of a finding on this computer: a job before had them on another one. */
async function installed({ verdict, cause }: Finding): Promise<Finding> {
  const { installBuild } = await import("./builds.ts");
  const here = ({ id }: Build): Promise<Build> => installBuild(id);
  const { comparison } = verdict;
  const [before, after] = [await here(comparison.before), await here(comparison.after)];
  const lastGood = await here(cause.lastGood);
  const firstBad = await here(cause.firstBad);
  return {
    verdict: { ...verdict, comparison: { ...comparison, before, after } },
    cause: { ...cause, lastGood, firstBad },
  };
}

const STAGES: Record<string, (folder: string) => Promise<void>> = {
  /** Looks at the last night. Only a break that was seen becomes a finding. */
  async watch(folder) {
    const { installBuild, listBuilds, requireLastNightly } = await import("./builds.ts");
    const { compare, DASHBOARD } = await import("./watch.ts");
    const { judge } = await import("./judge.ts");
    const { mayRepair } = await import("./may-merge.ts");
    const { findCause } = await import("./cause.ts");
    const { upstreamIn } = await import("./upstream.ts");
    const since = new Date(Date.now() - 7 * 24 * 60 * 60_000);
    const [pinned] = await supportedVersions(git, "HEAD");
    const before = await installBuild(pinned!);
    const after = await installBuild(requireLastNightly(await listBuilds(since)));
    const verdict = judge(await compare(DASHBOARD, before, after, join(folder, "watch")));
    writeFileSync(join(folder, "verdict.json"), JSON.stringify(verdict, null, 2));
    console.log(verdict.explanation);
    const isBroken = mayRepair(verdict).length === 0;
    if (isBroken) {
      const cause = await findCause(verdict, {
        ...{ install: installBuild, compare, judge, subject: DASHBOARD },
        ...{ folder: join(folder, "cause"), upstream: upstreamIn(join(folder, "../upstream")) },
      });
      writeFileSync(join(folder, "finding.json"), JSON.stringify({ verdict, cause }, null, 2));
    }
    tell("result", verdict.result);
    tell("broken", String(isBroken));
    // Nobody may take a night that failed for a good one.
    if (verdict.result === "unclear") process.exitCode = 2;
  },

  /** Downloads what the next step needs, which then has no token any more. */
  async install(folder) {
    const { installBuild } = await import("./builds.ts");
    await installed(findingIn(folder));
    for (const id of await supportedVersions(git, "HEAD")) await installBuild(id);
  },

  async propose(folder) {
    const { propose } = await import("./propose.ts");
    const { NIGHT_WATCH_RUNS: file } = process.env;
    if (!file) throw new Error("NIGHT_WATCH_RUNS has to name the record of all runs");
    const proposal = await propose(await installed(findingIn(folder)), {
      ...(await project()),
      ...{ folder: join(folder, "../propose"), limits: LIMITS, budget: { file } },
    });
    save(folder, "proposal", proposal);
  },

  async check(folder) {
    const { check } = await import("./check.ts");
    const { confinedCompare } = await import("./confined-compare.ts");
    const { installBuild } = await import("./builds.ts");
    const { judge } = await import("./judge.ts");
    const proposal = load<Proposal>(folder, "proposal");
    const checked = await check(await installed(findingIn(folder)), proposal, {
      ...(await project()),
      ...{ folder: join(folder, "../check"), install: installBuild },
      ...{ compare: confinedCompare(WATCH), judge },
    });
    save(folder, "checked", checked);
    const { objections } = checked;
    for (const { text } of objections) console.log(text);
    const isUsable = objections.every(({ isForPerson }) => isForPerson);
    tell("usable", String(isUsable));
  },

  /** Opens a pull request. It says whether a person is needed, and merges nothing. */
  async publish(folder) {
    const { publish } = await import("./publish.ts");
    const { mayMerge } = await import("./may-merge.ts");
    const { describePullRequest, openPullRequest } = await import("./pullRequest.ts");
    const { verdict, cause } = findingIn(folder);
    const proposal = load<Proposal>(folder, "proposal");
    const checked = load<Checked>(folder, "checked");
    const head = (await git("rev-parse", "HEAD")).trim();
    if (checked.base !== head) throw new Error("It was checked on another commit");
    const obstacles = mayMerge(verdict, checked, await supportedVersions(git, "HEAD"));
    const branch = `${BRANCH}-${checked.sha256.slice(0, 10)}`;
    const place = { repository: REPOSITORY, branch, folder: join(folder, "../publish") };
    const needsPerson = checked.objections.length > 0;
    const repair: Repair = {
      ...{ branch, commit: await publish(checked, place), needsPerson },
      ...{ checkedWith: checked.checkedWith, flags: checked.flags },
      ...{ seconds: proposal.seconds, dollars: proposal.dollars },
      ...(proposal.description && { description: proposal.description }),
      ...(needsPerson && { rejected: checked.objections.map(({ text }) => text).join("\n") }),
    };
    const text = describePullRequest(verdict, cause, repair);
    const isDraft = obstacles.length > 0;
    console.log(await openPullRequest(REPOSITORY, branch, text, { isDraft }));
    console.log(isDraft ? `Needs a person:\n${obstacles.join("\n")}` : "Could be merged by itself");
  },
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [name = "", folder = ""] = process.argv.slice(2);
  const stage = Object.hasOwn(STAGES, name) ? STAGES[name] : undefined;
  if (!stage || !folder)
    throw new Error(`Usage: stage.ts <${Object.keys(STAGES).join("|")}> <folder>`);
  if (!existsSync(folder)) mkdirSync(folder, { recursive: true });
  await stage(resolve(folder));
}
