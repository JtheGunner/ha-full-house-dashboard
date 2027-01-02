// @vitest-environment node
import { createServer, type Server, type ServerResponse } from "node:http";
import { connect, type AddressInfo } from "node:net";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { keyProxy } from "../../scripts/nightwatch/key-proxy";
import { readRequest, Refused } from "../../scripts/nightwatch/key-proxy-request";

const KEY = "sk-ant-made-up-0123456789";
const WORD = "a-word-for-this-run-alone";
/** 0.02 dollars at the most, and a little for the request itself. */
const REQUEST = { model: "claude-opus-5-6", max_tokens: 1000, messages: [] };
const EVENTS = [
  {
    type: "message_start",
    message: {
      usage: { input_tokens: 100_000, cache_read_input_tokens: 1_000_000, output_tokens: 1 },
    },
  },
  { type: "message_delta", usage: { output_tokens: 10_000 } },
];
const inEvents = (events: object[]): string =>
  events.map((event) => `event: x\ndata: ${JSON.stringify(event)}\n\n`).join("");

beforeEach(() => void vi.spyOn(console, "log").mockImplementation(() => undefined));
beforeEach(() => void vi.spyOn(console, "error").mockImplementation(() => undefined));
afterEach(() => vi.restoreAllMocks());

describe("the proxy that has the key", () => {
  let servers: Server[];
  let received: { url?: string; key?: string | string[]; cookie?: string }[];
  let bodies: string[];
  let reply: (response: ServerResponse) => void;
  const replyWith =
    (text: string, status = 200) =>
    (response: ServerResponse): void => {
      response.writeHead(status, { "set-cookie": "a=b", "request-id": "r" });
      response.end(text);
    };
  const start = async (server: Server): Promise<string> => {
    servers.push(server);
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  };
  const startProxy = async (dollars = 5): Promise<string> => {
    const api = await start(
      createServer((request, response) => {
        const { url, headers } = request;
        received.push({ url, key: headers["x-api-key"], cookie: headers.cookie });
        let body = "";
        request.setEncoding("utf8").on("data", (part: string) => (body += part));
        request.on("end", () => {
          bodies.push(body);
          reply(response);
        });
      }),
    );
    return start(keyProxy({ key: KEY, word: WORD, dollars, api }));
  };
  const send = (
    proxy: string,
    body: object = REQUEST,
    { path = "/v1/messages?beta=true", headers = {} } = {},
  ): Promise<Response> =>
    fetch(proxy + path, {
      method: "POST",
      headers: {
        "x-api-key": WORD,
        "anthropic-version": "2023-06-01",
        "anthropic-beta": "effort-2025-11-24",
        cookie: "c=d",
        ...headers,
      },
      body: JSON.stringify(body),
    });
  const spentAt = async (proxy: string): Promise<number> => {
    const answer = await fetch(`${proxy}/spent`, { headers: { "x-api-key": WORD } });
    return ((await answer.json()) as { dollars: number }).dollars;
  };

  beforeEach(() => {
    servers = [];
    received = [];
    bodies = [];
    reply = replyWith(inEvents(EVENTS));
  });
  afterEach(() => {
    for (const server of servers) {
      server.close();
      server.closeAllConnections();
    }
  });

  it("adds the key, hands on the answer and counts what it cost", async () => {
    const proxy = await startProxy();
    const response = await send(proxy);
    expect(await response.text()).toBe(inEvents(EVENTS));
    expect(response.headers.get("request-id")).toBe("r");
    expect(response.headers.has("set-cookie")).toBe(false);
    expect(received).toEqual([{ url: "/v1/messages?beta=true", key: KEY, cookie: undefined }]);
    // 0.4 for what was new, 0.2 for what was read again, 0.2 for the answer.
    expect(await spentAt(proxy)).toBeCloseTo(0.8);
  });

  it("counts an answer that comes at once, and what is kept for longer", async () => {
    const written = { cache_creation_input_tokens: 300_000 };
    const usage = { ...written, cache_creation: { ephemeral_1h_input_tokens: 100_000 } };
    reply = replyWith(
      JSON.stringify({ type: "message", usage: { ...usage, input_tokens: 0, output_tokens: 0 } }),
    );
    const proxy = await startProxy();
    await (await send(proxy)).text();
    expect(await spentAt(proxy)).toBeCloseTo(0.2 * 4 * 1.25 + 0.1 * 4 * 2);
  });

  it("answers nobody who does not know the word", async () => {
    const proxy = await startProxy();
    for (const key of ["none", KEY, ""]) {
      expect((await send(proxy, REQUEST, { headers: { "x-api-key": key } })).status).toBe(401);
    }
    expect((await fetch(`${proxy}/spent`)).status).toBe(401);
    expect(received).toEqual([]);
  });

  it("lets nothing through once it is closed, and then says what was spent at most", async () => {
    let end = (): void => undefined;
    const isHeld = new Promise<void>((resolve) => (end = resolve));
    const proxy = await startProxy();
    await (await send(proxy)).text();
    const usual = reply;
    reply = (...all) => void isHeld.then(() => usual(...all));
    const underway = send(proxy);
    await vi.waitFor(() => expect(received).toHaveLength(2));

    const close = (headers: Record<string, string>): Promise<Response> =>
      fetch(`${proxy}/close`, { method: "POST", headers });
    expect((await close({ "x-api-key": "none" })).status).toBe(401);
    const { dollars } = (await (await close({ "x-api-key": WORD })).json()) as { dollars: number };
    expect(dollars).toBeGreaterThan(0.8);
    const late = await send(proxy);
    expect(late.status).toBe(403);
    expect(await late.text()).toContain("has ended");
    expect(received).toHaveLength(2);
    end();
    await (await underway).text();
    expect(await spentAt(proxy)).toBeLessThanOrEqual(1.6001);
  });

  it("lets nothing through that could exceed the limit", async () => {
    const proxy = await startProxy(0.81);
    await (await send(proxy)).text();
    const response = await send(proxy);
    expect(response.status).toBe(403);
    expect(await response.text()).toContain("limit");
    expect(received).toHaveLength(1);
  });

  it("counts requests at the same time together before the first has ended", async () => {
    const waiting: ServerResponse[] = [];
    reply = (response) => void waiting.push(response);
    // Enough for two of them at the most that they can cost, but not for three.
    const proxy = await startProxy(0.07);
    const answers = [1, 2, 3].map(() => send(proxy));
    const refused = await Promise.race(answers);
    expect(refused.status).toBe(403);
    await vi.waitFor(() => expect(waiting).toHaveLength(2));
    expect(await spentAt(proxy)).toBeGreaterThan(0.04);
    const usage = { input_tokens: 0, output_tokens: 10 };
    for (const one of waiting) replyWith(JSON.stringify({ type: "message", usage }))(one);
    const statuses = (await Promise.all(answers)).map(({ status }) => status);
    expect(statuses.sort()).toEqual([200, 200, 403]);
    await Promise.all(answers.map(async (one) => (await one).text()));
    // What they did not need is free again.
    expect(await spentAt(proxy)).toBeLessThan(0.001);
    expect(received).toHaveLength(2);
  });

  describe("sets aside for a request", () => {
    const LONG = "a".repeat(400_000);
    const source = { type: "base64", media_type: "image/png", data: LONG };
    const use = (input: object): object => ({ type: "tool_use", id: "a", name: "Read", input });
    const message = (...content: object[]): object => ({ messages: [{ role: "user", content }] });
    const result = (content: unknown): object => ({
      type: "tool_result",
      tool_use_id: "a",
      content,
    });
    /** What is kept when the answer does not say what it cost. */
    const setAsideFor = async (change: object): Promise<number> => {
      reply = replyWith("{}");
      const proxy = await startProxy();
      expect((await send(proxy, { ...REQUEST, ...change })).status).toBe(200);
      return spentAt(proxy);
    };

    it.each<[string, object]>([
      ["the input of a tool", message(use({ source }))],
      ["the input of a tool that looks like a picture", message(use({ type: "image", source }))],
      [
        "the description of an input",
        { tools: [{ name: "a", input_schema: { default: source } }] },
      ],
      ["the result of a tool as text", message(result(JSON.stringify(source)))],
      ["a thought", message({ type: "thinking", thinking: "", signature: LONG })],
    ])("all bytes of %s", async (_, change) => {
      // 400,000 tokens at 4 dollars for a million, a quarter more to keep them.
      expect(await setAsideFor(change)).toBeGreaterThanOrEqual(2);
    });

    it("what a picture takes, and not its bytes", async () => {
      const image = { type: "image", source };
      const most = await setAsideFor(message(image, result([image])));
      expect(most).toBeGreaterThan(0.08);
      expect(most).toBeLessThan(0.15);
    });

    it("more when something is kept for an hour", async () => {
      const cache = { type: "ephemeral", ttl: "1h" };
      const text = { type: "text", text: LONG, cache_control: cache };
      expect(await setAsideFor(message(text))).toBeGreaterThanOrEqual(3.2);
    });
  });

  it("lets through three at once", async () => {
    const waiting: ServerResponse[] = [];
    reply = (response) => void waiting.push(response);
    const proxy = await startProxy();
    const answers = [1, 2, 3, 4].map(() => send(proxy));
    const refused = await Promise.race(answers);
    expect([refused.status, refused.headers.get("x-should-retry")]).toEqual([429, "true"]);
    await vi.waitFor(() => expect(waiting).toHaveLength(3));
    for (const one of waiting) replyWith("{}")(one);
    await Promise.all(answers);
  });

  it.each<[string, (response: ServerResponse) => void]>([
    ["ends early", replyWith(inEvents(EVENTS.slice(0, 1)))],
    ["does not say what it cost", replyWith("{}")],
    [
      "breaks off",
      (response) => {
        response.write(inEvents(EVENTS.slice(0, 1)));
        setTimeout(() => response.destroy(), 20);
      },
    ],
    ["never comes", (response) => void response.destroy()],
  ])("counts the most that it can be when an answer %s", async (_, how) => {
    reply = how;
    const proxy = await startProxy();
    await send(proxy, { ...REQUEST, max_tokens: 30_000 })
      .then((response) => response.text())
      .catch(() => undefined);
    await vi.waitFor(async () => expect(await spentAt(proxy)).toBeGreaterThanOrEqual(0.6));
  });

  it("counts nothing for a request that the API turned down", async () => {
    reply = replyWith('{"type":"error"}', 529);
    const proxy = await startProxy();
    expect((await send(proxy)).status).toBe(529);
    expect(await spentAt(proxy)).toBe(0);
  });

  describe("says at the end", () => {
    const close = async (proxy: string): Promise<unknown> =>
      (await fetch(`${proxy}/close`, { method: "POST", headers: { "x-api-key": WORD } })).json();

    it("how many requests the API has answered", async () => {
      reply = replyWith(inEvents(EVENTS));
      const proxy = await startProxy();
      await (await send(proxy)).text();
      await send(proxy, { ...REQUEST, mcp_servers: [] });
      expect(await close(proxy)).toMatchObject({
        answered: 1,
        refusal: "400: Not let through: request.mcp_servers",
      });
    });

    it("why none was, when the API refuses the key", async () => {
      const error = { type: "authentication_error", message: "invalid x-api-key" };
      reply = replyWith(JSON.stringify({ type: "error", error }), 401);
      const proxy = await startProxy();
      const answer = await send(proxy);
      expect(answer.status).toBe(401);
      // Claude Code still reads all of it.
      expect(await answer.json()).toEqual({ type: "error", error });
      const refusal = "401: The API refused: authentication_error";
      expect(await close(proxy)).toEqual({ dollars: 0, answered: 0, refusal });
      const shown = vi.mocked(console.log).mock.calls.flat().join("\n");
      expect(shown).toContain(`${refusal}: invalid x-api-key`);
    });

    it.each([
      "no JSON",
      '{"error":"x"}',
      '{"error":{"type":"a\\n::error::b"}}',
      "x".repeat(99_999),
    ])("only the status when the API gives no reason that is understood", async (text) => {
      reply = replyWith(text, 500);
      const proxy = await startProxy();
      expect(await (await send(proxy)).text()).toBe(text);
      expect(await close(proxy)).toMatchObject({ answered: 0, refusal: "500: The API refused" });
    });

    it("that it was answered while the answer is still coming", async () => {
      let end = (): void => undefined;
      reply = (response) => {
        response.writeHead(200);
        response.write("event: x\n");
        end = () => response.end();
      };
      const proxy = await startProxy();
      const answer = await send(proxy);
      expect(await close(proxy)).toMatchObject({ answered: 1 });
      end();
      await answer.text();
    });

    it("nothing about a refusal when there was none", async () => {
      expect(await close(await startProxy())).toEqual({ dollars: 0, answered: 0 });
    });

    it("not that somebody else asked without the word", async () => {
      const proxy = await startProxy();
      await send(proxy, REQUEST, { headers: { "x-api-key": "none" } });
      expect(await close(proxy)).toEqual({ dollars: 0, answered: 0 });
    });
  });

  it.each([
    ["a model without a known price", { model: "claude-new" }],
    ["a request without an end", { max_tokens: undefined }],
    ["an answer that is too long", { max_tokens: 128_000 }],
    ["a field that it does not know", { mcp_servers: [] }],
  ])("turns down %s", async (_, change) => {
    const proxy = await startProxy();
    expect((await send(proxy, { ...REQUEST, ...change })).status).toBe(400);
    expect(received).toEqual([]);
  });

  it.each([
    "/v1/files",
    "/v1/messages/batches",
    "/v1/messages@example.com",
    "/v1/messages?beta=true&x=1",
    "/v1/messages?beta=true%0d%0ax",
  ])("turns down the address %s", async (path) => {
    const proxy = await startProxy();
    expect((await send(proxy, REQUEST, { path })).status).toBe(403);
    expect(received).toEqual([]);
  });

  it("names what it turned down, but not what was in it", async () => {
    const proxy = await startProxy();
    await send(proxy, { ...REQUEST, "fetch\n::x": "https://example.com/secret" });
    const shown = vi.mocked(console.log).mock.calls.flat().join("\n");
    expect(shown).toBe("400: Not let through: request.fetch???x");
  });

  describe("goes on and sends nothing after", () => {
    const start = (size: number | string, more = ""): string =>
      `POST /v1/messages HTTP/1.1\r\nhost: a\r\nx-api-key: ${WORD}\r\nanthropic-version: 2023-06-01\r\n${more}content-length: ${size}\r\n\r\n`;
    const inParts = "transfer-encoding: chunked\r\n";
    const headWith = (more: string): string => start(0, more).replace("content-length: 0\r\n", "");
    /** Sends bytes as they are. Hangs up when told to, and gives back what came until the end. */
    const sendRaw = (proxy: string, bytes: string | Buffer, hangsUp = false): Promise<string> =>
      new Promise((resolve) => {
        const socket = connect(Number(new URL(proxy).port), "127.0.0.1");
        let answer = "";
        socket.on("data", (part) => (answer += part.toString()));
        socket.on("error", () => undefined).on("close", () => resolve(answer));
        socket.write(bytes, () => void (hangsUp && setTimeout(() => socket.destroy(), 20)));
      });
    const bodyOf = (text: string | Buffer): Buffer =>
      Buffer.concat([Buffer.from(start(Buffer.byteLength(text))), Buffer.from(text)]);
    const deep = "[".repeat(200_000) + "]".repeat(200_000);

    it.each<[string, string | Buffer, boolean?]>([
      ["something that is not JSON", bodyOf('{"model":')],
      ["nothing at all", bodyOf("")],
      ["null", bodyOf("null")],
      ["a number", bodyOf("1")],
      ["bytes that are no text", bodyOf(Buffer.from([0x7b, 0xff, 0xfe, 0x7d]))],
      ["a list in a list without an end", bodyOf(`{"messages":${deep}}`)],
      [
        "a picture without data",
        bodyOf(
          JSON.stringify({
            ...REQUEST,
            messages: [
              {
                role: "user",
                content: [{ type: "image", source: { type: "base64", media_type: "image/png" } }],
              },
            ],
          }),
        ),
      ],
      [
        "a picture without a source",
        bodyOf(
          JSON.stringify({
            ...REQUEST,
            messages: [{ role: "user", content: [{ type: "image" }] }],
          }),
        ),
      ],
      ["messages that are null", bodyOf(JSON.stringify({ ...REQUEST, messages: [null] }))],
      [
        "a prototype",
        bodyOf('{"__proto__":{"model":"claude-opus-5-6"},"max_tokens":1,"messages":[]}'),
      ],
      ["a request that is cut off", `${start(1000)}{"model"`, true],
      ["a part that is cut off", `${headWith(inParts)}ff\r\n{"model"`, true],
      ["a part without a size", `${headWith(inParts)}zz\r\n{}\r\n`],
      ["a length that is none", `${start("-5")}{}`],
      ["a length and parts at once", `${start(2, inParts)}0\r\n\r\n`],
      ["something that is not HTTP", "hello\r\n\r\n"],
      ["a way through to another computer", `CONNECT example.com:443 HTTP/1.1\r\nhost: a\r\n\r\n`],
    ])("%s", async (_, bytes, hangsUp) => {
      const proxy = await startProxy();
      const answer = await sendRaw(proxy, bytes, hangsUp);
      expect(answer).not.toMatch(/^HTTP\/1\.1 2/);
      expect(received).toEqual([]);
      expect(await spentAt(proxy)).toBe(0);
      expect((await send(proxy)).status).toBe(200);
    });

    it("more bytes than it takes", async () => {
      const proxy = await startProxy();
      const part = Buffer.alloc(33 * 1024 * 1024, "a");
      await sendRaw(proxy, Buffer.concat([Buffer.from(start(part.length)), part]));
      expect(received).toEqual([]);
      expect((await send(proxy)).status).toBe(200);
    });

    it("a request that does not arrive in time", () => {
      const proxy = keyProxy({ key: KEY, word: WORD, dollars: 1 });
      expect(proxy.requestTimeout).toBeGreaterThan(0);
      expect(proxy.requestTimeout).toBeLessThanOrEqual(30_000);
      expect(proxy.maxConnections).toBeLessThanOrEqual(20);
    });

    it("a second request without the word behind the first", async () => {
      const proxy = await startProxy();
      const second = bodyOf(JSON.stringify(REQUEST)).toString().replace(WORD, "none");
      await sendRaw(proxy, bodyOf("{}") + second);
      expect(received).toEqual([]);
    });

    it("a schema in a schema without an end", async () => {
      const proxy = await startProxy();
      const tools = [{ name: "a", input_schema: ["DEEP"] }];
      const text = JSON.stringify({ ...REQUEST, tools }).replace('"DEEP"', deep);
      const headers = { "x-api-key": WORD, "anthropic-version": "2023-06-01" };
      await fetch(`${proxy}/v1/messages`, { method: "POST", headers, body: text });
      expect((await send(proxy)).status).toBe(200);
    });
  });

  it("counts to the end when whoever asked has gone", async () => {
    let waiting: ServerResponse | undefined;
    reply = (response) => {
      waiting = response;
      response.write(inEvents(EVENTS.slice(0, 1)));
    };
    const proxy = await startProxy();
    const controller = new AbortController();
    const response = await fetch(`${proxy}/v1/messages`, {
      method: "POST",
      headers: { "x-api-key": WORD, "anthropic-version": "2023-06-01" },
      body: JSON.stringify(REQUEST),
      signal: controller.signal,
    });
    expect(response.status).toBe(200);
    controller.abort();
    await new Promise((resolve) => setTimeout(resolve, 20));
    waiting!.end(inEvents(EVENTS.slice(1)));
    await vi.waitFor(async () => expect(await spentAt(proxy)).toBeCloseTo(0.8));
  });

  it.each<[string, unknown]>([
    ["less than nothing", -1_000_000],
    ["a text", "1"],
    ["nothing", null],
    ["a number without an end", "1e999"],
  ])("does not take %s for what an answer cost", async (_, output_tokens) => {
    const text = JSON.stringify({ type: "message", usage: { input_tokens: 0, output_tokens } });
    reply = replyWith(text.replace('"1e999"', "1e999"));
    const proxy = await startProxy();
    await (await send(proxy)).text();
    expect(await spentAt(proxy)).toBeGreaterThanOrEqual(0.02);
  });

  it("never costs more than the limit, even when each byte is a token", async () => {
    const proxy = await startProxy();
    let billed = 0;
    reply = (response) => {
      const written = Buffer.byteLength(bodies.at(-1)!);
      billed += (written * 2 * 4 + 1000 * 20) / 1_000_000;
      const usage = {
        ...{ input_tokens: 0, output_tokens: 1000, cache_creation_input_tokens: written },
        cache_creation: { ephemeral_1h_input_tokens: written },
      };
      replyWith(JSON.stringify({ type: "message", usage }))(response);
    };
    const cache_control = { type: "ephemeral", ttl: "1h" };
    for (const size of [1_000_000, 500_000, 500_000]) {
      const block = { type: "text", text: "a".repeat(size), cache_control };
      const messages = [{ role: "user", content: [block] }];
      await (await send(proxy, { ...REQUEST, messages })).text();
    }
    expect(billed).toBeGreaterThan(1);
    expect(billed).toBeLessThanOrEqual(5);
  });

  it("sends on what it has read, and not what it was sent", async () => {
    const proxy = await startProxy();
    const twice = `{"max_tokens":128000,"max_tokens":1000, "model":"claude-new","model":"claude-opus-5-6","messages":[]}`;
    const response = await fetch(`${proxy}/v1/messages`, {
      method: "POST",
      headers: { "x-api-key": WORD, "anthropic-version": "2023-06-01" },
      body: twice,
    });
    await response.text();
    expect(bodies).toEqual(['{"max_tokens":1000,"model":"claude-opus-5-6","messages":[]}']);
  });

  it("does not start without a key, a word or a limit", () => {
    expect(() => keyProxy({ key: "", word: WORD, dollars: 5 })).toThrow("no key");
    expect(() => keyProxy({ key: KEY, word: "", dollars: 5 })).toThrow("no key");
    expect(() => keyProxy({ key: KEY, word: WORD, dollars: Number.NaN })).toThrow("no limit");
  });
});

