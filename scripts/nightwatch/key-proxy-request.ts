/**
 * What `key-proxy.ts` lets through: the requests that Claude Code 2.1.358 makes for a repair, and nothing
 * else. With a field that is not known here, the API could be made to fetch an address or to run a tool,
 * and so carry something away. A newer Claude Code may need another field: add it by name, once it is
 * clear what it does.
 *
 * A request is read once and built anew from what was understood. Only that is counted and sent on, so
 * that nothing can mean one thing here and another one at the API.
 */
export interface ApiRequest {
  /** What is sent on. */
  body: string;
  betas: string;
  model: string;
  /** Of the answer, in tokens. */
  longest: number;
  /** Something is kept for an hour, which costs more. */
  isForAnHour: boolean;
  /** Length of each picture, as it is in the body. */
  images: number[];
}

/** Names the place of what is not let through. It never quotes a value. */
export class Refused extends Error {}

type Reader = (value: unknown, place: string) => unknown;
type Fields = Record<string, Reader>;

const nameOf = (text: string): string => text.replace(/[^\w.-]/g, "?").slice(0, 40);
const when =
  (isRight: (value: unknown) => boolean): Reader =>
  (value, place) => {
    if (!isRight(value)) throw new Refused(place);
    return value;
  };
const text = when((value) => typeof value === "string");
const flag = when((value) => typeof value === "boolean");
const count = when((value) => Number.isSafeInteger(value) && Number(value) >= 0);
const oneOf = (...allowed: unknown[]): Reader => when((value) => allowed.includes(value));
/** Sent on as it is: a schema, or what Claude told a tool. The API takes both as text. */
const object = when((value) => typeof value === "object" && value !== null);

const listOf =
  (read: Reader): Reader =>
  (value, place) => {
    if (!Array.isArray(value)) throw new Refused(place);
    return value.map((one: unknown) => read(one, `${place}[]`));
  };
const fields =
  (known: Fields, needed: string[] = Object.keys(known)): Reader =>
  (value, place) => {
    if (typeof value !== "object" || value === null || Array.isArray(value))
      throw new Refused(place);
    const missing = needed.find((name) => !Object.hasOwn(value, name));
    if (missing) throw new Refused(`${place} without ${missing}`);
    const entries = Object.entries(value).map(([name, one]: [string, unknown]) => {
      if (!Object.hasOwn(known, name)) throw new Refused(`${place}.${nameOf(name)}`);
      return [name, known[name]!(one, `${place}.${name}`)];
    });
    return Object.fromEntries(entries);
  };
/** An object whose `type` says how it is read. */
const typed =
  (known: Record<string, Reader>): Reader =>
  (value, place) => {
    const { type } = (value ?? {}) as { type?: unknown };
    if (typeof type !== "string" || !Object.hasOwn(known, type))
      throw new Refused(`${place}<${typeof type === "string" ? nameOf(type) : ""}>`);
    return known[type]!(value, `${place}<${type}>`);
  };
const textOr =
  (read: Reader): Reader =>
  (value, place) =>
    typeof value === "string" ? value : read(value, place);

/** Reads a request and notes on the way what its price depends on. */
function readerFor(notes: Pick<ApiRequest, "images" | "isForAnHour">): Reader {
  const type = text;
  const ttl: Reader = (value, place) => {
    if (value === "1h") notes.isForAnHour = true;
    return oneOf("5m", "1h")(value, place);
  };
  const data: Reader = (value, place) => {
    notes.images.push((text(value, place) as string).length);
    return value;
  };
  const cache_control = typed({ ephemeral: fields({ type, ttl }, ["type"]) });
  const media_type = oneOf("image/png", "image/jpeg", "image/gif", "image/webp");
  const source = typed({ base64: fields({ type, media_type, data }) });
  const textBlock = fields({ type, text, cache_control }, ["type", "text"]);
  const image = fields({ type, source, cache_control }, ["type", "source"]);
  const result = textOr(listOf(typed({ text: textBlock, image })));
  const block = typed({
    text: textBlock,
    image,
    thinking: fields({ type, thinking: text, signature: text }),
    redacted_thinking: fields({ type, data: text }),
    tool_use: fields({ type, id: text, name: text, input: object, cache_control }, [
      ...["type", "id", "name", "input"],
    ]),
    tool_result: fields(
      { type, tool_use_id: text, is_error: flag, content: result, cache_control },
      ["type", "tool_use_id"],
    ),
  });
  // Claude Code says with single messages how hard to think.
  const effort = fields({ effort: text });
  const message = fields(
    {
      role: oneOf("user", "assistant", "system"),
      content: textOr(listOf(block)),
      output_config: effort,
    },
    ["role", "content"],
  );
  // Without a type they run at Claude Code and not at the API.
  const tool = fields(
    {
      type: oneOf("custom"),
      name: text,
      description: text,
      input_schema: object,
      // Claude Code names some of its tools without describing them at first.
      defer_loading: flag,
      cache_control,
    },
    ["name", "input_schema"],
  );
  // Only drops earlier thoughts.
  const edit = typed({ clear_thinking_20251015: fields({ type, keep: oneOf("all") }) });
  return fields(
    {
      model: text,
      max_tokens: count,
      stream: flag,
      system: textOr(listOf(typed({ text: textBlock }))),
      messages: listOf(message),
      tools: listOf(tool),
      metadata: fields({ user_id: text }),
      thinking: typed({ adaptive: fields({ type, display: text }, ["type"]) }),
      context_management: fields({ edits: listOf(edit) }),
      output_config: effort,
    },
    ["model", "max_tokens", "messages"],
  );
}

/** Ways of talking to the API that Claude Code turns on. None of them reaches another computer. */
const BETAS = new Set([
  "claude-code-20250219",
  "interleaved-thinking-2025-05-14",
  "context-management-2025-06-27",
  "per-turn-control-2026-07-01",
  "mid-conversation-tool-changes-2026-07-01",
  "thinking-token-count-2026-05-13",
  "effort-2025-11-24",
]);

function parse(content: Uint8Array): unknown {
  try {
    return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(content));
  } catch {
    // The message would quote the content.
    throw new Refused("something that is not JSON");
  }
}

/** Reads a request, or throws `Refused` for the first thing in it that is not known. */
export function readRequest(content: Uint8Array, betaNames = ""): ApiRequest {
  const betas = betaNames
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);
  const beta = betas.find((name) => !BETAS.has(name));
  if (beta) throw new Refused(`beta ${nameOf(beta)}`);
  const notes = { images: [], isForAnHour: false };
  const request = readerFor(notes)(parse(content), "request") as {
    model: string;
    max_tokens: number;
  };
  return {
    ...{ body: JSON.stringify(request), betas: betas.join(",") },
    ...{ model: request.model, longest: request.max_tokens },
    ...notes,
  };
}
