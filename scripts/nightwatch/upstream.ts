import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { outputOf, run as runCommand, type Run } from "./command.ts";
import type { Build, Cause, Difference } from "./types.ts";

export type Part = "core" | "frontend";
export type Commit = Cause["commits"][number];

/** The source of Home Assistant, which tells what the built files no longer do. */
export interface Upstream {
  /** Everything that came in between both builds, the newest first. */
  commits: (part: Part, from: Build, to: Build) => Promise<Commit[]>;
  patch: (commit: Commit) => Promise<string>;
}

const BRANCH = "dev";
const PATCHES_READ = 60;
/** Files that change nothing for a card. */
const BESIDE_THE_POINT = /(^|\/)(tests?|docs|translations|\.github|gallery|script)\/|\.(md|lock)$/;
/** Words that stand in every second difference. */
const COMMON = new Set([
  ...["home-assistant", "error", "test", "tests", "missing", "card", "cards", "button", "true"],
  ...[
    "false",
    "null",
    "undefined",
    "cannot",
    "read",
    "properties",
    "reading",
    "function",
    "expected",
  ],
  ...["received", "element", "visible", "timeout", "before", "after", "start", "started", "answer"],
  ...["home", "assistant", "view", "views", "dashboard", "browser", "page", "with", "from", "that"],
  ...[
    "this",
    "does",
    "https",
    "http",
    "time",
    "text",
    "color",
    "colour",
    "height",
    "width",
    "left",
  ],
  ...["not", "the", "and", "was", "has", "are", "its", "did", "any", "more", "there", "nothing"],
]);

/**
 * Words by which a commit can be recognized: names of elements, services, messages and properties that
 * the differences mention.
 */
export function partsNamedIn(differences: Difference[], ownPrefixes: string[] = []): string[] {
  const text = differences
    .map(({ where, before, after }) => `${where} ${before} ${after}`)
    .join(" ");
  const names = text.match(/[A-Za-z_][\w]*(?:[-./:][A-Za-z_][\w]*)*/g) ?? [];
  return [...new Set(names.flatMap((name) => [name, ...name.split(/[./:]/)]))].filter(
    (name) =>
      name.length > 2 &&
      !COMMON.has(name.toLowerCase()) &&
      !ownPrefixes.some((prefix) => name.startsWith(prefix)),
  );
}

