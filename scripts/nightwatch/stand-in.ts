/**
 * Talks like the API of Claude, for where Claude Code itself has to run and nothing may be spent: each
 * answer names one tool to use, whatever was asked.
 */
export type ToolUse = [name: string, input: Record<string, unknown>];

interface Block {
  type: string;
  content?: unknown;
  is_error?: boolean;
}
export interface Asked {
  model?: string;
  messages?: { role: string; content: string | Block[] }[];
  tools?: { name: string }[];
}

const textOf = (content: unknown): string =>
  typeof content === "string"
    ? content
    : ((content ?? []) as { text?: string }[]).map(({ text = "" }) => text).join("\n");

/** Claude Code also asks small things beside its work. */
export const isWork = ({ tools = [] }: Asked): boolean => tools.some(({ name }) => name === "Edit");

/** What every tool answered until now: the request holds all that was said before. */
export const answersIn = ({ messages = [] }: Asked): { text: string; isError: boolean }[] =>
  messages
    .flatMap(({ content }) => (typeof content === "string" ? [] : content))
    .filter(({ type }) => type === "tool_result")
    .map(({ content, is_error: isError = false }) => ({ text: textOf(content), isError }));

export function eventsFor(model: string, use: ToolUse | undefined): string {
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
