import { marksOf } from "./budget.ts";
import { lineFor } from "./open-repair.ts";
import { outputOf, run as runCommand, type Run } from "./command.ts";
import { titleFor } from "./title.ts";
import type { Evidence } from "./evidence.ts";
import { showHidden } from "./finding.ts";
import { MINOR } from "./guard.ts";
import type { Cause, Repair, Verdict } from "./types.ts";

export interface PullRequestText {
  title: string;
  body: string;
}

export interface Details {
  evidence: Evidence;
  /** Gives the address of a picture, if it has one. */
  pictureUrl?: (path: string) => string | undefined;
}

const COMMITS_SHOWN = 5;
const REASONS_SHOWN = 10;
/** GitHub takes 65,536 characters in all; the other sections are far shorter than the rest of that. */
const FLAGS_LIMIT = 36_000;
const CODE_LIMIT = 300;
const BLOCK_LIMIT = 4_000;
/** Tests that are named one by one. */
const TESTS_SHOWN = 20;

const cut = (text: string, limit: number): string =>
  text.length > limit ? `${text.slice(0, limit)} ...` : text;
/**
 * Text of others in a pull request: as code, so that it mentions nobody, links no issue of another
 * project and brings no formatting along.
 */
export const asCode = (text: string, limit = CODE_LIMIT): string =>
  `\`${cut(showHidden(text.replace(/[`|\s]+/g, " ").trim()), limit) || "nothing"}\``;
export const asBlock = (text: string): string =>
  `~~~text\n${cut(showHidden(text), BLOCK_LIMIT).replaceAll("~~~", "~ ~ ~")}\n~~~`;

const PLACE = /^(\S+):(\d+) /;

/** Files with their lines alone, such as `a.ts`: 3, 7. */
function namePlaces(flags: string[]): string[] {
  const places = new Map<string, string[]>();
  for (const flag of flags) {
    const [, path, line] = PLACE.exec(flag.replace(MINOR, "")) ?? [];
    if (!path || !line) continue;
    const lines = places.get(path) ?? [];
    lines.push(line);
    places.set(path, lines);
  }
  return [...places].map(([path, lines]) => `${asCode(path)}: ${lines.join(", ")}`);
}

/**
 * All flags, the less important ones last. When there is no room, of these first and then of the others
 * only the file and the line are named, but none is left out without a word.
 */
function listFlags(flags: string[]): string[] {
  const asLine = (flag: string): string => `- ${asCode(flag, Infinity)}`;
  const sizeOf = (lines: string[]): number => lines.join("\n").length;
  const minor = flags.filter((flag) => flag.startsWith(MINOR));
  const others = flags.filter((flag) => !flag.startsWith(MINOR));
  const all = flags.map(asLine);
  if (sizeOf(all) <= FLAGS_LIMIT) return [...others, ...minor].map(asLine);

  const reserved = sizeOf(namePlaces(minor)) + CODE_LIMIT;
  let shown = others.map(asLine);
  if (sizeOf(shown) + reserved > FLAGS_LIMIT)
    shown = [
      "- **There is no room to say what was found in these lines:**",
      ...namePlaces(others).map((place) => `- ${place}`),
      ...others.filter((flag) => !PLACE.test(flag)).map(asLine),
    ];
  let room = FLAGS_LIMIT - sizeOf(shown) - reserved;
  if (room < 0) throw new Error("There are too many lines to look at for a pull request");
  const fitting = minor.filter((flag) => (room -= asLine(flag).length + 1) >= 0);
  const left = minor.filter((flag) => !fitting.includes(flag));
  const named = namePlaces(left).join("; ");
  return [
    ...[...shown, ...fitting.map(asLine)],
    ...(left.length ? [`- **${left.length} less important ones are only named:** ${named}`] : []),
  ];
}

/** Whether every version was looked at, and every test passed as it was before or as it is now. */
const isReportedToWork = ({ details = [] }: Repair): boolean =>
  details.length > 0 &&
  details.every(
    ({ looks, browserTests, ownTestsPassed }) =>
      looks === "fine" &&
      (browserTests === "fine" || (browserTests === "broken" && ownTestsPassed === true)),
  );

const durationOf = (seconds: number): string =>
  seconds < 90 ? `${Math.round(seconds)} seconds` : `${Math.round(seconds / 60)} minutes`;

/** The first ones, and how many more there are: nobody may think that these are all. */
const shorten = (lines: string[], limit: number, rest: string): string[] =>
  lines.length > limit
    ? [...lines.slice(0, limit), `- **${lines.length - limit} more.** ${rest}`]
    : lines;

const section = (heading: string, lines: string[]): string[] =>
  lines.length ? [`## ${heading}`, lines.join("\n")] : [];

function resultsOf({ details, checkedWith }: Repair): string[] {
  const rows =
    details ??
    checkedWith.map(({ build, result }) => ({
      build,
      looks: result,
      browserTests: result,
      count: 0,
      failsWithBoth: [],
    }));
  return [
    "| Home Assistant | Looks and reactions | Browser tests |",
    "| --- | --- | --- |",
    ...rows.map(
      ({ build, looks = "not run", browserTests = "not run", count, failsWithBoth = [] }) => {
        const some = count ? `${browserTests} (${count} tests)` : browserTests;
        const { length } = failsWithBoth;
        const both = length
          ? `, ${length} ${length === 1 ? "fails" : "fail"} before the repair as well`
          : "";
        const tests = some + both;
        return `| ${asCode(build)} | ${looks} | ${tests} |`;
      },
    ),
  ];
}

