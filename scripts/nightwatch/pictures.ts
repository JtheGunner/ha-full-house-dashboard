import { lstatSync, readFileSync, realpathSync } from "node:fs";
import { sep } from "node:path";
import type { Verdict } from "./types.ts";
import type { Git } from "./worktrees.ts";

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MOST_BYTES = 3 * 1024 * 1024;
const MOST_PICTURES = 12;
const AUTHOR = ["-c", "user.name=Night watch", "-c", "user.email=night-watch@localhost"];

/**
 * Stores the pictures of what broke as a commit of its own, without any history and without touching a
 * branch, so that a pull request can show them. They come from a job that ran code of others: only
 * plain PNG files from that one folder are taken. Gives back the commit and where each picture is in it.
 */
export async function storePictures(
  git: Git,
  { reasons }: Pick<Verdict, "reasons">,
  folder: string,
): Promise<{ commit: string; names: Map<string, string> } | undefined> {
  const names = new Map<string, string>();
  const entries: string[] = [];
  // In pairs: one alone shows nothing.
  for (const { pictures } of reasons) {
    if (!pictures || names.size + 2 > MOST_PICTURES) continue;
    const both = [pictures.before, pictures.after];
    if (!both.every((path) => isPicture(path, folder))) continue;
    for (const path of both) {
      if (names.has(path)) continue;
      const name = `${names.size + 1}.png`;
      const blob = (await git("hash-object", "-w", "--no-filters", "--", path)).trim();
      names.set(path, name);
      entries.push(blob, name);
    }
  }
  if (!names.size) return undefined;
  const index: string[] = [];
  for (let at = 0; at < entries.length; at += 2)
    index.push("--cacheinfo", `100644,${entries[at]},${entries[at + 1]}`);
  await git("read-tree", "--empty");
  await git("update-index", "--add", ...index);
  const tree = (await git("write-tree")).trim();
  const message = ["-m", "docs: Show what the night watch saw"];
  return { commit: (await git(...AUTHOR, "commit-tree", ...message, tree)).trim(), names };
}

function isPicture(path: string, folder: string): boolean {
  try {
    const found = lstatSync(path);
    const isInside = realpathSync(path).startsWith(realpathSync(folder) + sep);
    if (!isInside || !found.isFile() || found.size > MOST_BYTES) return false;
    return readFileSync(path).subarray(0, PNG.length).equals(PNG);
  } catch {
    // Named, but not there.
    return false;
  }
}
