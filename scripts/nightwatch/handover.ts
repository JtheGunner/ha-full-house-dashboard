import { createHash } from "node:crypto";
import { lstatSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Every job of a run on GitHub can replace what another one left for the next, also a job that runs code
 * of others. So a job seals its folder and tells GitHub the seal itself, which no other job can change,
 * and whoever reads the folder compares.
 */
const HANDED_OVER = /^([^/]+\.(json|patch)|.+\.png)$/;

function filesIn(folder: string, below = ""): string[] {
  return readdirSync(join(folder, below))
    .flatMap((name) => {
      const path = below ? `${below}/${name}` : name;
      const found = lstatSync(join(folder, path));
      if (found.isDirectory()) return filesIn(folder, path);
      if (!HANDED_OVER.test(path)) return [];
      if (!found.isFile()) throw new Error(`${path} is no plain file`);
      return [path];
    })
    .sort();
}

/** One hash for all files of a folder that are handed over, with their names. */
export function sealOf(folder: string): string {
  const all = filesIn(folder).map((path) => [
    path,
    createHash("sha256")
      .update(readFileSync(join(folder, path)))
      .digest("hex"),
  ]);
  return createHash("sha256").update(JSON.stringify(all)).digest("hex");
}

export function requireSeal(folder: string, seal: string): void {
  if (sealOf(folder) !== seal) throw new Error(`${folder} is not what the job before left`);
}
