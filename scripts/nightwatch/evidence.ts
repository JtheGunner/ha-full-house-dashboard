import { hashOf, type Checked } from "./stages.ts";
import type { Verdict } from "./types.ts";

/** Why something may not go on. Empty: it may. */
export type Obstacles = string[];

/** Anything can be missing: this comes from files, and what is missing must never count as good. */
type Loose<T> = { [K in keyof T]?: unknown };

const isEmptyList = (value: unknown): boolean => Array.isArray(value) && value.length === 0;
const isCommit = (value: unknown): boolean => /^[0-9a-f]{40,64}$/.test(String(value));

/** Only a break that was seen is repaired: a run that failed or was unclear proves nothing. */
export function mayRepair(verdict: Loose<Verdict> | undefined): Obstacles {
  const { result, reasons, comparison } = verdict ?? {};
  const { failures = [] } = (comparison ?? { failures: ["nothing was compared"] }) as {
    failures?: unknown;
  };
  return [
    ...(result === "broken" ? [] : [`The verdict is ${String(result)}, not broken`]),
    ...(Array.isArray(reasons) && reasons.length > 0 ? [] : ["Nothing says what is broken"]),
    ...(isEmptyList(failures) ? [] : ["The run that found it failed"]),
  ];
}

/** What the owner is told before deciding. Every repair waits for that decision. */
export interface Evidence {
  shown: string[];
  /** What is open, and what no check can show. Never empty. */
  notShown: string[];
}

/** Tests and the repair run together, so the repair could deceive them. */
export const NEVER_SHOWN =
  "What else the new code does. It runs in the same program as the tests and could deceive them. Only reading the change shows that.";

/** Nor can a job that runs code of others prove what it says. */
export const REPORTED =
  "That the finding, the pictures and the results are true. They come from jobs that ran Home Assistant and the repair, which could have made them false.";

/**
 * What the checks have shown and what not. `versions` are the builds besides the new one that it must
 * work with, read from the base and not from the repair.
 */
export function evidenceOf(
  verdict: Loose<Verdict> | undefined,
  checked: Loose<Checked> | undefined,
  versions: string[],
): Evidence {
  const shown: string[] = [];
  const notShown = [NEVER_SHOWN, REPORTED, ...mayRepair(verdict)];
  if (!checked) return { shown, notShown: [...notShown, "The repair was not checked"] };
  const { objections, flags, isComplete, checkedWith, details, patch, sha256, base, tree } =
    checked;
  if (isEmptyList(objections))
    shown.push(
      "Format, lint, types and all unit tests were reported to pass, the original tests unchanged.",
    );
  else notShown.push("That it passes every check: see what has to be decided.");
  if (!isEmptyList(flags)) notShown.push("Whether the places to look at are right.");
  if (isComplete !== true) notShown.push("The result of every test: some were not run.");
  const isPatch = typeof patch === "string" && patch.trim() !== "" && hashOf(patch) === sha256;
  if (!isPatch || !isCommit(base) || !isCommit(tree))
    notShown.push("That this is the change that was checked.");
  else shown.push("This change is exactly the one that was checked.");

  const results = Array.isArray(checkedWith) ? (checkedWith as Checked["checkedWith"]) : [];
  const broken = (verdict?.comparison as Verdict["comparison"] | undefined)?.after?.id;
  if (!versions.length || !versions.every(Boolean) || !broken)
    notShown.push("With which versions it has to work.");
  for (const id of new Set([...(broken ? [broken] : []), ...versions.filter(Boolean)])) {
    const own = results.filter(({ build }) => build === id);
    const isFine = own.length > 0 && own.every(({ result }) => result === "fine");
    if (isFine)
      shown.push(
        `With Home Assistant ${id} it was reported to look and react the same, and browser tests to pass.`,
      );
    else notShown.push(`That it works with Home Assistant ${id}.`);
  }
  for (const { build, failsWithBoth = [] } of Array.isArray(details)
    ? (details as Checked["details"])
    : [])
    if (failsWithBoth.length) {
      const tests = `${failsWithBoth.length} browser ${failsWithBoth.length === 1 ? "test" : "tests"}`;
      notShown.push(`Anything by ${tests} with ${build}: they fail before the repair as well.`);
    }
  return { shown, notShown };
}
