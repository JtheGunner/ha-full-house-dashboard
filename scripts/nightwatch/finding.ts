import { posix, resolve, sep } from "node:path";
import type { Finding } from "./stages.ts";
import type { Aspect, Build, Cause, Comparison, Difference, TestRun } from "./types.ts";

/**
 * The finding comes from a job that runs code of others, which could have written it. It is shown to
 * Claude and to the owner, and names builds to fetch and pictures to open. So every field is checked
 * before anything is done with it, and a finding that is not as it should be stops the run.
 */
const TEXT_LIMIT = 20_000;
const DIFF_LIMIT = 200_000;
const LIST_LIMIT = 5_000;
/**
 * What cannot be seen, or changes how the rest is shown: control characters but for tab and new line,
 * and those of Unicode that turn a text around, have no width or stand alone.
 */
const HIDDEN =
  // eslint-disable-next-line no-control-regex -- these are what it is about
  /[\0-\x08\x0b-\x1f\x7f-\x9f\xad\u061c\u180e\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff\ufff9-\ufffb]|\p{Cs}|[\u{e0000}-\u{e007f}]/gu;
const isHidden = (text: string): boolean => text.search(HIDDEN) >= 0;

/** A text with everything visible. */
export const showHidden = (text: string): string =>
  text.replace(HIDDEN, (one) => `\\u{${one.codePointAt(0)!.toString(16)}}`);

/** Texts as they may be handed over, for the job that writes them. */
export function cleanTexts<T>(value: T, limit = TEXT_LIMIT): T {
  if (typeof value === "string") {
    const text = value.replace(HIDDEN, "").trim();
    return (text.length > limit ? `${text.slice(0, limit - 4)} ...` : text) as T;
  }
  if (Array.isArray(value)) return value.slice(0, LIST_LIMIT).map((one) => cleanTexts(one)) as T;
  if (typeof value !== "object" || value === null) return value;
  const entries = Object.entries(value).map(([name, one]) => [
    name,
    cleanTexts(one, name === "diff" ? DIFF_LIMIT : TEXT_LIMIT),
  ]);
  return Object.fromEntries(entries) as T;
}

type Check<T> = (value: unknown, where: string) => T;
const refuse = (where: string, why: string): never => {
  throw new Error(`The finding is not as it should be: ${where} ${why}`);
};

const text =
  (pattern?: RegExp, limit = TEXT_LIMIT): Check<string> =>
  (value, where) => {
    if (typeof value !== "string") return refuse(where, "is no text");
    if (value.length > limit) return refuse(where, "is too long");
    if (isHidden(value)) return refuse(where, "holds characters that cannot be seen");
    return !pattern || pattern.test(value) ? value : refuse(where, "is not what it should name");
  };
const number: Check<number> = (value, where) =>
  typeof value === "number" && Number.isFinite(value) ? value : refuse(where, "is no number");
const flag: Check<boolean> = (value, where) =>
  typeof value === "boolean" ? value : refuse(where, "is neither true nor false");
const oneOf =
  <T extends string>(...names: T[]): Check<T> =>
  (value, where) =>
    names.find((name) => name === value) ?? refuse(where, "is none of those it can be");
const list =
  <T>(check: Check<T>): Check<T[]> =>
  (value, where) => {
    if (!Array.isArray(value)) return refuse(where, "is no list");
    if (value.length > LIST_LIMIT) return refuse(where, "is too long");
    return value.map((one, index) => check(one, `${where}.${index}`));
  };
/** An object with these fields and no others. */
const object =
  <T extends object>(
    fields: { [K in keyof T]-?: Check<Exclude<T[K], undefined>> },
    optional: (keyof T & string)[] = [],
  ): Check<T> =>
  (value, where) => {
    if (typeof value !== "object" || value === null || Array.isArray(value))
      return refuse(where, "is no object");
    for (const name of Object.keys(value))
      if (!Object.hasOwn(fields, name)) refuse(where, "has a field that nobody knows");
    const found = value as Record<string, unknown>;
    const entries = Object.entries(fields).flatMap(([name, check]) => {
      const isMissing = !Object.hasOwn(found, name) || found[name] === undefined;
      if (isMissing && optional.includes(name as keyof T & string)) return [];
      if (isMissing) return refuse(`${where}.${name}`, "is missing");
      return [[name, (check as Check<unknown>)(found[name], `${where}.${name}`)]];
    });
    return Object.fromEntries(entries) as T;
  };