describe("what a request may hold", () => {
  const unknownIn = (request: unknown, betas?: string): string | undefined => {
    try {
      readRequest(Buffer.from(JSON.stringify(request)), betas);
      return undefined;
    } catch (error) {
      expect(error).toBeInstanceOf(Refused);
      return (error as Error).message;
    }
  };
  const text = { type: "text", text: "a", cache_control: { type: "ephemeral", ttl: "1h" } };
  const image = { type: "image", source: { type: "base64", media_type: "image/png", data: "a" } };
  const result = (content: unknown): object => ({
    type: "tool_result",
    tool_use_id: "a",
    content,
  });
  const requestWith = (content: unknown): object => ({
    ...REQUEST,
    messages: [{ role: "user", content }],
  });
  const fromAddress = (type: string): object => ({
    type,
    source: { type: "url", url: "https://example.com/?secret" },
  });

  it("is what Claude Code sends", () => {
    const use = { type: "tool_use", id: "a", name: "Read", input: { source: { type: "url" } } };
    const request = {
      ...requestWith([text, image, use, result("a"), result([text, image])]),
      stream: true,
      system: [text],
      tools: [{ name: "Read", description: "a", input_schema: { type: "object" } }],
      metadata: { user_id: "a" },
      thinking: { type: "adaptive", display: "omitted" },
      context_management: { edits: [{ type: "clear_thinking_20251015", keep: "all" }] },
      output_config: { effort: "high" },
    };
    const betas = "effort-2025-11-24,claude-code-20250219";
    const read = readRequest(Buffer.from(JSON.stringify(request)), betas);
    expect(read).toMatchObject({ betas, longest: 1000, isForAnHour: true, images: [1, 1] });
    // Nothing is added, lost or put in another order, or what the API has kept would not be found.
    expect(read.body).toBe(JSON.stringify(request));
  });

  it.each<[string, object, string]>([
    ["a picture from an address", requestWith([fromAddress("image")]), "image>.source<url>"],
    ["a document", requestWith([fromAddress("document")]), "[]<document>"],
    [
      "an address in the result of a tool",
      requestWith([result([text, fromAddress("image")])]),
      "<tool_result>.content[]<image>.source<url>",
    ],
    ["a result in a result", requestWith([result([result("a")])]), "content[]<tool_result>"],
    ["a file", requestWith([{ type: "image", source: { type: "file", file_id: "a" } }]), "<file>"],
    [
      "an address beside the picture",
      requestWith([{ ...image, source: { ...image.source, url: "https://example.com" } }]),
      ".url",
    ],
    ["an address as an object", requestWith([{ type: "text", text: { url: "a" } }]), ".text"],
    ["an address for the system", { ...REQUEST, system: [fromAddress("image")] }, "system[]"],
    [
      "a tool at the API",
      { ...REQUEST, tools: [{ type: "web_fetch_20260318", name: "a", input_schema: {} }] },
      "tools[].type",
    ],
    ["a summary at the API", { ...REQUEST, context_management: { edits: [{ type: "x" }] } }, "<x>"],
    ["a name that every object has", { ...REQUEST, constructor: 1 }, "constructor"],
    ["a list", [], "request"],
    ["without messages", { model: "a", max_tokens: 1 }, "without messages"],
    [
      "a picture without text for data",
      requestWith([{ ...image, source: { ...image.source, data: 1 } }]),
      ".data",
    ],
  ])("is not %s", (_, request, place) => {
    expect(unknownIn(request)).toContain(place);
    expect(unknownIn(request)).not.toContain("example");
  });

  it("is not another way of talking to the API", () => {
    expect(unknownIn(REQUEST, "effort-2025-11-24, mcp-client-2025-11-20")).toContain("mcp-client");
  });
});
