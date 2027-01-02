import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { join } from "node:path";
import { askClaude } from "./claude.ts";
import { run as runCommand, type Run } from "./command.ts";
import { answersIn, eventsFor, isWork, type Asked, type ToolUse } from "./stand-in.ts";

/**
 * Whether Claude Code can run a command in its sandbox here. A system can forbid that, as an update of
 * the image of GitHub did. Claude would then be paid for work that it cannot do. So Claude Code itself
 * runs one harmless command, with the settings of a repair, and an answer from this program instead of
 * the API: no key is needed and nothing is spent.
 */
const COMMAND: ToolUse = ["Bash", { command: "node -p '4700 + 11'", description: "Try" }];
const EXPECTED = "4711";
const END: ToolUse = ["StructuredOutput", { title: "Try", explanation: "Nothing was changed." }];
const SECONDS = 180;

/** Undefined when it works, and otherwise what was said instead. */
export async function whySandboxFails(
  root: string,
  { run = runCommand }: { run?: Run } = {},
): Promise<string | undefined> {
  const folder = join(root, "check");
  mkdirSync(folder);
  // Of a worktree, which a command may not change either.
  writeFileSync(join(folder, ".git"), "gitdir: /nowhere\n");
  let said: string | undefined;
  const server = createServer(async (request, response) => {
    if (request.method === "GET") {
      response.end(JSON.stringify({ dollars: 0 }));
      return;
    }
    let text = "";
    for await (const part of request.setEncoding("utf8")) text += part as string;
    const asked = JSON.parse(text) as Asked;
    const [answer] = answersIn(asked);
    if (isWork(asked)) said ??= answer?.text;
    const use = answer ? END : COMMAND;
    response.writeHead(200, { "content-type": "text/event-stream" });
    response.end(eventsFor(asked.model ?? "", isWork(asked) ? use : undefined));
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  try {
    const { problem } = await askClaude(
      { prompt: "Try it", folder, readable: [], limits: { seconds: SECONDS, dollars: 1 } },
      run,
      { proxy: `http://127.0.0.1:${port}`, word: "no-key-is-needed" },
    );
    if (said?.trim() === EXPECTED) return undefined;
    return said ?? problem ?? "It asked for no command";
  } finally {
    server.closeAllConnections();
    server.close();
    rmSync(folder, { recursive: true, force: true });
  }
}
