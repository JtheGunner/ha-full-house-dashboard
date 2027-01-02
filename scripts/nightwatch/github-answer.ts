import process from "node:process";

/**
 * Asks GitHub for one path and writes the answer as it is: `node github-answer.ts repos/a/b/…`, with the
 * token in `GH_TOKEN`. It can be a file or a log with colours, which newer versions of `gh` refuse.
 *
 * A program of its own, for those that wait for the answer (`askGitHub` in `artifacts.ts`).
 */
const SECONDS = 120;

async function answerOf(path: string): Promise<Buffer> {
  const { GH_TOKEN: token, GITHUB_API_URL: api = "https://api.github.com" } = process.env;
  if (!token) throw new Error("GH_TOKEN is missing");
  const signal = AbortSignal.timeout(SECONDS * 1000);
  let answer = await fetch(`${api}/${path}`, {
    headers: {
      authorization: `Bearer ${token}`,
      accept: "application/vnd.github+json",
      "x-github-api-version": "2022-11-28",
      "user-agent": "night-watch",
    },
    redirect: "manual",
    signal,
  });
  const elsewhere = answer.headers.get("location");
  // Logs and archives lie in a storage, whose address is enough. The token is none of its business.
  if (answer.status >= 300 && answer.status < 400 && elsewhere)
    answer = await fetch(elsewhere, { signal });
  if (!answer.ok) {
    const text = (await answer.text()).slice(0, 300);
    throw new Error(`${answer.status} ${answer.statusText}: ${text}`);
  }
  return Buffer.from(await answer.arrayBuffer());
}

try {
  process.stdout.write(await answerOf(process.argv[2]!));
} catch (error) {
  const { message, cause } = error as Error;
  console.error(cause ? `${message}: ${(cause as Error).message}` : message);
  process.exitCode = 1;
}