/**
 * What the pull request says. The owner decides about every repair, so what matters for that comes
 * first: what to look at, what broke, and what was changed.
 */
export function describePullRequest(
  verdict: Verdict,
  cause: Cause,
  repair: Repair,
  { evidence, pictureUrl = () => undefined }: Details,
): PullRequestText {
  const {
    rejected,
    needsPerson = false,
    attempts = 1,
    flags = [],
    files = [],
    description,
  } = repair;
  if (rejected && !needsPerson) throw new Error(`The repair was turned down: ${rejected}`);
  const { before, after } = verdict.comparison;
  const summary = description?.title ?? `Work with Home Assistant ${after.core.version}`;
  const title = titleFor(summary);

  const commits = cause.commits.slice(0, COMMITS_SHOWN).map(({ repository, sha, title: text }) => {
    const url = `https://github.com/${repository}/commit/${sha}`;
    return `- [${sha.slice(0, 10)}](${url}) ${asCode(text)}`;
  });
  const silent = [
    ...new Set([
      ...(verdict.comparison.failsWithBoth ?? []),
      ...(repair.details ?? []).flatMap(({ failsWithBoth = [] }) => failsWithBoth),
    ]),
  ];
  const skippedWith = new Map<string, string[]>();
  for (const { build, ownTestsSkipped = [] } of repair.details ?? [])
    for (const name of ownTestsSkipped)
      skippedWith.set(name, [...(skippedWith.get(name) ?? []), asCode(build)]);
  const pictures = verdict.reasons.flatMap(({ where, pictures: both }) => {
    const [was, now] = both ? [pictureUrl(both.before), pictureUrl(both.after)] : [];
    return was && now ? [`| ${asCode(where)} | ![Before](${was}) | ![After](${now}) |`] : [];
  });
  const pictureTable = ["| Where | Before | After, without the repair |", "| --- | --- | --- |"];
  const toLookAt = [
    ...(needsPerson
      ? [
          `${
            isReportedToWork(repair)
              ? "With the tests as they are now, the repair was reported to work with every version, but not with every check as it was before."
              : "**It is not known whether the repair works**: not every check was run, or passed."
          } Decide whether this may be:`,
        ]
      : []),
    ...(needsPerson ? ["", asBlock(rejected ?? ""), ""] : []),
    ...listFlags(flags),
  ];
  const changed = description
    ? ["In the words of Claude, which nothing has checked:", "", asBlock(description.explanation)]
    : ["Claude did not describe it. See the change itself."];

  const body = [
    `It was reported that Home Assistant ${asCode(after.id)} breaks something that works with ${asCode(before.id)}. The night watch made this repair.`,
    "**It waits for your approval.** Nothing is merged or released without you. The checks cannot show what else the new code does. Read the whole change, the lines below first.",
    ...section(
      "Look at this first",
      toLookAt.length ? toLookAt : ["No line was flagged, which says nothing about the change."],
    ),
    ...section(
      "What broke",
      shorten(
        verdict.reasons.map(
          (one) =>
            `- ${asCode(one.where)}\n  - Before: ${asCode(one.before)}\n  - Now: ${asCode(one.after)}`,
        ),
        REASONS_SHOWN,
        "They are in the files of the run.",
      ),
    ),
    ...section("Pictures", pictures.length ? [...pictureTable, ...pictures] : []),
    ...section("What was changed", changed),
    ...section(
      "Files",
      files.map((path) => `- ${asCode(path)}`),
    ),
    ...section("Results", ["As the checks reported them:", "", ...resultsOf(repair)]),
    ...section(
      "Reported by the checks",
      evidence.shown.map((text) => `- ${text}`),
    ),
    ...section("Not shown", [
      ...evidence.notShown.map((text) => `- ${text}`),
      ...shorten(
        silent.map((name) => `- What ${asCode(name)} tests: it fails before the repair as well.`),
        TESTS_SHOWN,
        "They are in the files of the run.",
      ),
      ...shorten(
        [...skippedWith].map(
          ([name, builds]) =>
            `- What ${asCode(name)} tests: the repair adds or changes it, and it was skipped with ${builds.join(", ")}.`,
        ),
        TESTS_SHOWN,
        "They are in the files of the run.",
      ),
      ...shorten(
        (verdict.doubts ?? []).map(
          ({ where }) =>
            `- Whether ${asCode(where)} still works: it was in doubt before the repair as well.`,
        ),
        TESTS_SHOWN,
        "They are in the files of the run.",
      ),
    ]),
    ...section("Why it broke", [asBlock(cause.explanation), "", ...commits]),
    `The repair took ${attempts} ${attempts === 1 ? "attempt" : "attempts"}, ${durationOf(repair.seconds)} and ${repair.dollars.toFixed(2)} dollars.`,
    lineFor(marksOf({ verdict, cause })),
  ].join("\n\n");
  return { title, body };
}

/** Pushes the branch and opens the pull request, always as a draft. Only the nightly run calls this. */
export async function openPullRequest(
  repository: string,
  branch: string,
  { title, body }: PullRequestText,
  { run = runCommand }: { run?: Run } = {},
): Promise<string> {
  await outputOf(run, ["git", "-C", repository, "push", "--set-upstream", "origin", branch]);
  // All of it as data: the texts come from others and are no part of a command.
  const input = JSON.stringify({ title, body, head: branch, base: "main", draft: true });
  const command = ["gh", "api", "--method", "POST", "repos/{owner}/{repo}/pulls", "--input", "-"];
  const answer = await outputOf(run, command, { folder: repository, input });
  return (JSON.parse(answer) as { html_url: string }).html_url;
}
