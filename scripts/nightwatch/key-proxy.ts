import { createHash, timingSafeEqual } from "node:crypto";
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { pathToFileURL } from "node:url";
import { readRequest, Refused, type ApiRequest } from "./key-proxy-request.ts";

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
/** For a request to arrive in full, from this very computer. */
const LONGEST_ARRIVAL_MS = 30_000;
const MOST_CONNECTIONS = 20;
/** Of an answer with an error, in characters. */
const LARGEST_COMPLAINT = 10_000;
const MOST_AT_ONCE = 3;
/** Of an answer, in tokens. Claude Code is told the same, see `claude.ts`. */
const LONGEST_ANSWER = 32_000;
/** What the API may add to a request by itself, such as how tools are used. */
const TOKENS_ADDED = 2_000;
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

/** What an answer says that it took, in tokens. */
interface Usage {
  input: number;
  output: number;
  cacheRead: number;
  written: number;
  writtenForAnHour: number;
}

const dollarsFor = (price: Price, usage: Usage): number => {
  const { input, output, cacheRead, written, writtenForAnHour } = usage;
  const forAnHour = Math.min(written, writtenForAnHour);
  const asInput = input + (written - forAnHour) * WRITE_FOR_MINUTES + forAnHour * WRITE_FOR_AN_HOUR;
  return (asInput * price.input + cacheRead * price.cacheRead + output * price.output) / MILLION;
};

/** The most that a request can cost. */
function mostFor({ body, images, isForAnHour, longest }: ApiRequest, price: Price): number {
  const bytes = images.reduce((rest, length) => rest - length, Buffer.byteLength(body));
  // No token has less than a byte. Usual text has three or four, so this is far too much, but certain.
  const written = bytes + images.length * TOKENS_FOR_IMAGE + TOKENS_ADDED;
  const writtenForAnHour = isForAnHour ? written : 0;
  return dollarsFor(price, { input: 0, output: longest, cacheRead: 0, written, writtenForAnHour });
}

/** Reads what an answer took, whether it comes at once or in events. */
function usageReader(): { read: (text: string) => void; usage: () => Usage | undefined } {
  let rest = "";
  let found: Record<string, unknown> = {};
  let isComplete = false;
  const take = (text: string): void => {
    let value: Record<string, unknown>;
    try {
      value = (JSON.parse(text) ?? {}) as Record<string, unknown>;
    } catch {
      // Not all of it has come: without a complete usage the most it can have been counts.
      return;
    }
    const { type, usage, message } = value as { type?: unknown; usage?: object; message?: unknown };
    found = { ...found, ...((message as { usage?: object } | undefined)?.usage ?? usage) };
    if (type === "message_delta" || type === "message") isComplete = usage !== undefined;
  };
  return {
    read(text) {
      const lines = (rest + text).split("\n");
      rest = lines.pop() ?? "";
      for (const line of lines) if (line.startsWith("data:")) take(line.slice("data:".length));
    },
    usage() {
      take(rest);
      const kept = (found.cache_creation ?? {}) as Record<string, unknown>;
      const usage = {
        input: found.input_tokens,
        output: found.output_tokens,
        cacheRead: found.cache_read_input_tokens ?? 0,
        written: found.cache_creation_input_tokens ?? 0,
        writtenForAnHour: kept.ephemeral_1h_input_tokens ?? 0,
      };
      // Anything but a number would switch the limit off.
      const isCounted = Object.values(usage).every(
        (one) => Number.isFinite(one) && Number(one) >= 0,
      );
      return isComplete && isCounted ? (usage as Usage) : undefined;
    },
  };
}

const LONGEST_REASON = 300;
/** What the API says about a request that it refuses: a kind, such as `authentication_error`, and a text. */
function reasonOf(text: string): { kind?: string; message?: string } {
  let error: Record<string, unknown>;
  try {
    const { error: found } = (JSON.parse(text) ?? {}) as { error?: unknown };
    error = (found ?? {}) as Record<string, unknown>;
  } catch {
    // Something between us and the API may answer in its own way. The status is known all the same.
    return {};
  }
  const { type: kind, message } = error;
  if (typeof kind !== "string" || !/^[a-z_]{1,50}$/.test(kind)) return {};
  if (typeof message !== "string") return { kind };
  return { kind, message: message.replace(/[^\x20-\x7e]+/g, " ").slice(0, LONGEST_REASON) };
}

async function contentOf(request: IncomingMessage): Promise<Buffer> {
  const parts: Buffer[] = [];
  let size = 0;
  for await (const part of request as AsyncIterable<Buffer>) {
    size += part.length;
    if (size > LARGEST_REQUEST) throw new Refused("so many bytes");
    parts.push(part);
  }
  return Buffer.concat(parts);
}

const PASSED_BACK = /^(content-type|retry-after|request-id|x-should-retry|anthropic-ratelimit-.+)$/;
const hashOf = (text: string): Buffer => createHash("sha256").update(text).digest();

/** Answers that nothing was sent on. When an answer has begun already, it breaks off. */
function refuse(response: ServerResponse, status: number, message: string): void {
  console.log(`${status}: ${message}`);
  if (response.headersSent) {
    response.destroy();
    return;
  }
  const isForLater = status === 429;
  response.writeHead(status, {
    "content-type": "application/json",
    "x-should-retry": String(isForLater),
    connection: "close",
    ...(isForLater && { "retry-after": "2" }),
  });
  const error = { type: "invalid_request_error", message: `Night watch: ${message}` };
  response.end(JSON.stringify({ type: "error", error }));
}

export interface ProxyOptions {
  key: string;
  /** What Claude shows instead of the key. Its commands do not know it. */
  word: string;
  /** What all requests together may cost. */
  dollars: number;
  /** Another one only for tests. */
  api?: string;
}

