import { hashOf, type Checked } from "./stages.ts";
import type { Verdict } from "./types.ts";

/** Why something may not go on by itself. Empty: it may. */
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

/**
 * Whether a repair may be merged without a person. Everything has to be there and good; `versions` are
 * the builds besides the new one that it must work with, read from the base and not from the repair.
 */
export function mayMerge(
  verdict: Loose<Verdict> | undefined,
  checked: Loose<Checked> | undefined,
  versions: string[],
): Obstacles {
  const obstacles = mayRepair(verdict);
  if (!checked) return [...obstacles, "The repair was not checked"];
  const { objections, flags, isComplete, checkedWith, patch, sha256, base, tree } = checked;
  if (!isEmptyList(objections)) obstacles.push("There are objections, or a person has to decide");
  if (!isEmptyList(flags)) obstacles.push("A person has to look at what was changed");
  if (isComplete !== true) obstacles.push("Not every test was run");
  const isPatch = typeof patch === "string" && patch.trim() !== "" && hashOf(patch) === sha256;
  if (!isPatch) obstacles.push("This is not the patch that was checked");
  if (!isCommit(base) || !isCommit(tree)) obstacles.push("It is not clear what was checked");

  const results = Array.isArray(checkedWith) ? (checkedWith as Checked["checkedWith"]) : [];
  const broken = (verdict?.comparison as Verdict["comparison"] | undefined)?.after?.id;
  if (!versions.length || !versions.every(Boolean) || !broken)
    obstacles.push("It is not known which versions it has to work with");
  for (const id of new Set([...(broken ? [broken] : []), ...versions]))
    if (!results.some(({ build, result }) => build === id && result === "fine"))
      obstacles.push(`It was not shown to work with ${id}`);
  if (results.some(({ result }) => result !== "fine"))
    obstacles.push("It does not work with every version");
  return obstacles;
}
