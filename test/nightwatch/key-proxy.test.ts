// @vitest-environment node
import { createServer, type Server, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { keyProxy } from "../../scripts/nightwatch/key-proxy";
import { unknownIn } from "../../scripts/nightwatch/key-proxy-request";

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
        request.resume().on("end", () => reply(response));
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
      headers: { "x-api-key": WORD, cookie: "c=d", ...headers },
      body: JSON.stringify(body),
    });
  const spentAt = async (proxy: string): Promise<number> => {
    const answer = await fetch(`${proxy}/spent`, { headers: { "x-api-key": WORD } });
    return ((await answer.json()) as { dollars: number }).dollars;
  };

  beforeEach(() => {
    servers = [];
    received = [];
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
    reply = replyWith(JSON.stringify({ type: "message", usage: { ...usage, output_tokens: 0 } }));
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
    const proxy = await startProxy(0.05);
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
      // 200,000 tokens at 4 dollars for a million, a quarter more to keep them.
      expect(await setAsideFor(change)).toBeGreaterThanOrEqual(1);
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
      expect(await setAsideFor(message(text))).toBeGreaterThanOrEqual(1.6);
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

  it.each([
    ["another address of the API", {}, "/v1/files"],
    ["a batch", {}, "/v1/messages/batches"],
    ["another computer", {}, "/v1/messages@example.com"],
    ["a model without a known price", { model: "claude-new" }, undefined],
    ["a request without an end", { max_tokens: undefined }, undefined],
    ["an answer that is too long", { max_tokens: 128_000 }, undefined],
    ["a field that it does not know", { mcp_servers: [] }, undefined],
  ])("turns down %s", async (_, change, path) => {
    const proxy = await startProxy();
    expect((await send(proxy, { ...REQUEST, ...change }, { path })).status).toBe(403);
    expect(received).toEqual([]);
  });

  it("names what it turned down, but not what was in it", async () => {
    const proxy = await startProxy();
    await send(proxy, { ...REQUEST, "fetch\n::x": "https://example.com/secret" });
    const shown = vi.mocked(console.log).mock.calls.flat().join("\n");
    expect(shown).toBe("403: Not let through: request.fetch???x");
  });

  it("does not start without a key, a word or a limit", () => {
    expect(() => keyProxy({ key: "", word: WORD, dollars: 5 })).toThrow("no key");
    expect(() => keyProxy({ key: KEY, word: "", dollars: 5 })).toThrow("no key");
    expect(() => keyProxy({ key: KEY, word: WORD, dollars: Number.NaN })).toThrow("no limit");
  });
});

describe("what a request may hold", () => {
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
    expect(unknownIn(request, "effort-2025-11-24,claude-code-20250219")).toBeUndefined();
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
    ["a tool at the API", { ...REQUEST, tools: [{ type: "web_fetch_20260318" }] }, "tools[].type"],
    ["a summary at the API", { ...REQUEST, context_management: { edits: [{ type: "x" }] } }, "<x>"],
    ["a name that every object has", { ...REQUEST, constructor: 1 }, "constructor"],
    ["a list", [], "request"],
    ["without messages", { model: "a" }, "without messages"],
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
