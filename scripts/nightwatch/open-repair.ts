import { askGitHub, PAGE, type Api } from "./artifacts.ts";

/**
 * A repair that waits for the owner says in its last line which break it is about, by the same marks as
 * the record of the costs. As long as it is open, another attempt would only cost the same again.
 */
const LAST_LINE = /^<!-- night watch: ((?:[0-9a-f]{16} ?)+)-->$/;
const BRANCH = /^fix\/night-watch-[0-9a-f]{10}$/;
const MOST_PAGES = 10;

export const lineFor = (marks: string[]): string => `<!-- night watch: ${marks.join(" ")} -->`;

/** Only of the last line: the rest quotes what others wrote. */
export function marksIn(body: string): string[] {
  const last = body.trimEnd().split("\n").at(-1) ?? "";
  return LAST_LINE.exec(last)?.[1]?.trim().split(" ") ?? [];
}

interface Pull {
  html_url: string;
  body: string | null;
  head: { ref: string; repo: { full_name: string } | null };
}

/** The address of an open repair that shares a mark. Throws when GitHub does not name all that are open. */
export function openRepairFor(
  marks: string[],
  { repository, api = askGitHub }: { repository: string; api?: Api },
): string | undefined {
  for (let page = 1; page <= MOST_PAGES; page += 1) {
    const path = `repos/${repository}/pulls?state=open&per_page=${PAGE}&page=${page}`;
    const pulls = JSON.parse(api(path).toString("utf8")) as Pull[];
    const found = pulls.find(
      ({ body, head }) =>
        // A copy of the repository can have a branch of the same name.
        head.repo?.full_name === repository &&
        BRANCH.test(head.ref) &&
        marksIn(body ?? "").some((mark) => marks.includes(mark)),
    );
    if (found) return found.html_url;
    if (pulls.length < PAGE) return undefined;
  }
  throw new Error("There are more open pull requests than can be looked at");
}
