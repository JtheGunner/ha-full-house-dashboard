import { isShowable } from "./finding.ts";
import type { Assembled, Checked, Objection, PartResult } from "./stages.ts";
import type { Verdict } from "./types.ts";

/** Into how many jobs the browser tests with one version are divided on GitHub. */
export const SHARES = 4;
/** The new version, the one the tests run with and the lowest supported one. */
export const MOST_VERSIONS = 3;

/** What a part is about: `checks`, `looks-2` or `tests-2-3`, with the number of the version first. */
export type Part =
  | { kind: "checks" }
  | { kind: "looks"; version: number }
  | { kind: "tests"; version: number; share: number };

const numbers = (count: number): number[] => Array.from({ length: count }, (_, index) => index + 1);

/** Every part of the checks. Each can be a job of its own. */
export const partsOf = (versions: number, shares: number, hasBrowserTests = true): string[] => [
  "checks",
  ...numbers(versions).flatMap((version) => [
    `looks-${version}`,
    ...(hasBrowserTests ? numbers(shares).map((share) => `tests-${version}-${share}`) : []),
  ]),
];

export function parsePart(name: string): Part {
  if (name === "checks") return { kind: "checks" };
  const [, look, tested, share] = /^(?:looks-(\d)|tests-(\d)-(\d+))$/.exec(name) ?? [];
  if (look) return { kind: "looks", version: Number(look) };
  if (tested) return { kind: "tests", version: Number(tested), share: Number(share) };
  throw new Error(`"${name}" is no part of the checks`);
}

const RESULTS = ["fine", "broken", "unclear"];
const FIELDS = [
  "part",
  "sha256",
  "objections",
  "result",
  "tests",
  "failsWithBoth",
  "ownTestsPassed",
  "ownTestsSkipped",
  "doubts",
];
const MOST_OBJECTIONS = 100;
const MOST_TESTS = 100_000;
const MOST_NAMED = 1000;
const hasOnly = (value: object, names: string[]): boolean =>
  Object.keys(value).every((name) => names.includes(name));

function isObjection(value: unknown): value is Objection {
  if (typeof value !== "object" || value === null) return false;
  const { text, isForPerson } = value as Partial<Objection>;
  const isKnown = hasOnly(value, ["text", "isForPerson"]) && isShowable(text);
  return isKnown && [undefined, true, false].includes(isForPerson);
}

const areNames = (value: unknown): value is string[] =>
  Array.isArray(value) && value.length <= MOST_NAMED && value.every(isShowable);

/** Reads what a part left. Code of others ran where it was written, so nothing about it is certain. */
export function readPartResult(source: string): PartResult {
  const found = (JSON.parse(source) ?? {}) as Partial<Record<keyof PartResult, unknown>>;
  const { part, sha256, objections, result, tests, ownTestsPassed } = found;
  const { failsWithBoth = [], ownTestsSkipped = [], doubts = [] } = found;
  const isKnown =
    hasOnly(found, FIELDS) &&
    typeof part === "string" &&
    typeof sha256 === "string" &&
    /^[0-9a-f]{64}$/.test(sha256) &&
    Array.isArray(objections) &&
    objections.length <= MOST_OBJECTIONS &&
    objections.every(isObjection) &&
    areNames(failsWithBoth) &&
    areNames(ownTestsSkipped) &&
    areNames(doubts) &&
    [undefined, true].includes(ownTestsPassed as true | undefined) &&
    (result === undefined || RESULTS.includes(result as string)) &&
    (tests === undefined ||
      (Number.isSafeInteger(tests) && Number(tests) >= 0 && Number(tests) <= MOST_TESTS));
  if (!isKnown) throw new Error("This is no result of a part");
  parsePart(part);
  return found as PartResult;
}

/** The worst of several counts. */
function together(results: Verdict["result"][]): Verdict["result"] | undefined {
  return (["broken", "unclear", "fine"] as const).find((one) => results.includes(one));
}

