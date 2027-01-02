import { createServer } from "node:http";
import { scriptIn, WHERE, type ToolUse } from "./script.ts";
import { API_PORT, KEY } from "./workflow.ts";

/**
 * Stands for the API of Claude on this computer. It follows `script.ts`, whatever it is asked, and
 * writes what each tool answered into its log.
 */
interface Block {
  type: string;
  content?: unknown;
}
export interface Asked {
  model?: string;
  messages?: { role: string; content: string | Block[] }[];
  tools?: { name: string }[];
}

/** Every line with a mark, so that none can be taken for an order to GitHub. */
const note = (text: string): void => {
  for (const line of text.split(/[\r\n]+/)) console.log(`| ${line}`);
};
const textOf = (content: unknown): string =>
  typeof content === "string"
    ? content
    : ((content ?? []) as { text?: string }[]).map(({ text = "" }) => text).join("\n");

/** How far it is stands in the request itself, which holds all that was said before. */
export function nextFor({ messages = [], tools = [] }: Asked): { use?: ToolUse; last?: string } {
  // Claude Code also asks small things beside its work.
  if (!tools.some(({ name }) => name === "Edit")) return {};
  const answers = messages
    .flatMap(({ content }) => (typeof content === "string" ? [] : content))
    .filter(({ type }) => type === "tool_result")
    .map(({ content }) => textOf(content));
  const folder = /^\/.+$/m.exec(answers[0] ?? "")?.[0] ?? "/unknown";
  const use = answers.length ? scriptIn(folder)[answers.length] : WHERE;
  return { use, last: answers.at(-1) };
}

function eventsFor(model: string, use: ToolUse | undefined): string {
  const event = (type: string, more: object = {}): string =>
    `event: ${type}\ndata: ${JSON.stringify({ type, ...more })}\n\n`;
  const block = use
    ? { type: "tool_use", id: `toolu_${Date.now()}`, name: use[0], input: {} }
    : { type: "text", text: "" };
  const delta = use
    ? { type: "input_json_delta", partial_json: JSON.stringify(use[1]) }
    : { type: "text_delta", text: "Done" };
  const message = {
    ...{ id: `msg_${Date.now()}`, type: "message", role: "assistant", model, content: [] },
    ...{ stop_reason: null, usage: { input_tokens: 1000, output_tokens: 1 } },
  };
  return [
    event("message_start", { message }),
    event("content_block_start", { index: 0, content_block: block }),
    event("content_block_delta", { index: 0, delta }),
    event("content_block_stop", { index: 0 }),
    event("message_delta", {
      delta: { stop_reason: use ? "tool_use" : "end_turn" },
      usage: { output_tokens: 100 },
    }),
    event("message_stop"),
  ].join("");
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
    const { use, last } = nextFor(asked);
    if (last !== undefined) note(last.slice(0, 5_000));
    if (use) note(`=> ${use[0]} ${JSON.stringify(use[1]).slice(0, 300)}`);
    response.writeHead(200, { "content-type": "text/event-stream" });
    response.end(eventsFor(asked.model ?? "", use));
  }).listen(API_PORT, "127.0.0.1");
