import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { pathToFileURL } from "node:url";

/**
 * Stands between Claude and its API and adds the key there, so that Claude works without it. It runs as
 * another user of the computer, whose memory and environment Claude cannot read. For that it is one file
 * that needs nothing else.
 *
 * It lets through requests for messages alone, with models whose price it knows, and counts what they
 * cost. A request that is on its way when the limit is reached still ends: the limit that always holds
 * is the one of the workspace in the Console of Anthropic.
 */
const API = "https://api.anthropic.com";
const PORT = 8787;
const LARGEST_REQUEST = 32 * 1024 * 1024;

interface Price {
  input: number;
  output: number;
  cacheRead: number;
}

/** Dollars for a million tokens. A model that is missing here is not let through. */
const PRICES: [RegExp, Price][] = [
  [/^claude-opus-5-[56]$/, { input: 4, output: 20, cacheRead: 0.2 }],
  [/^claude-sonnet-5-[56]$/, { input: 2, output: 10, cacheRead: 0.1 }],
  // The higher of its two prices, which is the one for long requests.
  [/^claude-haiku-5-5$/, { input: 0.5, output: 2.5, cacheRead: 0.05 }],
  [/^claude-haiku-4-5(-\d{8})?$/, { input: 1, output: 5, cacheRead: 0.1 }],
];
const WRITE_FOR_MINUTES = 1.25;
const WRITE_FOR_AN_HOUR = 2;
const MILLION = 1_000_000;

interface Usage {
  input_tokens?: number;
  output_tokens?: number;
  cache_read_input_tokens?: number;
  cache_creation_input_tokens?: number;
  cache_creation?: { ephemeral_1h_input_tokens?: number };
}

const priceOf = (model: unknown): Price | undefined =>
  typeof model === "string" ? PRICES.find(([name]) => name.test(model))?.[1] : undefined;

export function dollarsFor(price: Price, usage: Usage): number {
  const written = usage.cache_creation_input_tokens ?? 0;
  const forAnHour = Math.min(written, usage.cache_creation?.ephemeral_1h_input_tokens ?? 0);
  const input =
    (usage.input_tokens ?? 0) +
    (written - forAnHour) * WRITE_FOR_MINUTES +
    forAnHour * WRITE_FOR_AN_HOUR;
  const read = (usage.cache_read_input_tokens ?? 0) * price.cacheRead;
  return (input * price.input + read + (usage.output_tokens ?? 0) * price.output) / MILLION;
}

/** What makes a request cost more than its tokens, or lets the API itself reach other computers. */
function objectionTo(body: Record<string, unknown>): string | undefined {
  if (!priceOf(body.model)) return "The price of this model is not known";
  if (!(Number.isSafeInteger(body.max_tokens) && Number(body.max_tokens) >= 0))
    return "It has to say how long the answer may get";
  for (const name of ["mcp_servers", "fallbacks", "speed", "inference_geo", "container"])
    if (body[name] !== undefined) return `${name} is not let through`;
  const tools = Array.isArray(body.tools) ? (body.tools as { type?: unknown }[]) : [];
  const isOwn = tools.every(({ type }) => type === undefined || type === "custom");
  return isOwn ? undefined : "Tools that run at the API are not let through";
}

/** Reads the usage out of an answer, whether it comes at once or in events. */
function usageReader(): { read: (text: string) => void; usage: () => Usage | undefined } {
  let rest = "";
  let found: Usage | undefined;
  let isComplete = false;
  const take = (text: string): void => {
    let value: { type?: string; usage?: Usage; message?: { usage?: Usage } };
    try {
      value = JSON.parse(text) as typeof value;
    } catch {
      // Not all of it has come: without a complete usage the most it can have been counts.
      return;
    }
    const usage = value.usage ?? value.message?.usage;
    if (usage) found = { ...found, ...usage };
    if (value.type === "message_delta" || value.type === "message") isComplete = Boolean(usage);
  };
  return {
    read(text) {
      const lines = (rest + text).split("\n");
      rest = lines.pop() ?? "";
      for (const line of lines) if (line.startsWith("data:")) take(line.slice("data:".length));
    },
    usage() {
      take(rest);
      return isComplete ? found : undefined;
    },
  };
}

async function bodyOf(request: IncomingMessage): Promise<Buffer | undefined> {
  const parts: Buffer[] = [];
  let size = 0;
  for await (const part of request as AsyncIterable<Buffer>) {
    size += part.length;
    if (size > LARGEST_REQUEST) return undefined;
    parts.push(part);
  }
  return Buffer.concat(parts);
}