/** Elements and messages of Home Assistant that stand in a built file. */
export function partsUsedIn(bundle: string): string[] {
  const elements =
    bundle.match(/\b(?:ha|hui|hass|home-assistant)-[a-z0-9]+(?:-[a-z0-9]+)*\b/g) ?? [];
  const messages = bundle.match(/(?<=type:\s*["'`])[a-z_]+\/[a-z_/]+/g) ?? [];
  return [...new Set([...elements, ...messages])];
}

const baseName = (file: string): string => file.replace(/^.*\//, "").replace(/\.\w+$/, "");

/** Sorts commits by how much they have to do with the parts, the likeliest first. */
export function rank(
  commits: Commit[],
  parts: { named: string[]; used: string[] },
  patches: ReadonlyMap<string, string> = new Map(),
): Commit[] {
  const used = new Set(parts.used);
  const score = ({ sha, title, files }: Commit): number => {
    const relevant = files.filter((file) => !BESIDE_THE_POINT.test(file));
    if (!relevant.length) return 0;
    const patch = patches.get(sha) ?? "";
    const changed = patch.split("\n").filter((line) => /^[+-](?![+-])/.test(line));
    let points = relevant.some((file) => used.has(baseName(file))) ? 3 : 0;
    for (const name of parts.named) {
      if (relevant.some((file) => baseName(file) === name)) points += 10;
      else if (relevant.some((file) => file.split("/").includes(name))) points += 4;
      if (title.toLowerCase().includes(name.toLowerCase())) points += 3;
      const gone = changed.filter((line) => line.startsWith("-") && line.includes(name)).length;
      const come = changed.filter((line) => line.startsWith("+") && line.includes(name)).length;
      // A name that is taken away or changed says more than one that is only used once more.
      points += gone > come ? 8 : gone ? 4 : come ? 1 : 0;
    }
    return points;
  };
  return commits
    .map((commit) => ({ commit, points: score(commit) }))
    .sort((one, other) => other.points - one.points)
    .map(({ commit, points }) => ({ ...commit, isLikely: points > 0 }));
}

/** Commits between both builds, those first that have to do with the differences. */
export async function likelyCommits(
  upstream: Upstream,
  part: Part,
  between: { from: Build; to: Build },
  parts: { named: string[]; used: string[] },
): Promise<Commit[]> {
  const commits = rank(await upstream.commits(part, between.from, between.to), parts);
  const patches = new Map<string, string>();
  for (const commit of commits.slice(0, PATCHES_READ))
    patches.set(commit.sha, await upstream.patch(commit));
  return rank(commits, parts, patches);
}

/** Day of a build that was made in a night, as `2027-01-01`. */
function dayOf(version: string): string | undefined {
  const [, year, month, day] = /^(\d{4})(\d{2})(\d{2})\.0\.dev/.exec(version) ?? [];
  return year && `${year}-${month}-${day}`;
}

/** Commits are read from clones in `cache`, without the content of files until it is needed. */
export function upstreamIn(cache: string, run: Run = runCommand): Upstream {
  const ready = new Map<Part, Promise<string>>();
  const nameOf = (part: Part): string => `home-assistant/${part}`;

  const prepare = async (part: Part): Promise<string> => {
    const folder = join(cache, part);
    const url = `https://github.com/${nameOf(part)}`;
    if (!existsSync(folder))
      await outputOf(run, [
        "git",
        "clone",
        "-q",
        "--filter=blob:none",
        "--no-checkout",
        url,
        folder,
      ]);
    else {
      const branch = `+refs/heads/${BRANCH}:refs/remotes/origin/${BRANCH}`;
      await outputOf(run, [
        "git",
        "-C",
        folder,
        "fetch",
        "-q",
        "--tags",
        "--force",
        "origin",
        branch,
      ]);
    }
    return folder;
  };
  const folderOf = (part: Part): Promise<string> => {
    const folder = ready.get(part) ?? prepare(part);
    ready.set(part, folder);
    return folder;
  };

  /** The commit a build was made from. Of a night only the day is known: then the hour is the widest. */
  const commitOf = async (part: Part, build: Build, isStart: boolean): Promise<string> => {
    const { version } = build[part];
    const known = part === "core" ? build.core.commit : undefined;
    if (known) return known;
    const night = dayOf(build.frontend.version);
    const day = part === "frontend" ? dayOf(version) : /dev/.test(version) ? night : undefined;
    if (!day) return `refs/tags/${version}`;
    const until = `${day}T${isStart ? "00:00" : "06:00"}:00Z`;
    const command = ["git", "-C", await folderOf(part), "rev-list", "-1", `--before=${until}`];
    return (await outputOf(run, [...command, `origin/${BRANCH}`])).trim();
  };

  return {
    async commits(part, from, to) {
      const folder = await folderOf(part);
      const range = `${await commitOf(part, from, true)}..${await commitOf(part, to, false)}`;
      const format = "--format=%x01%H%x02%s%x02";
      const log = ["log", "--no-merges", "--name-only", format, range];
      const text = await outputOf(run, ["git", "-C", folder, ...log]);
      return text
        .split("\u0001")
        .slice(1)
        .map((entry) => {
          const [sha = "", title = "", files = ""] = entry.split("\u0002");
          return {
            repository: nameOf(part),
            sha,
            title,
            files: files.trim().split("\n").filter(Boolean),
          };
        });
    },
    async patch({ repository, sha }) {
      const folder = await folderOf(repository.endsWith("core") ? "core" : "frontend");
      return outputOf(run, ["git", "-C", folder, "show", "--format=", "--no-color", sha]);
    },
  };
}

/** Folder of Home Assistant inside a Python environment. */
export function installedSource(environment: string): string | undefined {
  const libraries = join(environment, "lib");
  if (!existsSync(libraries)) return undefined;
  const python = readdirSync(libraries).find((name) => name.startsWith("python"));
  const source = join(libraries, python ?? "", "site-packages/homeassistant");
  return existsSync(source) ? source : undefined;
}

/** What differs in the installed core, for builds that no commit is known of. */
export async function installedDifference(
  from: Build,
  to: Build,
  run: Run = runCommand,
): Promise<string> {
  const [before, after] = [from, to].map(({ environment }) => installedSource(environment));
  if (!before || !after) return "";
  const { stdout } = await run(["diff", "-ru", "--exclude=__pycache__", before, after]);
  return stdout
    .split("\n")
    .filter((line) => !/^(Only in|Binary files|diff -ru)/.test(line))
    .join("\n")
    .replaceAll(before, "a/homeassistant")
    .replaceAll(after, "b/homeassistant");
}
