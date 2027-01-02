import { readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { jobsWith, type RunJob } from "./confined-run.ts";
import type { Build, Comparison, Difference, Subject } from "./types.ts";

type Compare = (
  subject: Subject,
  before: Build,
  after: Build,
  folder: string,
  repaired?: Subject,
) => Promise<Comparison>;

const SELF = fileURLToPath(import.meta.url);
const REPOSITORY = resolve(dirname(SELF), "../..");
const SECONDS = 30 * 60;
const KINDS = new Set(["missing", "error", "test", "look", "reaction"]);

/** Reads what the run says it found. It ran code of a repair, so nothing about it is taken for granted. */
export function readDifferences(text: string | undefined): Difference[] {
  const list = JSON.parse(text ?? "null") as unknown;
  if (!Array.isArray(list)) throw new Error("The comparison left no result");
  return list.map((one: Partial<Record<keyof Difference, unknown>>) => {
    const { kind, where, before, after, pictures } = one;
    const areTexts = [where, before, after].every((value) => typeof value === "string");
    if (!areTexts || !KINDS.has(kind as string)) throw new Error("The comparison left no result");
    const both = pictures as Difference["pictures"];
    const arePictures = typeof both?.before === "string" && typeof both.after === "string";
    return {
      ...({ kind, where, before, after } as Difference),
      ...(arePictures && { pictures: { before: both!.before, after: both!.after } }),
    };
  });
}

/**
 * The `compare` of a module, such as `watch.ts`, as a program of its own in the sandbox: together with
 * the browser, Home Assistant and the repaired file that they show. Its pictures are copied to `folder`.
 */
export function confinedCompare(module: string, runJob: RunJob = jobsWith()): Compare {
  return (subject, before, after, folder, repaired) => {
    const bundles = [subject.bundle, ...(repaired ? [repaired.bundle] : [])];
    const order = Buffer.from(JSON.stringify({ subject, before, after, repaired })).toString(
      "base64",
    );
    return runJob(
      {
        readable: [
          ...[join(REPOSITORY, "scripts"), join(REPOSITORY, "test"), join(REPOSITORY, "dev")],
          ...[join(REPOSITORY, "node_modules"), join(REPOSITORY, "package.json")],
          dirname(resolve(module)),
          ...[before.environment, after.environment, ...bundles.map((bundle) => dirname(bundle))],
        ],
        command: ({ output }) => [process.execPath, SELF, resolve(module), output, order],
        seconds: SECONDS,
      },
      ({ code, stderr, place, read, take }) => {
        if (code !== 0) throw new Error(`The comparison failed: ${stderr.trim().slice(-2000)}`);
        const differences = readDifferences(read("differences.json"));
        const keep = (picture: string, name: string): string => {
          const to = join(folder, `${name}-${basename(picture)}`);
          const isTaken =
            /\.(png|jpe?g|webp)$/.test(picture) && take(resolve(place.output, picture), to);
          return isTaken ? to : "";
        };
        return {
          subject: subject.name,
          before,
          after,
          differences: differences.map(({ pictures, ...rest }, index) => {
            if (!pictures) return rest;
            const was = keep(pictures.before, `${index}-before`);
            const now = keep(pictures.after, `${index}-after`);
            return was && now ? { ...rest, pictures: { before: was, after: now } } : rest;
          }),
        };
      },
    );
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [module = "", output = "", order = ""] = process.argv.slice(2);
  const { compare } = (await import(pathToFileURL(module).href)) as { compare: Compare };
  const { subject, before, after, repaired } = JSON.parse(
    Buffer.from(order, "base64").toString("utf8"),
  ) as { subject: Subject; before: Build; after: Build; repaired?: Subject };
  const { differences } = await compare(subject, before, after, output, repaired);
  writeFileSync(join(output, "differences.json"), JSON.stringify(differences));
  // What the comparison left open does not keep it from ending.
  process.exit(readFileSync(join(output, "differences.json")).length ? 0 : 1);
}
