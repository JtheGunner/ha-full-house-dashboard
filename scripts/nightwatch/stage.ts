import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { run } from "./command.ts";
import { load, save, type Checked, type Finding, type Project, type Proposal } from "./stages.ts";
import type { Build, Repair } from "./types.ts";
import { gitIn, supportedVersions } from "./worktrees.ts";

/**
 * Each stage as a job of its own, as in docs/night-watch-workflow.yaml. What a stage needs is loaded only
 * there.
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

/** Shows a text of others. GitHub would take a line that starts with two colons for an order. */
function say(text: string): void {
  for (const line of text.split(/\r\n|\r|\n/)) console.log(`| ${line.replaceAll("##[", "# #[")}`);
}

/** For the jobs after this one. */
function tell(name: string, value: string): void {
  if (!/^[\w-]*$/.test(value)) throw new Error(`${name} is not a simple value`);
  console.log(`${name}: ${value}`);
  const { GITHUB_OUTPUT: file } = process.env;
  if (file) appendFileSync(file, `${name}=${value}\n`);
}

/**
 * What each job leaves has a folder of its own, so that none can replace what another one left, and each
 * is read from nowhere else.
 */
const foldersIn = (root: string) => ({
  watch: join(root, "watch"),
  proposal: join(root, "proposal"),
  checked: join(root, "checked"),
  costs: join(root, "costs"),
  logs: [join(root, "propose.log"), join(root, "proxy.log")],
  /** Stays in the job. */
  work: join(root, "work"),
});
const findingIn = (root: string): Finding =>
  JSON.parse(readFileSync(join(foldersIn(root).watch, "finding.json"), "utf8")) as Finding;
const needed = (name: string): string => {
  const { [name]: value } = process.env;
  if (!value) throw new Error(`${name} is missing`);
  return value;
};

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