function parsed(body: Buffer): Record<string, unknown> | undefined {
  try {
    const value: unknown = JSON.parse(body.toString("utf8"));
    return value && typeof value === "object" ? (value as Record<string, unknown>) : undefined;
  } catch {
    // Answered as a request that is not understood.
    return undefined;
  }
}

const PASSED_TO_API = ["accept", "anthropic-beta", "anthropic-version", "content-type"];
const PASSED_BACK = /^(content-type|retry-after|request-id|x-should-retry|anthropic-ratelimit-.+)$/;

export interface ProxyOptions {
  key: string;
  /** What all requests together may cost. */
  dollars: number;
  /** Another one only for tests. */
  api?: string;
}

export function keyProxy({ key, dollars, api = API }: ProxyOptions): Server {
  if (!/^[\x21-\x7e]{20,}$/.test(key)) throw new Error("There is no key");
  if (!(dollars > 0 && Number.isFinite(dollars))) throw new Error("There is no limit");
  let settled = 0;
  /** The most that each request on its way can cost. */
  const underway = new Map<symbol, number>();

  const refuse = (response: ServerResponse, status: number, message: string): void => {
    response.writeHead(status, { "content-type": "application/json", "x-should-retry": "false" });
    const error = { type: "invalid_request_error", message: `Night watch: ${message}` };
    response.end(JSON.stringify({ type: "error", error }));
  };

  async function pass(request: IncomingMessage, response: ServerResponse): Promise<void> {
    const body = await bodyOf(request);
    const content = body && parsed(body);
    if (!body || !content) return refuse(response, 400, "This request is not understood");
    const objection = objectionTo(content);
    if (objection) return refuse(response, 403, objection);
    if (settled >= dollars) return refuse(response, 403, "The limit of this run is reached");

    const price = priceOf(content.model)!;
    const id = Symbol("request");
    // No token is shorter than a byte; text has about three or four.
    const most = { input_tokens: body.length / 3, output_tokens: Number(content.max_tokens) };
    const highest = dollarsFor(price, most);
    underway.set(id, highest);
    let cost = highest;
    try {
      const headers = new Headers({ "x-api-key": key });
      for (const name of PASSED_TO_API) {
        const value = request.headers[name];
        if (value !== undefined) headers.set(name, String(value));
      }
      const url = `${api}/v1/messages${request.url!.slice("/v1/messages".length)}`;
      const answer = await fetch(url, {
        method: "POST",
        headers,
        body: new Uint8Array(body),
        redirect: "error",
      });
      const back = [...answer.headers].filter(([name]) => PASSED_BACK.test(name));
      response.writeHead(answer.status, Object.fromEntries(back));
      const reader = usageReader();
      const decoder = new TextDecoder();
      // Read to the end even when nobody listens any more: it costs the same.
      for await (const part of answer.body ?? []) {
        reader.read(decoder.decode(part as Uint8Array, { stream: true }));
        if (!response.destroyed) response.write(part);
      }
      const usage = reader.usage();
      if (usage) cost = dollarsFor(price, usage);
      else if (!answer.ok) cost = 0;
      response.end();
    } catch (error) {
      // The message may name the address, but never the key.
      console.error(`A request failed: ${(error as Error).name}`);
      if (response.headersSent) response.destroy();
      else refuse(response, 502, "The API cannot be reached");
    } finally {
      underway.delete(id);
      settled += cost;
    }
  }

  return createServer((request, response) => {
    const { method, url } = request;
    if (method === "GET" && url === "/spent") {
      const open = [...underway.values()].reduce((sum, one) => sum + one, 0);
      response.writeHead(200, { "content-type": "application/json" });
      response.end(JSON.stringify({ dollars: settled + open }));
      return;
    }
    const isForMessages = url === "/v1/messages" || url === "/v1/messages?beta=true";
    if (method !== "POST" || !isForMessages) {
      refuse(response, 403, "Only messages are let through");
      return;
    }
    void pass(request, response);
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const dollars = Number(process.argv[2]);
  let key = "";
  // Neither an argument nor a variable: both could be looked up.
  for await (const part of process.stdin.setEncoding("utf8")) key += part as string;
  keyProxy({ key: key.trim(), dollars }).listen(PORT, "127.0.0.1", () => console.log("Ready"));
}
