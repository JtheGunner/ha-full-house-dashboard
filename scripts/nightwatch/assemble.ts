import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { commitIn, withWorktrees, type CheckOptions } from "./check.ts";
import { run as runCommand } from "./command.ts";
import { jobsWith } from "./confined-run.ts";
import { guard, OWN_FILES } from "./guard.ts";
import { confine } from "./sandbox.ts";
import {
  BASE,
  hashOf,
  lastLines,
  OWN_BUILD,
  type Assembled,
  type Finding,
  type Proposal,
} from "./stages.ts";
import { definesChecks } from "./tests-in-source.ts";
import { changesSince, filesAt, gitIn, patchSince, supportedVersions } from "./worktrees.ts";

const BUILD_SECONDS = 20 * 60;
const BROWSER_TEST = /\.spec\.[cm]?[jt]s$/;

/** Files around the tests that decide what a check means. Tests themselves are restored anyway. */
const isSetupOfChecks = (path: string, source: string): boolean =>
  /(^|\/)(tests?|e2e|dev)\//.test(path) &&
  /\.[cm]?[jt]sx?$/.test(path) &&
  !/\.(test|spec)\.[cm]?[jt]sx?$/.test(path) &&
  definesChecks(path, source);

/** Nothing is installed or shown here. */
export type AssembleOptions = Omit<CheckOptions, "install" | "compare" | "judge">;

/**
 * Makes the patch that is checked and handed over: what Claude changed, with the built file in it. It
 * runs neither Home Assistant nor the repair. The repair is only read, by git, by `guard` and by the
 * program that builds, which is set up as before the repair and runs in the sandbox all the same.
 */
export const assemble = (
  { verdict }: Finding,
  proposal: Pick<Proposal, "patch" | "description">,
  options: AssembleOptions,
): Promise<Assembled> =>
  withWorktrees(options, async (worktrees) => {
    const { subject, repository, base = BASE, browserTests = [] } = options;
    const { build = OWN_BUILD, allowed = OWN_FILES, run = runCommand } = options;
    const { after: bad } = verdict.comparison;
    const output = resolve(options.folder, "output");
    mkdirSync(output, { recursive: true });
    const git = gitIn(run, repository);
    const start = (await git("rev-parse", `${base}^{commit}`)).trim();
    const title = proposal.description?.title ?? `Work with Home Assistant ${bad.core.version}`;
    const result: Assembled = {
      ...{ ref: base, base: start, patch: "", sha256: hashOf(""), tree: "", title },
      ...{ objections: [], flags: [], files: [], versions: [], ownTests: [] },
      isComplete:
        browserTests !== false &&
        !browserTests.length &&
        (options.hasUnitTests ?? true) &&
        !options.checks &&
        !options.build &&
        !options.checkWith,
    };
    const turnDown = (texts: string[]): Assembled => ({
      ...result,
      objections: texts.map((text) => ({ text })),
    });
    if (!proposal.patch.trim()) return turnDown(["Nothing was changed"]);

    const final = await worktrees.add("final", start, false);
    const file = join(output, "proposal.patch");
    writeFileSync(file, proposal.patch);
    try {
      await final.git("apply", "--index", "--binary", "--3way", file);
    } catch (error) {
      return turnDown([`The change does not fit ${base}: ${(error as Error).message}`]);
    }
    // Before it is built: how that is done has to be as it was.
    const there = await filesAt(git, start);
    const first = guard(await changesSince(final.git, start), allowed, there);
    result.flags = first.flags;
    if (first.rejections.length) return turnDown(first.rejections);

    const bundle = relative(resolve(repository), resolve(subject.bundle));
    const building = await worktrees.add("building", await commitIn(final.git));
    const inSandbox = jobsWith(options.confine ?? confine, run);
    // In a copy, from which the bundle alone is taken.
    const notBuilt = await inSandbox(
      { source: building.path, command: () => build, seconds: BUILD_SECONDS },
      ({ code, stdout, stderr, place, take }) => {
        const name = `\`${build.join(" ")}\``;
        if (code !== 0) return `${name} fails:\n${lastLines(`${stdout}\n${stderr}`)}`;
        const isTaken = take(join(place.work, bundle), join(final.path, bundle));
        return isTaken ? undefined : `${name} did not write ${bundle}`;
      },
    );
    if (notBuilt) return turnDown([notBuilt]);

    // From here on nothing is added any more: what is checked is what is handed over.
    const changes = await changesSince(final.git, start);
    const { rejections, flags } = guard(changes, allowed, there);
    result.flags = flags;
    if (rejections.length) return turnDown(rejections);
    const patch = await patchSince(final.git, start);
    const others = options.checkWith ?? (await supportedVersions(git, start));
    return {
      ...result,
      ...{ patch, sha256: hashOf(patch), tree: (await final.git("write-tree")).trim() },
      files: changes.map(({ path }) => path),
      versions: [...new Set([bad.id, ...others])],
      ownTests: changes
        .filter(({ path, after }) => BROWSER_TEST.test(path) && after !== undefined)
        .map(({ path }) => path),
      objections: changes
        .filter(({ path, before, after }) =>
          [before, after].some((source) => source !== undefined && isSetupOfChecks(path, source)),
        )
        .map(({ path }) => ({
          text: `${path} says what \`test\` or \`expect\` do, which only a person may change`,
          isForPerson: true,
        })),
    };
  });