const VERSION = /^\d[\w.+-]{0,40}$/;
const SHA = /^[0-9a-f]{7,64}$/;
const BUILD = /^(\d{4}\.\d{1,2}\.\d+(b\d+)?|nightly-\d{8})(\+frontend-\d{8}(\.\d+)?)?$/;
export const isBuildId = (value: unknown): value is string =>
  typeof value === "string" && BUILD.test(value);
export const REPOSITORIES = ["home-assistant/core", "home-assistant/frontend"];

const buildCheck = object<Build>({
  id: text(BUILD),
  // A folder of another computer.
  environment: () => "",
  core: object<Build["core"]>({ version: text(VERSION), commit: text(SHA) }, ["commit"]),
  frontend: object<Build["frontend"]>({ version: text(VERSION) }),
});

const ASPECTS: Record<Aspect, true> = {
  ...{ element: true, "element-gone": true, command: true, service: true, helper: true },
  ...{ member: true, hint: true, exception: true, console: true, card: true, request: true },
  ...{ other: true, gone: true, invisible: true, empty: true, cut: true, covered: true },
  ...{ unreadable: true, unstyled: true, "own-colour": true, colour: true, moved: true },
  ...{ overlap: true, size: true, text: true, new: true, lost: true, changed: true, added: true },
  ...{ field: true, test: true, setup: true },
};

const differenceCheck = (pictures: string): Check<Difference> => {
  const picture: Check<string> = (value, where) => {
    const path = text(/\.png$/)(value, where);
    const isInside = path.startsWith(resolve(pictures) + sep) && posix.normalize(path) === path;
    return isInside ? path : refuse(where, "is not among the pictures");
  };
  return object<Difference>(
    {
      kind: oneOf("missing", "error", "test", "look", "reaction"),
      ...{ where: text(), before: text(), after: text() },
      aspect: oneOf(...(Object.keys(ASPECTS) as Aspect[])),
      measured: object<NonNullable<Difference["measured"]>>({ before: number, after: number }),
      pictures: object<NonNullable<Difference["pictures"]>>({ before: picture, after: picture }),
    },
    ["aspect", "measured", "pictures"],
  );
};

/** Reads a finding. `pictures` is the only folder it may name; other cards have other repositories. */
export function readFinding(
  source: string,
  pictures: string,
  repositories = REPOSITORIES,
): Finding {
  const difference = differenceCheck(pictures);
  const check = object<Finding>({
    verdict: object<Finding["verdict"]>(
      {
        comparison: object<Comparison>(
          {
            ...{ subject: text(), before: buildCheck, after: buildCheck },
            differences: list(difference),
            ...{ failures: list(text()), unseen: list(text()), announced: list(text()) },
            failsWithBoth: list(text()),
            tests: object<TestRun>({ passed: number, repeated: list(text()) }),
          },
          ["failures", "unseen", "announced", "failsWithBoth", "tests"],
        ),
        result: oneOf("fine", "broken", "unclear"),
        reasons: list(difference),
        doubts: list(difference),
        explanation: text(),
      },
      ["doubts"],
    ),
    cause: object<Cause>(
      {
        ...{ lastGood: buildCheck, firstBad: buildCheck },
        commits: list(
          object<Cause["commits"][number]>(
            {
              repository: oneOf(...repositories),
              ...{ sha: text(SHA), title: text(), files: list(text()), isLikely: flag },
            },
            ["isLikely"],
          ),
        ),
        ...{ explanation: text(), diff: text(undefined, DIFF_LIMIT) },
      },
      ["diff"],
    ),
  });
  return check(JSON.parse(source), "it");
}

/** Whether a text of another job can be shown as it is. */
export const isShowable = (value: unknown): value is string =>
  typeof value === "string" && value.length <= TEXT_LIMIT && !isHidden(value);
