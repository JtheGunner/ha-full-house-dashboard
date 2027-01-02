import { outputOf, run as runCommand, type Run } from "./command.ts";
import type { Cause, Repair, Verdict } from "./types.ts";

export interface PullRequestText {
  title: string;
  body: string;
}

const COMMITS_SHOWN = 5;
const TITLE_LIMIT = 72;

/**
 * Text of others in a pull request: as code, so that it mentions nobody, links no issue of another
 * project and brings no formatting along.
 */
const asCode = (text: string): string => `\`${text.replace(/[`|\s]+/g, " ").trim()}\``;
const asBlock = (text: string): string => `~~~text\n${text.replaceAll("~~~", "~ ~ ~")}\n~~~`;

const durationOf = (seconds: number): string =>
  seconds < 90 ? `${Math.round(seconds)} seconds` : `${Math.round(seconds / 60)} minutes`;

/** What the pull request says. `pictureUrl` gives the address of a picture, if it has one. */
export function describePullRequest(
  verdict: Verdict,
  cause: Cause,
  repair: Repair,
  pictureUrl: (path: string) => string | undefined = () => undefined,
): PullRequestText {
  const { rejected, needsPerson = false, attempts = 1 } = repair;
  if (rejected && !needsPerson) throw new Error(`The repair was turned down: ${rejected}`);
  const { before, after } = verdict.comparison;
  const summary = repair.description?.title ?? `Work with Home Assistant ${after.core.version}`;
  const title = `fix: ${summary.replace(/[`@#\s]+/g, " ").trim()}`;

  const section = (heading: string, lines: string[]): string[] =>
    lines.length ? [`## ${heading}`, lines.join("\n")] : [];
  const commits = cause.commits.slice(0, COMMITS_SHOWN).map(({ repository, sha, title: text }) => {
    const url = `https://github.com/${repository}/commit/${sha}`;
    return `- [${sha.slice(0, 10)}](${url}) ${asCode(text)}`;
  });
  const pictures = verdict.reasons.flatMap(({ where, pictures: both }) => {
    const [was, now] = both ? [pictureUrl(both.before), pictureUrl(both.after)] : [];
    return was && now ? [`| ${asCode(where)} | ![Before](${was}) | ![After](${now}) |`] : [];
  });
  const pictureTable = ["| Where | Before | After, without the repair |", "| --- | --- | --- |"];
  const changed = repair.description ? asBlock(repair.description.explanation) : "See the commit.";
  const decision = [
    "The repair works, but not with every test as it was before. Decide whether these may change:",
    "",
    asBlock(rejected ?? ""),
  ];

  const body = [
    `Home Assistant ${asCode(after.id)} breaks something that works with ${asCode(before.id)}. The night watch found it and made this repair.`,
    ...section("A person has to decide", needsPerson ? decision : []),
    ...section(
      "What broke",
      verdict.reasons.map(
        (one) =>
          `- ${asCode(one.where)}\n  - Before: ${asCode(one.before)}\n  - Now: ${asCode(one.after)}`,
      ),
    ),
    ...section("Why", [asBlock(cause.explanation), "", ...commits]),
    ...section("What changed", [changed]),
    ...section(
      "Please look at",
      (repair.flags ?? []).map((flag) => `- ${asCode(flag.replaceAll("`", "'"))}`),
    ),
    ...section("Pictures", pictures.length ? [...pictureTable, ...pictures] : []),
    ...section("Checks", [
      `Build, format, lint, types and unit tests pass.${needsPerson ? "" : " All tests pass as they were before the repair."} Looks, reactions and browser tests:`,
      "",
      "| Home Assistant | Result |",
      "| --- | --- |",
      ...repair.checkedWith.map(({ build, result }) => `| ${asCode(build)} | ${result} |`),
    ]),
    `The repair took ${attempts} ${attempts === 1 ? "attempt" : "attempts"}, ${durationOf(repair.seconds)} and ${repair.dollars.toFixed(2)} dollars.`,
  ].join("\n\n");
  const isLong = title.length > TITLE_LIMIT;
  return { title: isLong ? `${title.slice(0, TITLE_LIMIT - 3)}...` : title, body };
}

/** Pushes the branch and opens the pull request. Only the nightly run calls this. */
export async function openPullRequest(
  repository: string,
  branch: string,
  { title, body }: PullRequestText,
  { isDraft = false, run = runCommand }: { isDraft?: boolean; run?: Run } = {},
): Promise<string> {
  await outputOf(run, ["git", "-C", repository, "push", "--set-upstream", "origin", branch]);
  // All of it as data: the texts come from others and are no part of a command.
  const input = JSON.stringify({ title, body, head: branch, base: "main", draft: isDraft });
  const command = ["gh", "api", "--method", "POST", "repos/{owner}/{repo}/pulls", "--input", "-"];
  const answer = await outputOf(run, command, { folder: repository, input });
  return (JSON.parse(answer) as { html_url: string }).html_url;
}
