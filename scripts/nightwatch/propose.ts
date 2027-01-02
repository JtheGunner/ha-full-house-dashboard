import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, relative, resolve } from "node:path";
import { startBrowser } from "./playwright-tests.ts";
import { mayRepair } from "./evidence.ts";
import { withinBudget, type Budget } from "./budget.ts";
import { askClaude, type Answer, type Request } from "./claude.ts";
import { OWN_FILES } from "./guard.ts";
import { run as runCommand, type Run } from "./command.ts";
import { endLeftovers, type Confine } from "./sandbox.ts";
import {
  BASE,
  OWN_BUILD,
  OWN_CHECKS,
  type Finding,
  type Project,
  type Proposal,
} from "./stages.ts";
import { describeRejection, describeTask } from "./task.ts";
import { installedSource } from "./upstream.ts";
import type { Build } from "./types.ts";
import { gitIn, patchSince, worktreesOf } from "./worktrees.ts";

export interface ProposeOptions extends Project {
  /** Folder outside the repository for the worktrees. */
  folder: string;
  limits: { seconds: number; dollars: number };
  budget?: Budget;
  /** What was proposed before, and why it was turned down. */
  earlier?: { patch: string; reasons: string[] };
  /**
   * The Python source of the builds, for reading. Given where no build is installed, because none may
   * run there: then there are no browser tests for Claude either.
   */
  sources?: { build: Build; folder: string }[];
  /** No look at other branches, which may hold the solution. */
  isSealed?: boolean;
  model?: string;
  ask?: (request: Request) => Promise<Answer>;
  browser?: typeof startBrowser;
  confine?: Confine;
  run?: Run;
}

const MOST_MARKS = 50;

/** What a break is recognized by in the record of the costs: when it began, and each thing it breaks. */
export const marksOf = ({ verdict, cause }: Finding): string[] =>
  [
    `since ${cause.firstBad.id}`,
    ...verdict.reasons.map(({ kind, where }) => `${kind} ${where}`).slice(0, MOST_MARKS),
  ].map((text) => createHash("sha256").update(text).digest("hex").slice(0, 16));

/** The first stage: Claude works in a fresh worktree, and what it changed is taken as a patch. */
export async function propose(
  { verdict, cause }: Finding,
  options: ProposeOptions,
): Promise<Proposal> {
  const { repository, base = BASE, subject, earlier, limits } = options;
  // What cannot be started cannot be tested.
  const browserTests = options.sources ? false : (options.browserTests ?? []);
  const { build = OWN_BUILD, checks = OWN_CHECKS, isSealed = false, model } = options;
  const { ask = askClaude, browser = startBrowser, run = runCommand } = options;
  const obstacles = mayRepair(verdict);
  if (obstacles.length) throw new Error(`Nothing to repair: ${obstacles.join("; ")}`);
  const { before: good, after: bad } = verdict.comparison;
  mkdirSync(options.folder, { recursive: true });
  const folder = realpathSync(options.folder);
  const git = gitIn(run, repository);
  const start = (await git("rev-parse", `${base}^{commit}`)).trim();
  const worktrees = worktreesOf(repository, folder, run);
  let remote: Awaited<ReturnType<typeof startBrowser>>;
  try {
    const work = await worktrees.add("work", start);
    if (earlier?.patch.trim()) {
      const file = join(folder, "earlier.patch");
      // Git reads it from a file, for a patch can hold anything.
      writeFileSync(file, earlier.patch);
      await work.git("apply", "--index", "--binary", file);
    }
    const common = ["rev-parse", "--path-format=absolute", "--git-common-dir"];
    const commonGit = (await git(...common)).trim();
    const installedSources = (): { build: Build; folder: string }[] =>
      [good, bad].flatMap((build) => {
        const source = installedSource(build.environment);
        return source ? [{ build, folder: source }] : [];
      });
    const sources = options.sources ?? installedSources();
    const environments = options.sources ? [] : [bad.environment];
    const pictures = verdict.reasons.flatMap(({ pictures: both }) =>
      both ? [resolve(both.before, ".."), resolve(both.after, "..")] : [],
    );
    const rules = ["CLAUDE.md", "CONTRIBUTING.md"]
      .map((name) => join(work.path, name))
      .filter((file) => existsSync(file))
      .map((file) => readFileSync(file, "utf8"))
      .join("\n\n");
    if (browserTests !== false) {
      // Not the packages in the worktree: Claude can change those.
      const { path } = await worktrees.add("browser", start);
      remote = await browser(join(path, "node_modules"), options.confine);
    }
    const task = describeTask({
      verdict,
      cause,
      rules,
      sources,
      allowed: options.allowed ?? OWN_FILES,
      checks: [build, ...checks].map((command) => command.join(" ")),
      ...(browserTests !== false && {
        browserTests: "npx playwright test --project=desktop <file> -g <title>",
      }),
    });
    const request: Request = {
      prompt: earlier ? `${task}\n\n${describeRejection(earlier.reasons)}` : task,
      folder: work.path,
      readable: [...sources.map((source) => source.folder), ...new Set(pictures)],
      needed: [
        ...environments,
        // Not the folder above: it may hold a sign-in.
        join(homedir(), ".local/share/uv/python"),
        join(homedir(), "Library/Caches/ms-playwright"),
        join(homedir(), ".cache/ms-playwright"),
        ...(isSealed ? [] : [commonGit]),
      ],
      environment: {
        ...(environments.length > 0 && {
          HOME_ASSISTANT_ENVIRONMENT: bad.environment,
          HOME_ASSISTANT_VERSION: bad.id,
        }),
        ...(remote && { PW_TEST_CONNECT_WS_ENDPOINT: remote.url }),
      },
      limits,
      model,
    };
    const what = `${subject.name} with ${bad.id}`;
    const marks = marksOf({ verdict, cause });
    const most = limits.dollars;
    const answer = await withinBudget(options.budget, { most, what, marks }, () => ask(request));
    // Nothing that Claude started may still write while its changes are read.
    remote?.stop();
    remote = undefined;
    endLeftovers(work.path);
    await work.git("add", "--all");
    const bundle = relative(resolve(repository), resolve(subject.bundle));
    return {
      base: start,
      // The next stage builds it itself.
      patch: await patchSince(work.git, start, `:(exclude)${bundle}`),
      description: answer.description,
      seconds: answer.seconds,
      dollars: answer.dollars,
      models: answer.models,
      ...(answer.problem && { problem: answer.problem }),
    };
  } finally {
    remote?.stop();
    await worktrees.removeAll();
  }
}
