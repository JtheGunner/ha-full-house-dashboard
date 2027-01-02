// @vitest-environment node
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { keyProxy } from "../../scripts/nightwatch/key-proxy";

const KEY = "sk-ant-made-up-0123456789";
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

describe("the proxy that has the key", () => {
  let servers: Server[];
  let received: { url?: string; key?: string | string[]; cookie?: string }[];
  let answer: { status: number; text: string };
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
        request.resume();
        response.writeHead(answer.status, { "set-cookie": "a=b", "request-id": "r" });
        response.end(answer.text);
      }),
    );
    return start(keyProxy({ key: KEY, dollars, api }));
  };
  const send = (proxy: string, body: object = REQUEST, path = "/v1/messages?beta=true") =>
    fetch(proxy + path, {
      method: "POST",
      headers: { "x-api-key": "none", cookie: "c=d" },
      body: JSON.stringify(body),
    });
  const spentAt = async (proxy: string): Promise<number> =>
    ((await (await fetch(`${proxy}/spent`)).json()) as { dollars: number }).dollars;

  beforeEach(() => {
    servers = [];
    received = [];
    answer = { status: 200, text: inEvents(EVENTS) };
  });
  afterEach(() => {
    for (const server of servers) server.close();
  });

  it("adds the key, hands on the answer and counts what it cost", async () => {
    const proxy = await startProxy();
    const response = await send(proxy);
    expect(await response.text()).toBe(answer.text);
    expect(response.headers.get("request-id")).toBe("r");
    expect(response.headers.has("set-cookie")).toBe(false);
    expect(received).toEqual([{ url: "/v1/messages?beta=true", key: KEY, cookie: undefined }]);
    // 0.4 for what was new, 0.2 for what was read again, 0.2 for the answer.
    expect(await spentAt(proxy)).toBeCloseTo(0.8);
  });

  it("counts an answer that comes at once, and what is kept for longer", async () => {
    const written = { cache_creation_input_tokens: 300_000 };
    const usage = { ...written, cache_creation: { ephemeral_1h_input_tokens: 100_000 } };
    answer.text = JSON.stringify({ type: "message", usage: { ...usage, output_tokens: 0 } });
    const proxy = await startProxy();
    await (await send(proxy)).text();
    expect(await spentAt(proxy)).toBeCloseTo(0.2 * 4 * 1.25 + 0.1 * 4 * 2);
  });

  it("lets nothing through once the limit is reached", async () => {
    const proxy = await startProxy(0.5);
    await (await send(proxy)).text();
    const response = await send(proxy);
    expect(response.status).toBe(403);
    expect(await response.text()).toContain("limit");
    expect(received).toHaveLength(1);
  });

  it("counts the most that it can be when an answer breaks off", async () => {
    answer.text = inEvents(EVENTS.slice(0, 1));
    const proxy = await startProxy();
    await (await send(proxy, { ...REQUEST, max_tokens: 100_000 })).text();
    expect(await spentAt(proxy)).toBeGreaterThanOrEqual(2);
  });

  it("counts nothing for a request that the API turned down", async () => {
    answer = { status: 529, text: '{"type":"error"}' };
    const proxy = await startProxy();
    expect((await send(proxy)).status).toBe(529);
    expect(await spentAt(proxy)).toBe(0);
  });

  it.each([
    ["another address of the API", REQUEST, "/v1/files"],
    ["a batch", REQUEST, "/v1/messages/batches"],
    ["another computer", REQUEST, "/v1/messages@example.com"],
    ["a way around the path", REQUEST, "/v1/messages/../files"],
    ["a model without a known price", { ...REQUEST, model: "claude-new" }, undefined],
    ["a request without an end", { ...REQUEST, max_tokens: undefined }, undefined],
    ["a server of others", { ...REQUEST, mcp_servers: [] }, undefined],
    ["a tool at the API", { ...REQUEST, tools: [{ type: "web_fetch_20260318" }] }, undefined],
  ])("turns down %s", async (_, body, path) => {
    const proxy = await startProxy();
    expect((await send(proxy, body, path)).status).toBe(403);
    expect(received).toEqual([]);
  });

  it("does not start without a key or a limit", () => {
    expect(() => keyProxy({ key: "", dollars: 5 })).toThrow("no key");
    expect(() => keyProxy({ key: KEY, dollars: Number.NaN })).toThrow("no limit");
  });
});
