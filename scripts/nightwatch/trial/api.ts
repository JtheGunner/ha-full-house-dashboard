import { createServer } from "node:http";
import { answersIn, eventsFor, isWork, type Asked, type ToolUse } from "../stand-in.ts";
import { scriptIn, WHERE } from "./script.ts";
import { API_PORT, KEY } from "./workflow.ts";

/**
 * Stands for the API of Claude on this computer. It follows `script.ts`, whatever it is asked, and
 * writes what each tool answered into its log.
 */
/** Every line with a mark, so that none can be taken for an order to GitHub. */
const note = (text: string): void => {
  for (const line of text.split(/[\r\n]+/)) console.log(`| ${line}`);
};
/** How far it is stands in the request itself. After the first tool that failed there is no next one. */
export function nextFor(asked: Asked): { use?: ToolUse; last?: string; failure?: string } {
  if (!isWork(asked)) return {};
  const answers = answersIn(asked);
  const last = answers.at(-1)?.text;
  const folder = /^\/.+$/m.exec(answers[0]?.text ?? "")?.[0];
  const failed = answers.find(({ isError }) => isError) ?? (folder ? undefined : answers[0]);
  if (failed) return { last, failure: failed.text || "It said nothing" };
  return { use: folder ? scriptIn(folder)[answers.length] : WHERE, last };
}

if (import.meta.main)
  createServer(async (request, response) => {
    if (request.method === "GET") {
      response.end("Ready\n");
      return;
    }
    let text = "";
    for await (const part of request.setEncoding("utf8")) text += part as string;
    // Claude's commands could try to ask it past the proxy.
    if (request.headers["x-api-key"] !== KEY) {
      note("Somebody without the key has asked");
      response.writeHead(401).end();
      return;
    }
    const asked = JSON.parse(text) as Asked;
    const { use, last, failure } = nextFor(asked);
    if (last !== undefined) note(last.slice(0, 5_000));
    if (failure !== undefined) {
      // In one line, which the workflow and `outcome.ts` look for.
      note(`stopped: ${failure.replace(/\s+/g, " ").slice(0, 500)}`);
      // Claude Code does not ask again after this one.
      const error = { type: "invalid_request_error", message: "The trial has stopped" };
      response.writeHead(400, { "content-type": "application/json" });
      response.end(JSON.stringify({ type: "error", error }));
      return;
    }
    if (use) note(`=> ${use[0]} ${JSON.stringify(use[1]).slice(0, 300)}`);
    response.writeHead(200, { "content-type": "text/event-stream" });
    response.end(eventsFor(asked.model ?? "", use));
  }).listen(API_PORT, "127.0.0.1");
