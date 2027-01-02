import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer, type RequestListener, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";

const TOKEN = "the-token-of-the-job";

/** A file with this text as GitHub packs it for an artifact. */
export function archiveOf(name: string, text: string): { archive: Buffer; hash: string } {
  const folder = mkdtempSync(join(tmpdir(), "night-watch-"));
  try {
    writeFileSync(join(folder, name), text);
    execFileSync("zip", ["-q", "archive.zip", name], { cwd: folder });
    const archive = readFileSync(join(folder, "archive.zip"));
    return { archive, hash: createHash("sha256").update(archive).digest("hex") };
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

/**
 * Answers as GitHub does: by the end of a path, with the token only, and with an address elsewhere for
 * logs and archives. That one refuses whoever comes with the token.
 */
export async function serveGitHub(
  answers: Record<string, string | Buffer>,
): Promise<{ environment: Record<string, string>; close: () => void }> {
  const servers: Server[] = [];
  const listen = async (listener: RequestListener): Promise<string> => {
    const server = createServer(listener);
    servers.push(server);
    await new Promise<void>((ready) => server.listen(0, "127.0.0.1", ready));
    return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  };
  const answerTo = (url: string): string | Buffer | undefined =>
    Object.entries(answers).find(([path]) => url.includes(path))?.[1];
  const storage = await listen((request, response) => {
    const answer = request.headers.authorization ? undefined : answerTo(request.url!);
    response.writeHead(answer === undefined ? 400 : 200).end(answer);
  });
  const api = await listen((request, response) => {
    const url = request.url!;
    const answer = answerTo(url);
    if (request.headers.authorization !== `Bearer ${TOKEN}`) response.writeHead(401).end();
    else if (answer === undefined)
      response.writeHead(404).end(JSON.stringify({ message: "Not Found" }));
    else if (/\/(?:logs|zip)$/.test(url))
      response.writeHead(302, { location: storage + url }).end();
    else response.end(answer);
  });
  return {
    environment: { GITHUB_API_URL: api, GH_TOKEN: TOKEN },
    close: () => servers.forEach((server) => server.close()),
  };
}

/** What GitHub knows of a run with these results of parts. */
export function answersFor(texts: Map<string, string>): Record<string, string | Buffer> {
  const left = [...texts].map(([part, text], id) => ({
    ...{ id, part },
    ...archiveOf("result.json", text),
  }));
  const jobs = left.map(({ id, part }) => ({
    ...{ id, name: `test (${part})`, conclusion: "success" },
    steps: [{ name: "Hand over the result", conclusion: "success" }],
  }));
  const artifacts = left.map(({ id, part, hash }) => ({
    ...{ id, name: `result-${part}`, expired: false, digest: `sha256:${hash}` },
    workflow_run: { id: 9 },
  }));
  return {
    "runs/9/jobs": JSON.stringify({ jobs }),
    "runs/9/artifacts": JSON.stringify({ artifacts }),
    // With colours, as a real log has them.
    ...Object.fromEntries(
      left.flatMap(({ id, hash, archive }) => [
        [
          `jobs/${id}/logs`,
          `2027-02-05T03:00:00.0Z \u001b[36;1mecho\u001b[0m\n2027-02-05T03:00:00.1Z night-watch-result ${hash}\n`,
        ],
        [`artifacts/${id}/zip`, archive],
      ]),
    ),
  };
}
