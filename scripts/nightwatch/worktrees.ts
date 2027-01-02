import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { outputOf, plainEnvironment, type Run } from "./command.ts";
import { copyFolder } from "./confined-run.ts";
import type { ChangedFile } from "./guard.ts";

export type Git = (...args: string[]) => Promise<string>;
export interface Worktree {
  path: string;
  git: Git;
}

const PLAIN_FILE = "100644";
const ABSENT = "000000";
const SAFE = ["-c", "core.hooksPath=/dev/null"];

export const gitIn =
  (run: Run, repository: string): Git =>
  (...args) =>
    outputOf(run, ["git", "-C", repository, ...SAFE, ...args]);

/** The versions that always have to work: the one the tests run with and the lowest supported one. */
export async function supportedVersions(
  git: Git,
  base: string,
): Promise<[pinned: string, lowest: string]> {
  const pinned = await git("show", `${base}:test/e2e/home-assistant-version.txt`);
  const hacs = JSON.parse(await git("show", `${base}:hacs.json`)) as { homeassistant: string };
  return [pinned.trim(), hacs.homeassistant];
}

/** Every file of a commit. */
export const filesAt = async (git: Git, commit: string): Promise<Set<string>> =>
  new Set((await git("ls-tree", "-r", "--name-only", "-z", commit)).split("\0").filter(Boolean));

/** Every file that differs from `base`, those that were never added included. */
export async function changesSince(git: Git, base: string): Promise<ChangedFile[]> {
  await git("add", "--all");
  const raw = await git("diff", "--cached", "--raw", "--no-renames", "--no-abbrev", "-z", base);
  const parts = raw.split("\0").filter(Boolean);
  const changes: ChangedFile[] = [];
  for (let index = 0; index + 1 < parts.length; index += 2) {
    const [modeBefore, mode, before, after] = parts[index]!.slice(1).split(" ");
    const read = (fileMode: string, blob: string): Promise<string | undefined> =>
      [ABSENT, "160000"].includes(fileMode)
        ? Promise.resolve(undefined)
        : git("cat-file", "blob", blob);
    changes.push({
      path: parts[index + 1]!,
      before: await read(modeBefore!, before!),
      after: await read(mode!, after!),
      isPlain: mode === ABSENT || mode === PLAIN_FILE,
    });
  }
  return changes;
}

/** Everything that was added to the index since `base`, in a form that `git apply` reads. */
export const patchSince = (git: Git, base: string, ...paths: string[]): Promise<string> =>
  git("diff", "--cached", "--binary", "--full-index", "--no-renames", base, "--", ".", ...paths);

/** Worktrees of a repository, each with a copy of its packages of its own. */
export function worktreesOf(repository: string, folder: string, run: Run) {
  const git = gitIn(run, repository);
  const open = new Set<string>();
  const remove = async (path: string): Promise<void> => {
    // It may not be there yet.
    await run(["git", "-C", repository, "worktree", "remove", "--force", path]);
    rmSync(path, { recursive: true, force: true });
  };
  const addPackages = async (path: string): Promise<void> => {
    const lock = join(path, "package-lock.json");
    if (!existsSync(lock)) return;
    const packages = join(repository, "node_modules");
    const ownLock = join(repository, "package-lock.json");
    const isSame =
      existsSync(packages) &&
      existsSync(ownLock) &&
      readFileSync(lock, "utf8") === readFileSync(ownLock, "utf8");
    if (isSame) {
      await copyFolder(packages, join(path, "node_modules"), run);
      return;
    }
    const install = ["npm", "ci", "--ignore-scripts", "--no-audit", "--no-fund"];
    await outputOf(run, install, { folder: path, environment: plainEnvironment() });
  };
  return {
    async add(name: string, commit: string, hasPackages = true): Promise<Worktree> {
      const path = join(folder, name);
      await remove(path);
      mkdirSync(folder, { recursive: true });
      await git("worktree", "add", "--detach", "--force", path, commit);
      open.add(path);
      // Asked for now: later a file in the worktree could name another repository.
      const ask = ["git", "-C", path, "rev-parse", "--absolute-git-dir"];
      const gitFolder = (await outputOf(run, ask)).trim();
      // A file in that folder names the repository, whose settings can name programs. Whoever works in
      // the worktree may be able to write to it, so it has no say.
      const askCommon = ["rev-parse", "--path-format=absolute", "--git-common-dir"];
      const environment = { ...process.env, GIT_COMMON_DIR: (await git(...askCommon)).trim() };
      if (hasPackages) await addPackages(path);
      const place = [`--git-dir=${gitFolder}`, `--work-tree=${path}`];
      return {
        path,
        git: (...args) =>
          outputOf(run, ["git", ...SAFE, ...place, ...args], { folder: path, environment }),
      };
    },
    async removeAll(): Promise<void> {
      for (const path of open) await remove(path);
      open.clear();
    },
  };
}
