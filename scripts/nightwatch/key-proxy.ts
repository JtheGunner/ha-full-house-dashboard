import { createHash, timingSafeEqual } from "node:crypto";
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { pathToFileURL } from "node:url";
import { unknownIn } from "./key-proxy-request.ts";

/**
 * Stands between Claude and its API and adds the key there, so that Claude works without it. It runs as
 * another user of the computer, whose memory and environment Claude cannot read. For that it needs
 * nothing but this file and `key-proxy-request.ts`, which says what a request may hold.
 *
 * Before a request goes on, the most that it can cost is set aside, so that requests at the same time
 * cannot exceed the limit together. Whoever asks has to know a word that is made for each run.
 */
const API = "https://api.anthropic.com";
const PORT = 8787;
const LARGEST_REQUEST = 32 * 1024 * 1024;
const MOST_AT_ONCE = 3;
/** Of an answer, in tokens. Claude Code is told the same, see `claude.ts`. */
const LONGEST_ANSWER = 32_000;
/** Text has three or four bytes for a token, and seldom fewer than two. */
const BYTES_FOR_TOKEN = 2;
/** More than the largest picture takes. */
const TOKENS_FOR_IMAGE = 8_000;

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

interface Block {
  type: string;
  source?: { data: string };
  content?: string | Block[];
}
const blocksIn = (content: string | Block[] | undefined): Block[] =>
  Array.isArray(content) ? content : [];

/** Pictures where the API sees them as such. Whatever looks like one elsewhere is text and costs as much. */
function imagesIn({ messages }: Record<string, unknown>): string[] {
  const blocks = (messages as { content: string | Block[] }[]).flatMap(({ content }) =>
    blocksIn(content).flatMap((one) =>
      one.type === "tool_result" ? blocksIn(one.content) : [one],
    ),
  );
  return blocks.flatMap(({ type, source }) => (type === "image" && source ? [source.data] : []));
}

/** The most that a request can cost, or why it is not let through. Its fields are known by now. */
function mostFor(content: Record<string, unknown>, size: number): number | string {
  const price = priceOf(content.model);
  if (!price) return "The price of this model is not known";
  const { max_tokens: longest } = content;
  if (!Number.isSafeInteger(longest) || Number(longest) < 0 || Number(longest) > LONGEST_ANSWER)
    return `An answer may have ${LONGEST_ANSWER} tokens`;
  const images = imagesIn(content);
  const bytes = images.reduce((rest, data) => rest - data.length, size);
  const tokens = bytes / BYTES_FOR_TOKEN + images.length * TOKENS_FOR_IMAGE;
  const isForAnHour = JSON.stringify(content).includes('"ttl":"1h"');
  const input = tokens * (isForAnHour ? WRITE_FOR_AN_HOUR : WRITE_FOR_MINUTES);
  return dollarsFor(price, { input_tokens: input, output_tokens: Number(longest) });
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
    return JSON.parse(body.toString("utf8")) as Record<string, unknown>;
  } catch {
    // Answered as a request that is not understood.
    return undefined;
  }
}

const PASSED_TO_API = ["accept", "anthropic-beta", "anthropic-version", "content-type"];
const PASSED_BACK = /^(content-type|retry-after|request-id|x-should-retry|anthropic-ratelimit-.+)$/;

export interface ProxyOptions {
  key: string;
  /** What Claude shows instead of the key. Its commands do not know it. */
  word: string;
  /** What all requests together may cost. */
  dollars: number;
  /** Another one only for tests. */
  api?: string;
}

const hashOf = (text: string): Buffer => createHash("sha256").update(text).digest();

export function keyProxy({ key, word, dollars, api = API }: ProxyOptions): Server {
  if (![key, word].every((one) => /^[\x21-\x7e]{20,}$/.test(one)))
    throw new Error("There is no key");
  if (!(dollars > 0 && Number.isFinite(dollars))) throw new Error("There is no limit");
  let settled = 0;
  /** The most that each request on its way can cost. */
  const underway = new Map<symbol, number>();
  const setAside = (): number => [...underway.values()].reduce((sum, one) => sum + one, 0);

  const refuse = (response: ServerResponse, status: number, message: string): void => {
    console.log(`${status}: ${message}`);
    const isForLater = status === 429;
    response.writeHead(status, {
      "content-type": "application/json",
      "x-should-retry": String(isForLater),
      ...(isForLater && { "retry-after": "2" }),
    });
    const error = { type: "invalid_request_error", message: `Night watch: ${message}` };
    response.end(JSON.stringify({ type: "error", error }));
  };

  async function pass(request: IncomingMessage, response: ServerResponse): Promise<void> {
    const body = await bodyOf(request);
    const content = body && parsed(body);
    if (!body || !content) return refuse(response, 400, "This request is not understood");
    const unknown = unknownIn(content, String(request.headers["anthropic-beta"] ?? ""));
    if (unknown) return refuse(response, 403, `Not let through: ${unknown}`);
    const highest = mostFor(content, body.length);
    if (typeof highest === "string") return refuse(response, 403, highest);
    // From here to where it is set aside nothing may wait, or two requests could take the same rest.
    if (underway.size >= MOST_AT_ONCE) return refuse(response, 429, "Too many at once");
    if (settled + setAside() + highest > dollars)
      return refuse(response, 403, "The limit of this run is reached");
    const id = Symbol("request");
    underway.set(id, highest);

    const price = priceOf(content.model)!;
    // Kept when it breaks off or does not say what it cost.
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
      // An answer that came to its end and says that there was an error costs nothing.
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
    const { method, url, headers } = request;
    if (!timingSafeEqual(hashOf(String(headers["x-api-key"])), hashOf(word))) {
      refuse(response, 401, "Who are you?");
      return;
    }
    if (method === "GET" && url === "/spent") {
      response.writeHead(200, { "content-type": "application/json" });
      response.end(JSON.stringify({ dollars: settled + setAside() }));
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
  let input = "";
  // Neither arguments nor variables: both could be looked up.
  for await (const part of process.stdin.setEncoding("utf8")) input += part as string;
  const [key = "", word = ""] = input.split("\n");
  keyProxy({ key, word, dollars }).listen(PORT, "127.0.0.1", () => console.log("Ready"));
}
