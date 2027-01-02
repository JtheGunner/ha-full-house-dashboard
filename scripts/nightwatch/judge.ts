import type { Aspect, Comparison, Difference, Verdict } from "./types.ts";

/** A rule says whether a difference is a break; the comment says why. */
type Rule = (difference: Difference) => boolean;

const always: Rule = () => true;
const never: Rule = () => false;

const measured = ({ measured: values }: Difference): { before: number; after: number } =>
  values ?? { before: 1, after: 1 };

/** Words that stand where something should, when a card did not get what it expected. */
const NONSENSE =
  /\b(?:undefined|NaN|null|Invalid Date)\b|\[object |\{\{|\$\{|^(?:ui|component|state)\.[\w.]+$|\b(?:entity|card|configuration) (?:is )?not (?:found|available)\b|\b(?:unknown|configuration|type) error\b|custom element doesn['’]t exist/i;

const isNonsenseNow: Rule = ({ before, after }) =>
  (NONSENSE.test(after) && !NONSENSE.test(before)) || (before.trim() !== "" && after.trim() === "");

const isSwitched = ({ before, after }: Difference): boolean =>
  new Set([before, after]).size === 2 && /^(?:before|behind|above|below)$/.test(before);

const RULES: Record<Aspect, Rule> = {
  // --- missing ---
  // The subject shows it, and the browser does not know it any more: an empty place at best.
  element: always,
  // Only in the code. Many cards know the old and the new element and take the one that is there; where
  // it is really needed it is seen as `element`, as an error or as a reaction that is lost.
  "element-gone": never,
  // What is asked of Home Assistant by name, and answered with an error from now on.
  command: always,
  service: always,
  helper: always,
  member: always,
  // A CSS variable or an inner part of Home Assistant. What it does is seen in the looks.
  hint: never,

  // --- error ---
  // Thrown by, or answered to, the code of the subject, and not there before.
  exception: always,
  console: always,
  card: always,
  request: always,
  // Home Assistant alone; it has such errors in many nights, and nobody sees anything of them.
  other: never,

  // --- look ---
  gone: always,
  invisible: always,
  empty: always,
  // A few pixels are lost whenever a font or a distance changes.
  cut: (difference) => {
    const { before, after } = measured(difference);
    return after < 0.85 && before - after > 0.1;
  },
  covered: always,
  // 2 is far below every recommendation (4.5, or 3 for large letters) and hardly to be read. A theme
  // that merely becomes a little paler stays above it.
  unreadable: (difference) => {
    const { before, after } = measured(difference);
    return after < 2 && after < before * 0.6;
  },
  // The font of the browser, or a surface whose variable is gone.
  unstyled: always,
  // No variable of Home Assistant held this colour, so Home Assistant did not change it on purpose.
  "own-colour": always,
  // Home Assistant changed the value of a variable. That is what variables are for.
  colour: never,
  // Another order, or below each other instead of side by side. A shift changes neither.
  moved: isSwitched,
  overlap: (difference) => {
    const { before, after } = measured(difference);
    return after > 0.3 && after - before > 0.25;
  },
  // Home Assistant makes its elements a little larger or smaller now and then, by a quarter at most.
  size: (difference) => {
    const { before, after } = measured(difference);
    const ratio = Math.max(before, after) / Math.max(Math.min(before, after), 1);
    return ratio > 1.7 && Math.abs(before - after) > 16;
  },
  // Other words come from a new translation or format.
  text: isNonsenseNow,
  // More to see is fine, unless it says that something is wrong.
  new: isNonsenseNow,

  // --- reaction ---
  lost: always,
  changed: always,
  // A press does what it did, and something else on top.
  added: always,
  // When most fields do nothing, it is the form that does not work. A single one is a doubt, see below.
  field: (difference) => {
    const { before, after } = measured(difference);
    return before >= 2 && after < before / 2;
  },

  // --- test ---
  test: always,
  setup: always,
};

/** Which aspect stands for a difference that names none, such as one made by hand. */
const USUAL: Record<Difference["kind"], Aspect> = {
  missing: "element",
  error: "exception",
  test: "test",
  look: "colour",
  reaction: "lost",
};

export const isBreak = (difference: Difference): boolean =>
  RULES[difference.aspect ?? USUAL[difference.kind]](difference);

/**
 * A setting of the editor answered before and does not now. Home Assistant builds these fields, and may
 * have changed how they are used: then nothing is broken. It may as well be a break that nobody would
 * hear of, so a person has to look.
 */
export const isDoubt = (difference: Difference): boolean =>
  difference.aspect === "field" && !isBreak(difference);

/** Nothing is known of it. One that only leaves doubts did run to its end. */
export const hasFailed = ({ result, doubts = [] }: Verdict): boolean =>
  result === "unclear" && !doubts.length;

const count = (number: number, one: string, many: string): string =>
  `${number} ${number === 1 ? one : many}`;

const list = (differences: Difference[], limit = 5): string => {
  const lines = differences
    .slice(0, limit)
    .map(({ where, before, after }) => `${where}: ${before} → ${after}`);
  if (differences.length > limit) lines.push(`and ${differences.length - limit} more`);
  return lines.join("\n");
};

/** Says whether what differs between two builds is a break, a change on purpose, or a failed run. */
export function judge(comparison: Comparison): Verdict {
  const { differences, failures = [], unseen = [], failsWithBoth = [], before, after } = comparison;
  // A run that failed proves nothing, whatever it has seen until then.
  if (failures.length) {
    const explanation = `The run failed: ${failures.join("; ")}`;
    return { comparison, result: "unclear", reasons: [], explanation };
  }
  const reasons = differences.filter(isBreak);
  const doubts = differences.filter(isDoubt);
  const others = differences.filter((difference) => !isBreak(difference) && !isDoubt(difference));
  const open = doubts.length
    ? `\nTo be looked at, perhaps a break that was missed:\n${list(doubts)}`
    : "";
  const notes = [
    ...(failsWithBoth.length
      ? [`\nFails with both, so nothing is known: ${failsWithBoth.join("; ")}`]
      : []),
    ...(unseen.length ? [`\nNot looked at: ${unseen.join("; ")}`] : []),
  ].join("");
  if (!reasons.length) {
    const changes = count(others.length, "change", "changes");
    const explanation = others.length
      ? `${changes} with ${after.id}, none of them a break:\n${list(others)}`
      : `The same with ${before.id} and ${after.id}`;
    return {
      ...{ comparison, result: doubts.length ? "unclear" : "fine", reasons },
      ...(doubts.length && { doubts }),
      explanation: explanation + open + notes,
    };
  }
  // What is gone often explains the rest.
  const hints = others.filter(({ kind }) => kind === "missing");
  const explanation = [
    `${count(reasons.length, "break", "breaks")} with ${after.id}, not with ${before.id}:`,
    list(reasons),
    ...(hints.length ? [`Also gone, perhaps the reason:`, list(hints)] : []),
  ].join("\n");
  return {
    ...{ comparison, result: "broken", reasons },
    ...(doubts.length && { doubts }),
    explanation: explanation + open + notes,
  };
}
