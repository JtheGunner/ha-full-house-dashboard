import { mkdirSync, realpathSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { run as runCommand, type Run } from "./command.ts";
import { hashOf, type Checked } from "./stages.ts";
import { gitIn, worktreesOf } from "./worktrees.ts";

export interface PublishOptions {
  repository: string;
  branch: string;
  /** Folder outside the repository for the worktree. */
  folder: string;
  run?: Run;
}

/**
 * The third stage: makes a commit on a branch from exactly the patch that was checked. It runs nothing
 * of it, neither a hook nor a build. Nothing is pushed here, see `openPullRequest`.
 */
export async function publish(checked: Checked, options: PublishOptions): Promise<string> {
  const { repository, branch, run = runCommand } = options;
  const { patch, sha256, tree, base, objections, title } = checked;
  if (objections.some(({ isForPerson }) => !isForPerson))
    throw new Error("A repair that was turned down is not published");
  if (!tree || hashOf(patch) !== sha256) throw new Error("This is not the patch that was checked");
  if (![base, tree].every((name) => /^[0-9a-f]{40,64}$/.test(name)))
    throw new Error("It is not clear what the patch was checked on");
  mkdirSync(options.folder, { recursive: true });
  const folder = realpathSync(options.folder);
  const worktrees = worktreesOf(repository, folder, run);
  try {
    const { git } = await worktrees.add("publish", base, false);
    const file = join(folder, "checked.patch");
    writeFileSync(file, patch);
    await git("apply", "--index", "--binary", file);
    if ((await git("write-tree")).trim() !== tree)
      throw new Error("The patch does not make the files that were checked");
    await git("commit", "--quiet", "--message", `fix: ${title}`);
    const commit = (await git("rev-parse", "HEAD")).trim();
    await gitIn(run, repository)("branch", "--force", branch, commit);
    return commit;
  } finally {
    await worktrees.removeAll();
  }
}