/** Whether it ran to its end and only leaves new doubts about the looks, which a person decides about. */
export const isInDoubt = ({ part, result, doubts = [] }: PartResult): boolean =>
  result === "unclear" && doubts.length > 0 && parsePart(part).kind === "looks";

/** Whatever a part objects to, or leaves out: only what came out as fine does not turn it down. */
function objectionsOf(found: PartResult): Objection[] {
  const { part, result = "fine", objections } = found;
  const isLeftToPerson =
    ((result === "broken" && parsePart(part).kind === "tests") || isInDoubt(found)) &&
    objections.length > 0 &&
    objections.every(({ isForPerson }) => isForPerson);
  const isSaid = objections.some(({ isForPerson }) => !isForPerson);
  if (result === "fine" || isLeftToPerson || isSaid) return objections;
  return [...objections, { text: `The part ${part} came out as ${result}` }];
}

/**
 * Puts the parts together. It runs nothing. What was checked comes from `assemble` alone; a part can
 * only say how its own check went, and one that is missing or about another patch turns the repair down.
 */
export function conclude(
  assembled: Assembled,
  results: PartResult[],
  options: {
    shares: number;
    hasBrowserTests?: boolean;
    isCutShort?: boolean;
    /** What was wrong with the results themselves. Any of it turns the repair down. */
    problems?: string[];
  },
): Checked {
  const { shares, hasBrowserTests = true, isCutShort = false, problems = [] } = options;
  const { versions, sha256 } = assembled;
  const expected = partsOf(versions.length, shares, hasBrowserTests);
  const found = expected.flatMap((name) => {
    const [result, ...more] = results.filter((one) => one.part === name);
    const isOwn = result && !more.length && result.sha256 === sha256;
    return isOwn && (name === "checks" || result.result) ? [result] : [];
  });
  const names = found.map(({ part }) => part);
  const missing = expected.filter((name) => !names.includes(name));
  const details = versions.map((build, index) => {
    const own = found.flatMap((one) => {
      const part = parsePart(one.part);
      return part.kind !== "checks" && part.version === index + 1 ? [{ ...one, ...part }] : [];
    });
    const resultOf = (kind: Part["kind"]): Verdict["result"] | undefined =>
      together(own.filter((one) => one.kind === kind).map(({ result }) => result!));
    const [looks, browserTests] = [resultOf("looks"), resultOf("tests")];
    // The first share also names tests of the repair that belong to another one.
    const failsWithBoth = [...new Set(own.flatMap((one) => one.failsWithBoth ?? []))];
    const ownTestsSkipped = own.flatMap((one) => one.ownTestsSkipped ?? []);
    return {
      build,
      ...(looks && { looks }),
      ...(browserTests && { browserTests }),
      count: own.reduce((sum, { tests = 0 }) => sum + tests, 0),
      ...(failsWithBoth.length && { failsWithBoth }),
      ...(own.some((one) => one.ownTestsPassed) && { ownTestsPassed: true as const }),
      ...(ownTestsSkipped.length && { ownTestsSkipped }),
    };
  });
  // The original of a changed test may fail in any share; only the first one runs how it is now.
  const unproven = assembled.ownTests.length
    ? details.filter(({ browserTests, ownTestsPassed }) => browserTests && !ownTestsPassed)
    : [];
  return {
    ...assembled,
    objections: [
      ...assembled.objections,
      ...problems.map((text) => ({ text })),
      ...found.flatMap(objectionsOf),
      ...unproven.map(({ build }) => ({
        text: `The new or changed browser tests of the repair did not pass with ${build}`,
      })),
      ...(isCutShort ? [] : missing.map((name) => ({ text: `The part ${name} left no result` }))),
    ],
    checkedWith: details.flatMap(({ build, looks, browserTests }) => {
      const result = together([looks, browserTests].filter((one) => one !== undefined));
      return result ? [{ build, result }] : [];
    }),
    details,
    isComplete: assembled.isComplete && !missing.length && !problems.length,
  };
}
