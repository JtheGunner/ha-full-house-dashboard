import { mkdirSync, realpathSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { run as runCommand, type Run } from "./command.ts";
import { guard, type AllowedFiles } from "./guard.ts";
import { hashOf, type Checked } from "./stages.ts";
import { titleFor } from "./title.ts";
import { changesSince, filesAt, gitIn, worktreesOf } from "./worktrees.ts";

export interface PublishOptions {
  repository: string;
  branch: string;
  /** Folder outside the repository for the worktree. */
  folder: string;
  /** The patch that the stage before named, by a way other than its files. */
  sha256: string;
  allowed?: AllowedFiles;
  run?: Run;
}

/**
 * The third stage: makes a commit on a branch from exactly the patch that was checked. It runs nothing
 * of it, neither a hook nor a build, and looks itself at what the patch changes. Nothing is pushed here, see `openPullRequest`.
 */
export async function publish(checked: Checked, options: PublishOptions): Promise<string> {
  const { repository, branch, run = runCommand } = options;
  const { patch, sha256, tree, base, objections, title } = checked;
  if (objections.some(({ isForPerson }) => !isForPerson))
    throw new Error("A repair that was turned down is not published");
  if (!tree || hashOf(patch) !== sha256 || options.sha256 !== sha256)
    throw new Error("This is not the patch that was checked");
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
    const { rejections, flags } = guard(
      await changesSince(git, base),
      options.allowed,
      await filesAt(git, base),
    );
    if (rejections.length) throw new Error(`It may not change that: ${rejections.join("; ")}`);
    if (flags.some((flag) => !checked.flags.includes(flag)))
      throw new Error("It changes something that the check did not mention");
    const message = join(folder, "message.txt");
    writeFileSync(message, `${titleFor(title)}\n`);
    await git("commit", "--quiet", "--cleanup=whitespace", "--file", message);
    const commit = (await git("rev-parse", "HEAD")).trim();
    await gitIn(run, repository)("branch", "--force", branch, commit);
    return commit;
  } finally {
    await worktrees.removeAll();
  }
}
