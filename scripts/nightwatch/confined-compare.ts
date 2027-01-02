import { writeFileSync } from "node:fs";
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
const SECONDS = 60 * 60;
const PASSED_ON = ["NIGHT_WATCH_ONE_AT_A_TIME"];
const KINDS = new Set(["missing", "error", "test", "look", "reaction"]);
const NO_RESULT = "The comparison left no result that can be read";

const isText = (value: unknown): value is string => typeof value === "string";
const isNumber = (value: unknown): value is number => Number.isFinite(value);

function readTexts(value: unknown): string[] {
  if (!Array.isArray(value) || !value.every(isText)) throw new Error(NO_RESULT);
  return value;
}

function readDifference(value: unknown): Difference {
  const { kind, where, before, after, aspect, measured, pictures } = (value ?? {}) as Partial<
    Record<keyof Difference, unknown>
  >;
  const isKnown = isText(kind) && KINDS.has(kind) && (aspect === undefined || isText(aspect));
  if (!isKnown || ![where, before, after].every(isText)) throw new Error(NO_RESULT);
  const size = measured as Difference["measured"];
  if (size && !(isNumber(size.before) && isNumber(size.after))) throw new Error(NO_RESULT);
  const both = pictures as Difference["pictures"];
  const arePictures = isText(both?.before) && isText(both?.after);
  return {
    ...({ kind, where, before, after } as Difference),
    ...(aspect !== undefined && { aspect: aspect as Difference["aspect"] }),
    ...(size && { measured: { before: size.before, after: size.after } }),
    ...(arePictures && { pictures: { before: both!.before, after: both!.after } }),
  };
}

type Found = Pick<Comparison, "differences" | "failures" | "unseen" | "announced">;

/** Reads what the run says it found. It ran code of a repair, so nothing about it is taken for granted. */
export function readFound(text: string | undefined): Required<Found> {
  const found = JSON.parse(text ?? "null") as Record<keyof Found, unknown> | null;
  if (!found || !Array.isArray(found.differences)) throw new Error(NO_RESULT);
  return {
    differences: found.differences.map(readDifference),
    failures: readTexts(found.failures ?? []),
    unseen: readTexts(found.unseen ?? []),
    announced: readTexts(found.announced ?? []),
  };
}
/**
 * The `compare` of a module, such as `watch.ts`, as a program of its own in the sandbox: together with
 * the browser, Home Assistant and the repaired file that they show. Its pictures are copied to `folder`.
 * A run that breaks off is one that failed, which `judge` never takes for fine. The browser tests of the
 * subject are left out: `check` runs the original ones over the repair itself.
 */
export function confinedCompare(module: string, runJob: RunJob = jobsWith()): Compare {
  return (subject, before, after, folder, repaired) => {
    const bundles = [subject.bundle, ...(repaired ? [repaired.bundle] : [])];
    const shown = { ...subject, hasBrowserTests: false };
    const changed = repaired && { ...repaired, hasBrowserTests: false };
    const what = { subject: shown, before, after, repaired: changed };
    const order = Buffer.from(JSON.stringify(what)).toString("base64");
    return runJob(
      {
        readable: [
          ...[join(REPOSITORY, "scripts"), join(REPOSITORY, "test"), join(REPOSITORY, "dev")],
          ...[join(REPOSITORY, "node_modules"), join(REPOSITORY, "package.json")],
          dirname(resolve(module)),
          ...[before.environment, after.environment, ...bundles.map((bundle) => dirname(bundle))],
        ],
        command: ({ output }) => [process.execPath, SELF, resolve(module), output, order],
        environment: () => Object.fromEntries(PASSED_ON.map((name) => [name, process.env[name]])),
        seconds: SECONDS,
      },
      ({ code, stderr, isTimedOut, place, read, take }) => {
        const failed = (reason: string): Comparison => ({
          ...{ subject: subject.name, before, after, differences: [] },
          failures: [reason],
        });
        if (isTimedOut) return failed("The comparison took too long");
        if (code !== 0) return failed(`The comparison broke off: ${stderr.trim().slice(-2000)}`);
        let found: Required<Found>;
        try {
          found = readFound(read("found.json"));
        } catch (error) {
          return failed((error as Error).message);
        }
        const { differences, ...rest } = found;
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
          ...rest,
          differences: differences.map(({ pictures, ...difference }, index) => {
            if (!pictures) return difference;
            const was = keep(pictures.before, `${index}-before`);
            const now = keep(pictures.after, `${index}-after`);
            return was && now
              ? { ...difference, pictures: { before: was, after: now } }
              : difference;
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
  const found = await compare(subject, before, after, output, repaired);
  writeFileSync(join(output, "found.json"), JSON.stringify(found));
  // What the comparison left open does not keep it from ending.
  process.exit();
}