export function keyProxy({ key, word, dollars, api = API }: ProxyOptions): Server {
  if (![key, word].every((one) => /^[\x21-\x7e]{20,}$/.test(one)))
    throw new Error("There is no key");
  if (!(dollars > 0 && Number.isFinite(dollars))) throw new Error("There is no limit");
  let settled = 0;
  let isClosed = false;
  let answered = 0;
  /** Why the last one was not answered, for whoever reads about the run. */
  let refusal: string | undefined;
  const turnDown = (response: ServerResponse, status: number, message: string): void => {
    refusal = `${status}: ${message}`;
    refuse(response, status, message);
  };
  /** The most that each request on its way can cost. */
  const underway = new Map<symbol, number>();
  const setAside = (): number => [...underway.values()].reduce((sum, one) => sum + one, 0);

  async function pass(request: IncomingMessage, response: ServerResponse): Promise<void> {
    const { "anthropic-beta": betas = "", "anthropic-version": version = "" } = request.headers;
    const asked = readRequest(await contentOf(request), String(betas));
    const price = PRICES.find(([name]) => name.test(asked.model))?.[1];
    if (!price) throw new Refused("a model whose price is not known");
    if (asked.longest > LONGEST_ANSWER) throw new Refused("an answer of that length");
    if (!/^\d{4}-\d\d-\d\d$/.test(String(version))) throw new Refused("a version of that name");
    const highest = mostFor(asked, price);
    // From here to where it is set aside nothing may wait, or two requests could take the same rest.
    if (isClosed) return refuse(response, 403, "This run has ended");
    if (underway.size >= MOST_AT_ONCE) return refuse(response, 429, "Too many at once");
    if (settled + setAside() + highest > dollars)
      return turnDown(response, 403, "The limit of this run is reached");
    const id = Symbol("request");
    underway.set(id, highest);
    // Kept when it breaks off or does not say what it cost.
    let cost = highest;
    try {
      const answer = await fetch(`${api}/v1/messages${asked.betas && "?beta=true"}`, {
        method: "POST",
        headers: {
          "x-api-key": key,
          "content-type": "application/json",
          "anthropic-version": String(version),
          ...(asked.betas && { "anthropic-beta": asked.betas }),
        },
        body: asked.body,
        redirect: "error",
      });
      // Already now: when the run ends, one may still be on its way.
      if (answer.ok) answered += 1;
      const back = [...answer.headers].filter(([name]) => PASSED_BACK.test(name));
      response.writeHead(answer.status, Object.fromEntries(back));
      const reader = usageReader();
      const decoder = new TextDecoder();
      let complaint = "";
      // Read to the end even when nobody listens any more: it costs the same.
      for await (const part of answer.body ?? []) {
        const text = decoder.decode(part as Uint8Array, { stream: true });
        reader.read(text);
        if (!answer.ok && complaint.length < LARGEST_COMPLAINT) complaint += text;
        if (!response.destroyed) response.write(part);
      }
      const usage = reader.usage();
      if (usage) cost = dollarsFor(price, usage);
      // An answer that came to its end and says that there was an error costs nothing.
      else if (!answer.ok) cost = 0;
      if (!answer.ok) {
        const { kind, message } = reasonOf(complaint);
        refusal = [`${answer.status}: The API refused`, kind].filter(Boolean).join(": ");
        console.log([refusal, message].filter(Boolean).join(": "));
      }
      response.end();
    } catch (error) {
      turnDown(response, 502, `The API did not answer to the end: ${(error as Error).name}`);
    } finally {
      underway.delete(id);
      settled += cost;
    }
  }

  async function answer(request: IncomingMessage, response: ServerResponse): Promise<void> {
    const { method, url, headers } = request;
    if (!timingSafeEqual(hashOf(String(headers["x-api-key"])), hashOf(word)))
      return refuse(response, 401, "Who are you?");
    const isEnd = method === "POST" && url === "/close";
    // First closed, then read: what is on its way counts with the most that it can cost.
    if (isEnd) isClosed = true;
    if (isEnd || (method === "GET" && url === "/spent")) {
      response.writeHead(200, { "content-type": "application/json" });
      response.end(JSON.stringify({ dollars: settled + setAside(), answered, refusal }));
      return;
    }
    if (method === "POST" && /^\/v1\/messages(\?beta=true)?$/.test(url ?? ""))
      return pass(request, response);
    turnDown(response, 403, "Only messages are let through");
  }

  const server = createServer((request, response) => {
    // Whoever asked may be gone.
    response.on("error", () => response.destroy());
    // Nothing that arrives may end the proxy: what it has counted would be lost.
    answer(request, response).catch((error: unknown) => {
      const isRefused = error instanceof Refused;
      turnDown(response, 400, isRefused ? `Not let through: ${error.message}` : "Not understood");
    });
  });
  server.requestTimeout = LONGEST_ARRIVAL_MS;
  server.maxConnections = MOST_CONNECTIONS;
  return server;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const dollars = Number(process.argv[2]);
  // Only for a trial with a made-up key, and only on this very computer.
  const api = process.argv[3];
  if (api !== undefined && !/^http:\/\/127\.0\.0\.1:\d+$/.test(api))
    throw new Error("The key goes to nobody but its API");
  let input = "";
  // Neither arguments nor variables: both could be looked up.
  for await (const part of process.stdin.setEncoding("utf8")) input += part as string;
  const [key = "", word = ""] = input.split("\n");
  keyProxy({ key, word, dollars, api }).listen(PORT, "127.0.0.1", () => console.log("Ready"));
}