const STAGES: Record<string, (root: string) => Promise<void>> = {
  /** Looks at the last night. Only a break that was seen becomes a finding. */
  async watch(root) {
    const { installBuild, listBuilds, requireLastNightly } = await import("./builds.ts");
    const { compare, DASHBOARD } = await import("./watch.ts");
    const { judge } = await import("./judge.ts");
    const { mayRepair } = await import("./may-merge.ts");
    const { findCause } = await import("./cause.ts");
    const { upstreamIn } = await import("./upstream.ts");
    const { watch: folder, work } = foldersIn(root);
    mkdirSync(folder, { recursive: true });
    const since = new Date(Date.now() - 7 * 24 * 60 * 60_000);
    const [pinned] = await supportedVersions(git, "HEAD");
    const before = await installBuild(pinned!);
    const after = await installBuild(requireLastNightly(await listBuilds(since)));
    const verdict = judge(await compare(DASHBOARD, before, after, join(folder, "pictures")));
    writeFileSync(join(folder, "verdict.json"), JSON.stringify(verdict, null, 2));
    say(verdict.explanation);
    const isBroken = mayRepair(verdict).length === 0;
    if (isBroken) {
      const cause = await findCause(verdict, {
        ...{ install: installBuild, compare, judge, subject: DASHBOARD },
        ...{ folder: join(work, "cause"), upstream: upstreamIn(join(work, "upstream")) },
      });
      writeFileSync(join(folder, "finding.json"), JSON.stringify({ verdict, cause }, null, 2));
    }
    tell("result", verdict.result);
    tell("broken", String(isBroken));
    // Nobody may take a night that failed for a good one.
    if (verdict.result === "unclear") process.exitCode = 2;
  },

  /** Downloads what the next step needs, which then has no token any more. */
  async install(root) {
    const { installBuild } = await import("./builds.ts");
    await installed(findingIn(root));
    for (const id of await supportedVersions(git, "HEAD")) await installBuild(id);
  },

  /** Fetches what was spent until now. Ends the job when that is not certain. */
  async costs(root) {
    const { COSTS, costsSoFar } = await import("./costs.ts");
    const { costs: folder } = foldersIn(root);
    const record = costsSoFar({
      repository: needed("GITHUB_REPOSITORY"),
      runId: Number(needed("GITHUB_RUN_ID")),
      attempt: Number(needed("GITHUB_RUN_ATTEMPT")),
      isFirst: process.env.FIRST_RUN === "true",
    });
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, COSTS.file), record);
  },

  async propose(root) {
    const { propose } = await import("./propose.ts");
    const { COSTS } = await import("./costs.ts");
    const { proposal: folder, costs, work } = foldersIn(root);
    for (const name of ["NIGHT_WATCH_PROXY", "NIGHT_WATCH_PROXY_WORD"]) needed(name);
    const file = join(costs, COSTS.file);
    if (!existsSync(file)) throw new Error("What was spent is not known");
    const proposal = await propose(await installed(findingIn(root)), {
      ...(await project()),
      ...{ folder: join(work, "propose"), limits: LIMITS, budget: { file } },
    });
    save(folder, "proposal", proposal);
  },

  /** With the key, after everything that Claude started has ended: nothing that holds it may leave. */
  async scan(root) {
    const { hasKey } = await import("./key-scan.ts");
    const key = needed("ANTHROPIC_API_KEY");
    const { proposal, costs, logs } = foldersIn(root);
    const filesIn = (folder: string): string[] =>
      existsSync(folder) ? readdirSync(folder).map((name) => join(folder, name)) : [];
    const files = [
      ...filesIn(proposal),
      ...filesIn(costs),
      ...logs.filter((log) => existsSync(log)),
    ];
    for (const file of files) {
      const content = readFileSync(file);
      if (hasKey(content, key)) throw new Error("The key is in what would be handed on");
      // Packed by git, so that nothing can be found in it. No repair needs one.
      if (file.endsWith(".patch") && /^GIT binary patch$/m.test(content.toString("utf8")))
        throw new Error("The proposal holds a file that cannot be looked through");
    }
    for (const log of logs) if (existsSync(log)) say(readFileSync(log, "utf8"));
    console.log(`${files.length} files looked through`);
  },

  async check(root) {
    const { check } = await import("./check.ts");
    const { confinedCompare } = await import("./confined-compare.ts");
    const { installBuild } = await import("./builds.ts");
    const { judge } = await import("./judge.ts");
    const { proposal: from, checked: to, work } = foldersIn(root);
    const proposal = load<Proposal>(from, "proposal");
    const checked = await check(await installed(findingIn(root)), proposal, {
      ...(await project()),
      ...{ folder: join(work, "check"), install: installBuild },
      ...{ compare: confinedCompare(WATCH), judge },
    });
    save(to, "checked", checked);
    const { objections, sha256 } = checked;
    for (const { text } of objections) say(text);
    tell("usable", String(objections.every(({ isForPerson }) => isForPerson)));
    tell("sha256", sha256);
  },

  /** Opens a pull request. It says whether a person is needed, and merges nothing. */
  async publish(root) {
    const { publish } = await import("./publish.ts");
    const { mayMerge } = await import("./may-merge.ts");
    const { describePullRequest, openPullRequest } = await import("./pullRequest.ts");
    const folders = foldersIn(root);
    const { verdict, cause } = findingIn(root);
    const proposal = load<Proposal>(folders.proposal, "proposal");
    const checked = load<Checked>(folders.checked, "checked");
    const sha256 = needed("CHECKED_SHA256");
    const head = (await git("rev-parse", "HEAD")).trim();
    if (checked.base !== head) throw new Error("It was checked on another commit");
    const obstacles = mayMerge(verdict, checked, await supportedVersions(git, "HEAD"));
    const branch = `${BRANCH}-${sha256.slice(0, 10)}`;
    const folder = join(folders.work, "publish");
    const commit = await publish(checked, { repository: REPOSITORY, branch, folder, sha256 });
    const needsPerson = checked.objections.length > 0;
    const repair: Repair = {
      ...{ branch, commit, needsPerson },
      ...{ checkedWith: checked.checkedWith, flags: checked.flags },
      ...{ seconds: proposal.seconds, dollars: proposal.dollars },
      ...(proposal.description && { description: proposal.description }),
      ...(needsPerson && { rejected: checked.objections.map(({ text }) => text).join("\n") }),
    };
    const text = describePullRequest(verdict, cause, repair);
    const isDraft = obstacles.length > 0;
    say(await openPullRequest(REPOSITORY, branch, text, { isDraft }));
    say(isDraft ? `Needs a person:\n${obstacles.join("\n")}` : "Could be merged by itself");
  },
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [name = "", folder = ""] = process.argv.slice(2);
  const stage = Object.hasOwn(STAGES, name) ? STAGES[name] : undefined;
  if (!stage || !folder)
    throw new Error(`Usage: stage.ts <${Object.keys(STAGES).join("|")}> <folder>`);
  if (!existsSync(folder)) mkdirSync(folder, { recursive: true });
  try {
    await stage(resolve(folder));
  } catch (error) {
    // May quote what others wrote, too.
    say((error as Error).stack ?? String(error));
    process.exitCode = 1;
  }
}
