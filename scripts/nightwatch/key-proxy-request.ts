/**
 * What `key-proxy.ts` lets through: the requests that Claude Code 2.1.358 makes for a repair, and nothing
 * else. With a field that is not known here, the API could be made to fetch an address or to run a tool,
 * and so carry something away. A newer Claude Code may need another field: add it by name, once it is
 * clear what it does.
 */
type Fields = Record<string, Check>;
/** Gives the place of the first thing that is not allowed. It never quotes a value. */
type Check = (value: unknown, place: string) => string | undefined;

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const nameOf = (text: string): string => text.replace(/[^\w.-]/g, "?").slice(0, 40);

/** Handed on as it is. Only for values that the API reads as text, numbers or a schema. */
const free: Check = () => undefined;
const simple: Check = (value, place) => (typeof value === "object" && value ? place : undefined);
const string: Check = (value, place) => (typeof value === "string" ? undefined : place);
const oneOf =
  (...allowed: unknown[]): Check =>
  (value, place) =>
    allowed.includes(value) ? undefined : place;
const listOf =
  (check: Check): Check =>
  (value, place) => {
    if (!Array.isArray(value)) return place;
    for (const one of value) {
      const objection = check(one, `${place}[]`);
      if (objection) return objection;
    }
    return undefined;
  };
const fields =
  (known: Fields): Check =>
  (value, place) => {
    if (!isObject(value)) return place;
    for (const [name, one] of Object.entries(value)) {
      const check = Object.hasOwn(known, name) ? known[name] : undefined;
      const objection = check ? check(one, `${place}.${name}`) : `${place}.${nameOf(name)}`;
      if (objection) return objection;
    }
    return undefined;
  };
/** An object whose `type` says which fields it has. */
const typed =
  (known: Record<string, Fields>): Check =>
  (value, place) => {
    const type = isObject(value) && typeof value.type === "string" ? value.type : "";
    if (!Object.hasOwn(known, type)) return `${place}<${nameOf(type)}>`;
    return fields({ type: simple, ...known[type] })(value, `${place}<${type}>`);
  };
const textOr =
  (check: Check): Check =>
  (value, place) =>
    typeof value === "string" ? undefined : check(value, place);

const cache_control = typed({ ephemeral: { ttl: oneOf("5m", "1h") } });
const text: Fields = { text: simple, cache_control };
const image: Fields = {
  source: typed({ base64: { media_type: simple, data: string } }),
  cache_control,
};
const block = typed({
  text,
  image,
  thinking: { thinking: simple, signature: simple },
  redacted_thinking: { data: simple },
  tool_use: { id: simple, name: simple, input: free, cache_control },
  tool_result: {
    tool_use_id: simple,
    is_error: simple,
    content: textOr(listOf(typed({ text, image }))),
    cache_control,
  },
});
const effort = simple;

const REQUEST = fields({
  model: simple,
  max_tokens: simple,
  stream: simple,
  system: textOr(listOf(typed({ text }))),
  messages: listOf(
    fields({
      role: oneOf("user", "assistant", "system"),
      content: textOr(listOf(block)),
      // Claude Code says with each message how hard to think.
      output_config: fields({ effort }),
    }),
  ),
  // Without a type they run at Claude Code and not at the API.
  tools: listOf(
    fields({
      type: oneOf("custom"),
      name: simple,
      description: simple,
      input_schema: free,
      // Claude Code names some of its tools without describing them at first.
      defer_loading: simple,
      cache_control,
    }),
  ),
  metadata: fields({ user_id: simple }),
  thinking: typed({ adaptive: { display: simple } }),
  // Only drops earlier thoughts.
  context_management: fields({
    edits: listOf(typed({ clear_thinking_20251015: { keep: simple } })),
  }),
  output_config: fields({ effort }),
});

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

/** The place of the first thing in a request that is not known, without what it holds. */
export function unknownIn(body: unknown, betas = ""): string | undefined {
  const names = betas.split(",").map((name) => name.trim());
  const beta = names.find((name) => name && !BETAS.has(name));
  if (beta !== undefined) return `beta ${nameOf(beta)}`;
  const isComplete = isObject(body) && Array.isArray(body.messages);
  return isComplete ? REQUEST(body, "request") : "request without messages";
}
