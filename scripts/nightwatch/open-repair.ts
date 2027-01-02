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

export interface OpenRepair {
  url: string;
  marks: string[];
}

/** The open pull requests of the night watch. Throws when GitHub does not name all that are open. */
export function openRepairs({
  repository,
  api = askGitHub,
}: {
  repository: string;
  api?: Api;
}): OpenRepair[] {
  const found: OpenRepair[] = [];
  for (let page = 1; page <= MOST_PAGES; page += 1) {
    const path = `repos/${repository}/pulls?state=open&per_page=${PAGE}&page=${page}`;
    const pulls = JSON.parse(api(path).toString("utf8")) as Pull[];
    const own = pulls.filter(
      // A copy of the repository can have a branch of the same name.
      ({ head }) => head.repo?.full_name === repository && BRANCH.test(head.ref),
    );
    found.push(...own.map(({ html_url: url, body }) => ({ url, marks: marksIn(body ?? "") })));
    if (pulls.length < PAGE) return found;
  }
  throw new Error("There are more open pull requests than can be looked at");
}
