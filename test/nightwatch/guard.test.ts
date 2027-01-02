import { describe, expect, it } from "vitest";
import { guard, type ChangedFile, type Review } from "../../scripts/nightwatch/guard";

const SPEC = "test/e2e/home.spec.ts";
const SOURCE = "src/cards/room.ts";

const change = (path: string, before?: string, after?: string): ChangedFile => ({
  path,
  before,
  after,
});

const TEST = `
import { expect, test } from "./support/fixtures";
const TIMEOUT_MS = 1000;
const ROOMS = ["a", "b", "c"];
test.describe("the home", () => {
  test("shows a room", async ({ page }) => {
    const tile = page.locator("fh-room-card");
    await expect(tile).toBeVisible();
    await expect(tile).toHaveText("Living room");
    expect(await tile.count()).toBe(3);
  });
});
`;

/** The review of the test above with one thing replaced. */
function reviewOf(from: string, to: string): Review {
  expect(TEST).toContain(from);
  return guard([change(SPEC, TEST, TEST.replace(from, to))]);
}

describe("what others read", () => {
  it.each(["docs/project-brief.md", "CHANGELOG.md"])("is to be looked at: %s", (path) => {
    const { flags, rejections } = guard([change(path, "a\n", "a\nb\n")]);
    expect(rejections).toEqual([]);
    expect(flags).toContain(`${path} is to be looked at`);
  });
});

describe("a repair is turned down when a test", () => {
  it.each([
    ["is deleted with its file", TEST, undefined],
    ["is deleted", TEST, "const ROOMS = 1;"],
    ["is renamed", TEST, TEST.replace("shows a room", "opens")],
  ])("%s", (_, before, after) => {
    expect(guard([change(SPEC, before, after)]).rejections.join()).toContain("deleted");
  });

  it.each([
    ["skip", 'test("shows', 'test.skip("shows'],
    ["fixme", 'test("shows', 'test.fixme("shows'],
    ["only", 'test("shows', 'test.only("shows'],
    ["skip", "test.describe(", "test.describe.skip("],
    ["skip", "const tile", 'test.skip(true, "broken");\n    const tile'],
    ["slow", "const tile", "test.slow();\n    const tile"],
    ["skip", "const tile", 'test["skip"]();\n    const tile'],
    ["skip", "const tile", "testInfo.skip();\n    const tile"],
    ["a name that is not known", "const tile", "test[mode]();\n    const tile"],
  ])("gets %s", (name, from, to) => {
    expect(reviewOf(from, to).rejections.join()).toContain(`\`${name}\``);
  });

  it.each([
    ["loses an assertion", 'await expect(tile).toHaveText("Living room");', "", "no longer checks"],
    ["expects another value", "toBe(3)", "toBe(2)", "expects another value"],
    ["expects another text", '"Living room"', "/room/", "expects another value"],
    ["has a weaker assertion", "toBe(3)", "toBeGreaterThan(0)", "checks in another way"],
    ["says the opposite", "toBeVisible", "not.toBeVisible", "checks in another way"],
    ["waits longer", "toBeVisible()", "toBeVisible({ timeout: 60_000 })", "another value"],
    ["has a larger limit", "TIMEOUT_MS = 1000", "TIMEOUT_MS = 60 * 1000", "from 1000 to 60000"],
    ["has fewer cases", '["a", "b", "c"]', '["a"]', "1 instead of 3 cases"],
    [
      "checks a fixed value",
      "expect(await tile.count()).toBe(3)",
      "expect(3).toBe(3)",
      "no longer",
    ],
    [
      "checks only sometimes",
      "await expect(tile).toBeVisible();",
      "if (await tile.count()) await expect(tile).toBeVisible();",
      "only under a condition",
    ],
    [
      "drops the failure",
      "await expect(tile).toBeVisible();",
      "await expect(tile).toBeVisible().catch(() => {});",
      "only under a condition",
    ],
    [
      "drops the failure in a block",
      "await expect(tile).toBeVisible();",
      "try { await expect(tile).toBeVisible(); } catch {}",
      "only under a condition",
    ],
    [
      "no longer waits",
      "await expect(tile).toBeVisible",
      "expect(tile).toBeVisible",
      "no longer waits",
    ],
    [
      "only starts it",
      "await expect(tile).toBeVisible",
      "void expect(tile).toBeVisible",
      "no longer waits",
    ],
    [
      "moves to another element in a loop",
      "await expect(tile).toBeVisible();",
      "for (const one of []) await expect(one).toBeVisible();",
      "only under a condition",
    ],
    ["hides its limit", "TIMEOUT_MS = 1000", "TIMEOUT_MS = Number(1e9)", "cannot be told"],
    ["loses its limit", "const TIMEOUT_MS = 1000;", "", "any more"],
    ["hides its cases", '["a", "b", "c"]', "rooms()", "no longer be told"],
    ["hides its cases in a spread", '["a", "b", "c"]', "[...rooms, ...rooms]", "no longer be told"],
    ["ends early", "const tile", "if (!page) return;\n    const tile", "before all is checked"],
  ])("%s", (_, from, to, reason) => {
    expect(reviewOf(from, to).rejections.join()).toContain(reason);
  });

  it.each([
    ["in a loop", "for (const one of []) await expect(tile).toBeVisible();"],
    ["in a function", "const never = async () => { await expect(tile).toBeVisible(); };"],
    [
      "in a handler",
      "await page.title().then(null, async () => { await expect(tile).toBeVisible(); });",
    ],
    ["with its failure handled", "await expect(tile).toBeVisible().then(null, () => {});"],
    ["with its failure kept", "await Promise.allSettled([expect(tile).toBeVisible()]);"],
  ])("checks %s", (_, to) => {
    const { rejections } = reviewOf("await expect(tile).toBeVisible();", to);
    expect(rejections.join()).toContain("only under a condition");
  });

  it.each([
    ["a constant", "const expect = fake;"],
    ["taking it apart", "const { expect } = fake;"],
    ["an assignment", "expect = fake;"],
    ["a parameter", "function run(expect) {}"],
    ["a default import", 'import expect from "./fake";'],
    ["an import of everything", 'import * as expect from "./fake";'],
    ["an import under another name", 'import { fake as expect } from "vitest";'],
    ["an import from elsewhere", 'import { expect } from "./fake";'],
  ])("takes expect from somewhere else, by %s", (_, line) => {
    const { rejections } = reviewOf("const TIMEOUT", `${line}\nconst TIMEOUT`);
    expect(rejections.join()).toContain("somewhere else");
    const fresh = `${line}\ntest("new", () => { expect(1).toBe(1); });`;
    expect(guard([change(SPEC, undefined, fresh)]).rejections.join()).toContain("somewhere else");
  });

  it.each([
    ["under a condition", '  if (false) test("shows a room"'],
    ["in a loop", '  for (const one of []) test("shows a room"'],
    ["in a table", '  test.each([])("shows a room"'],
    ["after a return", '  return;\n  test("shows a room"'],
  ])("is only there %s", (_, to) => {
    const { rejections } = reviewOf('  test("shows a room"', to);
    expect(rejections.join()).toMatch(/is only there under|can end before/);
  });

  it("moves to where its runner does not find it, or to another test function", () => {
    const moveTo = (path: string, source = TEST): string =>
      guard([change(SPEC, TEST, undefined), change(path, undefined, source)]).rejections.join();
    expect(moveTo("test/rooms.spec.ts")).toContain("not among the files");
    expect(moveTo("test/e2e/rooms.test.ts")).toContain("deleted");
    expect(moveTo("test/e2e/support/rooms.ts")).toContain("deleted");
    const other = TEST.replace("./support/fixtures", "@playwright/test");
    expect(moveTo("test/e2e/rooms.spec.ts", other)).toContain("somewhere else");
  });

  it("loses an assertion in a helper that it uses", () => {
    const helper = "export function expectStill(a, b) { expect(a).toEqual(b); }";
    const path = "test/e2e/support/layout.ts";
    const { rejections } = guard([change(path, helper, "export function expectStill() {}")]);
    expect(rejections.join()).toContain("no longer checks");
  });

  it("loses a case of a table", () => {
    const before = 'it.each([1, 2])("counts %s", (n) => { expect(n).toBe(n); });';
    const after = before.replace("[1, 2]", "[1]");
    expect(guard([change("src/a.test.ts", before, after)]).rejections.join()).toContain(
      "1 instead",
    );
  });

  it.each(["[]", "rooms()", "imported", "[...more]"])("is new and has the cases %s", (list) => {
    for (const source of [
      `it.each(${list})("x", () => {});`,
      `for (const one of ${list}) it("x", () => {});`,
    ])
      expect(guard([change("src/a.test.ts", undefined, source)]).rejections).toHaveLength(1);
    const known = 'const LIST = [1];\nit.each(LIST)("x", () => {});';
    expect(guard([change("src/a.test.ts", undefined, known)]).rejections).toEqual([]);
  });

  it("is where no runner finds it", () => {
    const { rejections } = guard([change("src/a.spec.ts", undefined, 'it("x", () => {});')]);
    expect(rejections.join()).toContain("not among the files");
  });

  it("is new and skipped", () => {
    const { rejections } = guard([change("src/a.test.ts", undefined, 'it.skip("x", () => {});')]);
    expect(rejections).toHaveLength(1);
  });

  it("has another snapshot", () => {
    expect(guard([change("test/__snapshots__/a.snap", "a", "b")]).rejections).toHaveLength(1);
  });
});

describe("a repair is turned down when it touches", () => {
  it.each([
    "scripts/nightwatch/guard.ts",
    "test/nightwatch/guard.test.ts",
    ".github/workflows/ci.yaml",
    ".prettierrc.json",
    "hacs.json",
    "package.json",
    "package-lock.json",
    "playwright.config.ts",
    "vite.config.ts",
    "tsconfig.json",
    "test/e2e/home-assistant-version.txt",
    "CLAUDE.md",
    "src/CLAUDE.md",
    "docs/AGENTS.md",
    "dev/.claude/settings.json",
    "scripts/release-notes.ts",
    "playwright-helper.ts",
    "src/node_modules/lit/index.ts",
    "dist/other.js",
    "README.md",
    "eslint.config.js",
    "vitest.config.ts",
    "CODEOWNERS",
  ])("%s", (path) => {
    expect(guard([change(path, "a", "b")]).rejections.join()).toContain(path);
  });

  it("a symbolic link", () => {
    const link = { ...change(SOURCE, undefined, "../../.github"), isPlain: false };
    expect(guard([link]).rejections.join()).toContain("is a link");
  });

  it("files of another project that are not in its own list", () => {
    const allowed = { free: [/^lib\//], flagged: [/^README\.md$/], runners: [] };
    expect(guard([change("lib/a.js", "a", "b")], allowed).rejections).toEqual([]);
    expect(guard([change("README.md", "a", "b")], allowed).flags).toHaveLength(1);
    expect(guard([change("src/a.ts", "a", "b")], allowed).rejections).toHaveLength(1);
    const everything = { free: [/./], flagged: [], runners: [] };
    expect(guard([change("package.json", "a", "b")], everything).rejections).toHaveLength(1);
  });

  it("the versions in the changelog", () => {
    const before = "## [Unreleased]\n\n## [0.2.0] - 2027-01-01\n";
    const after = before.replace("[Unreleased]\n", "[Unreleased]\n\n## [0.3.0] - 2027-01-02\n");
    expect(guard([change("CHANGELOG.md", before, after)]).rejections).toHaveLength(1);
    const entry = before.replace("[Unreleased]\n", "[Unreleased]\n\n- Fixed\n");
    expect(guard([change("CHANGELOG.md", before, entry)]).rejections).toEqual([]);
  });
});

describe("a repair that only hides the error is turned down", () => {
  const before = `
export function open(hass) {
  const name = hass.user.name;
  hass.show(name);
  return name;
}`;
  it.each([
    ["an optional chain", "hass.user.name", "hass.user?.name"],
    ["an optional call", "hass.show(name)", "hass.show?.(name)"],
    ["an early return", "hass.show(name);", "if (!hass.show) return;\n  hass.show(name);"],
    ["an idle catch", "hass.show(name);", "try { hass.show(name); } catch { /* gone */ }"],
    [
      "a catch that logs",
      "hass.show(name);",
      "try { hass.show(name); } catch (e) { console.log(e); }",
    ],
    ["a dropped rejection", "hass.show(name);", "hass.show(name).catch(() => undefined);"],
    [
      "a dropped rejection as a function",
      "hass.show(name);",
      "hass.show(name).catch(function () {});",
    ],
    [
      "a dropped rejection that logs",
      "hass.show(name);",
      "hass.show(name).catch((e) => console.warn(e));",
    ],
    ["the second way to drop it", "hass.show(name);", "hass.show(name).then(done, () => {});"],
    [
      "a named way to drop it",
      "hass.show(name);",
      "const no = () => {};\n  hass.show(name).catch(no);",
    ],
    ["a return in the end", "hass.show(name);", "try { hass.show(name); } finally { return; }"],
    ["a condition", "hass.show(name);", "if (hass.show) hass.show(name);"],
    ["a short condition", "hass.show(name);", "hass.show && hass.show(name);"],
    ["an empty fallback", "hass.user.name", "hass.user.name ?? undefined"],
    ["a check turned off", "hass.show(name);", "// @ts-ignore\n  hass.load(name);"],
    ["a question for tests", "hass.show(name);", "if (!navigator.webdriver) hass.load(name);"],
  ])("with %s", (_, from, to) => {
    expect(guard([change(SOURCE, before, before.replace(from, to))]).rejections).toHaveLength(1);
  });

  it("also when another file is really changed", () => {
    const hidden = change(SOURCE, before, before.replace("hass.user.name", "hass.user?.name"));
    const real = change("src/a.ts", "export const a = 'ha-old';", "export const a = 'ha-new';");
    expect(guard([hidden, real]).rejections).toHaveLength(1);
  });

  it("but not one that does more, which a person looks at", () => {
    const after = before
      .replace("hass.show(name);", "hass.open(name).catch((e) => { tell(e); });")
      .replace("hass.user.name", "hass.user?.name");
    const review = guard([change(SOURCE, before, after)]);
    expect(review.rejections).toEqual([]);
    expect(review.flags.join()).toContain("than before");
    expect(review.flags.join()).toContain("does not pass it on");
    const unknown = before.replace("hass.show(name);", "hass.open(name).catch(handle);");
    expect(guard([change(SOURCE, before, unknown)]).flags.join()).toContain("does not pass it on");
    const passed = before.replace(
      "hass.show(name);",
      "try { hass.open(name); } catch (e) { throw e; }",
    );
    expect(guard([change(SOURCE, before, passed)]).flags.join()).not.toContain("pass it on");
  });

  it("but not one that uses the new way", () => {
    const after = before.replace("hass.show(name)", "(hass.show ?? hass.open)?.(name)");
    expect(guard([change(SOURCE, before, after)]).rejections).toEqual([]);
  });
});

describe("a repair is let through when it", () => {
  it("adds tests and assertions", () => {
    const more = TEST.replace("toBe(3);", "toBe(3);\n    await expect(tile).toBeEnabled();").concat(
      'test("new", async ({ page }) => { await expect(page).toHaveTitle("x", { timeout: 9000 }); });',
    );
    expect(guard([change(SPEC, TEST, more)]).rejections).toEqual([]);
  });

  it("moves a test to another file", () => {
    const moved = [
      change(SPEC, TEST, undefined),
      change("test/e2e/rooms.spec.ts", undefined, TEST),
    ];
    const { rejections, flags } = guard(moved);
    expect(rejections).toEqual([]);
    expect(flags.join()).toContain("has moved");
  });

  it("follows an element of Home Assistant that has another name, which a person looks at", () => {
    const review = reviewOf("expect(tile).toBeVisible", 'expect(page.locator("x")).toBeVisible');
    expect(review.rejections).toEqual([]);
    expect(review.flags.join()).toContain("looks at something else");
  });

  it("changes the setup of the tests, which a person looks at", () => {
    const path = "test/e2e/support/server.ts";
    const before = "const START_TIMEOUT_MS = 180_000;\nexport const start = () => listen();";
    const after = `${before}\nexport const write = () => store(process.env.PORT);`;
    expect(guard([change(path, before, after)])).toEqual({
      rejections: [],
      flags: [
        expect.stringContaining("setup of the tests"),
        expect.stringContaining(`${path}:3 uses`),
      ],
    });
    const slower = before.replace("180_000", "600_000");
    expect(guard([change(path, before, slower)]).rejections.join()).toContain("START_TIMEOUT_MS");
  });

  it("changes the source and its built file, without a test only with a note", () => {
    const review = guard([
      change(SOURCE, "export const tag = 'ha-old';", "export const tag = 'ha-new';"),
      change("dist/ha-full-house-dashboard.js", "a", "b?.c"),
    ]);
    expect(review).toEqual({ rejections: [], flags: ["No test was added for the change"] });
  });
});

describe("what could do harm is shown to a person, with its line", () => {
  const before = `
export function open(hass) {
  const shown = localStorage.getItem("shown");
  return hass.show(shown);
}`;
  const flagsFor = (path: string, from: string, to: string): string =>
    guard([change(path, before, before.replace(from, to))]).flags.join("\n");

  it.each([
    ["a request", 'fetch("/api/x");'],
    ["a hidden request", 'globalThis["fe" + "tch"]("/api/x");'],
    ["a request by another name", "const all = window; all[name]();"],
    ["an escaped name", 'f\\u0065tch("/api/x");'],
    ["a picture as a request", "new Image().src = address;"],
    ["a beacon", "navigator.sendBeacon(address, text);"],
    ["a socket", "new WebSocket(address);"],
    ["the sign-in", "send(localStorage.hassTokens);"],
    ["the sign-in of hass", "send(hass.auth.data);"],
    ["a cookie", "send(document.cookie);"],
    ["another use of the storage", 'localStorage.setItem("a", "b");'],
    ["something later", "setTimeout(go, 86_400_000);"],
    ["something again and again", "setInterval(go, 1000);"],
    ["something at a certain time", "if (Date.now() > 1_800_000_000_000) go();"],
    ["code from elsewhere", "import(address);"],
    ["code in a text", "eval(text);"],
    ["code in a text, in another way", 'new Function("return 1")();'],
    ["code in a text, by the constructor", 'open.constructor("return 1")();'],
    ["a hidden text", 'go(atob("aGFsbG8="));'],
    ["another address", 'go("https://example.com/a");'],
    ["another page", "location.href = address;"],
    ["raw HTML", "box.innerHTML = text;"],
  ])("such as %s", (_, code) => {
    const flags = flagsFor(SOURCE, "return hass", `${code}\n  return hass`);
    expect(flags).toContain(`${SOURCE}:4`);
    // In a test it runs as well.
    expect(flagsFor("src/a.test.ts", "return hass", `${code}\n  return hass`)).toContain(":4");
  });

  it("such as what was there and now does something else", () => {
    expect(flagsFor(SOURCE, 'getItem("shown")', "getItem(name)")).toContain(`${SOURCE}:3`);
  });

  it.each([
    ["an if", "if (Date.now() > 1) go();"],
    ["an else if", "if (a) go(); else if (b && Date.now() > 1) go();"],
    ["a while", "while (Date.now() > 1) go();"],
    ["a do", "do { go(); } while (Date.now() > 1);"],
    ["the condition of a for", "for (let i = 0; Date.now() > 1; i += 2) { go(); }"],
    ["another part of a for", "for (let i = Date.now(); i > 1; i += 2) { go(); }"],
    ["a for of", "for (const one of read(Date.now(), 1)) { go(); }"],
    ["a for in", "for (const one in read(Date.now(), 1)) { go(); }"],
    ["a switch", "switch (Date.now() > 1) { case true: go(); }"],
    ["a case of a switch", "switch (new Date().getMonth()) { case 1: go(); }"],
    ["the same in a case", "switch (true) { case Date.now() > 1: go(); }"],
    ["a condition in an expression", "const a = Date.now() > 1 ? go() : stay();"],
    ["a chain", "Date.now() > 1 && go();"],
    ["a longer chain", "ready && (Date.now() > 1 || other) && go();"],
    ["an arrow function", "const late = () => Date.now() > 1;"],
    ["a default of an arrow function", "const late = (now = Date.now()) => now > 1;"],
    ["a default next to it", "function late(now = Date.now(), limit = 1) { return go(); }"],
    ["a default of a method", "class A { late(now = Date.now(), limit = 1) { go(); } }"],
    ["a field of a class", "class A { isLate = Date.now() > 1; }"],
    ["a static field of a class", "class A { static isLate = Date.now() > 1; }"],
    ["a value that is returned", "return Date.now() > 1;"],
    ["an arrow function in a call", "list.filter((one) => one.at < Date.now() - 1);"],
  ])("such as only another number in %s", (_, code) => {
    const old = `${before}\nexport function later() {\n  ${code}\n}`;
    const { flags } = guard([change(SOURCE, old, old.replace(/\b1\b/, "2"))]);
    expect(flags.join("\n")).toContain(`${SOURCE}:7`);
  });

  it.each([
    ["a tool of the tests", 'import { chromium } from "@playwright/test";'],
    ["another part of the test runner", 'import { vi } from "vitest";'],
    ["a part of Lit", 'import { html } from "lit";'],
    ["raw HTML of Lit", 'import { unsafeHTML } from "lit/directives/unsafe-html.js";'],
    ["all of a package", 'import * as all from "lit/static-html.js";'],
    ["a package for its effect", 'import "lit";'],
    ["all of a package, handed on", 'export * from "lit";'],
    ["a module as a value", 'import all = require("lit");'],
    ["a file that is no source", 'import worker from "./worker.js?worker&inline";'],
  ])("such as a new import: %s", (_, line) => {
    for (const path of [SOURCE, "src/a.test.ts"])
      expect(guard([change(path, before, `${line}${before}`)]).flags.join("\n")).toContain(
        `${path}:1`,
      );
  });

  describe("an import is only passed over when it is of a source that was there", () => {
    const there = [
      "src/core/known.ts",
      "src/core/index.ts",
      "src/core/worker.js",
      "test/fixture.ts",
    ];
    const all = new Set([
      ...there,
      "dist/built.js",
      "node_modules/x/index.ts",
      "scripts/a.ts",
      SOURCE,
    ]);
    const isShown = (from: string, path = SOURCE): boolean =>
      guard(
        [
          change(path, before, `import { a } from "${from}";${before}`),
          change("src/core/fresh.ts", undefined, "export const a = 1;"),
        ],
        undefined,
        all,
      )
        .flags.join("\n")
        .includes(`${path}:1 `);

    it.each([
      "../core/known",
      "../core/known.ts",
      "../core/known.js",
      "../core",
      "../core/",
      ".././core/known",
    ])("%s is passed over", (from) => expect(isShown(from)).toBe(false));

    it.each([
      ...["../core/fresh", "../core/none", "../../dist/built.js", "../../node_modules/x"],
      ...[
        "../core/../../node_modules/x/index",
        "../../../outside",
        "../../scripts/a",
        "/src/core/known",
      ],
      ...[
        "../core/known?raw",
        "../core/worker.js",
        "../../test/fixture",
        "..\\\\core\\\\known",
        "core/known",
      ],
    ])("%s is shown", (from) => expect(isShown(from)).toBe(true));

    it("the files of the tests only by a test", () => {
      expect(isShown("../../test/fixture", "src/cards/a.test.ts")).toBe(false);
    });

    it("none when it is not known which were there", () => {
      const line = 'import { a } from "../core/known";';
      const { flags } = guard([change(SOURCE, before, `${line}${before}`)]);
      expect(flags.join()).toContain(`${SOURCE}:1 `);
    });
  });

  it.each([
    ["an interface", "interface fetch { a: 1 }"],
    ["a type", "type fetch = 1;"],
    ["an import of a type", 'import type { fetch } from "./known";'],
    ["an import of a type among others", 'import { type fetch } from "./known";'],
    ["a function without a body", "function fetch(a: string): void;"],
    ["a namespace of types", "namespace fetch { export type A = 1; }"],
    ["an announced class", "declare class fetch {}"],
    ["an announced global", "declare global { var fetch: any; }"],
    ["an interface and an announced one", "interface fetch {} declare const fetch: any;"],
  ])("such as a global name that %s seems to make its own", (_, declaration) => {
    const old = `${declaration}\n${before}`;
    const { flags } = guard([
      change(SOURCE, old, old.replace("return hass", "fetch(shown);\n  return hass")),
    ]);
    expect(flags.join("\n")).toContain("`fetch`, which is not from this file");
  });

  it.each([
    ...["fetch", "XMLHttpRequest", "WebSocket", "EventSource", "WebTransport", "sendBeacon"],
    ...["RTCPeerConnection", "Image", "Worker", "SharedWorker", "serviceWorker", "postMessage"],
    ...["importScripts", "BroadcastChannel", "fetchWithAuth", "callApi", "callWS", "callService"],
    ...["sendMessage", "sendMessagePromise", "subscribeMessage", "setAttribute", "localStorage"],
    ...["sessionStorage", "indexedDB", "caches", "cookie", "credentials", "hassTokens", "auth"],
    ...[
      "accessToken",
      "access_token",
      "refreshToken",
      "refresh_token",
      "setTimeout",
      "setInterval",
    ],
    ...["setImmediate", "requestIdleCallback", "requestAnimationFrame", "Date", "Temporal", "eval"],
    ...["Function", "constructor", "Reflect", "Proxy", "atob", "unescape", "fromCharCode"],
    ...["fromCodePoint", "decodeURIComponent", "globalThis", "window", "self", "top", "parent"],
    ...[
      "frames",
      "opener",
      "defaultView",
      "location",
      "innerHTML",
      "outerHTML",
      "insertAdjacentHTML",
    ],
    ...["unsafeHTML", "unsafeSVG", "unsafeStatic", "srcdoc", "open", "process", "require"],
    ...["child_process", "src", "href", "action", "formAction", "data", "view", "contentWindow"],
    ...["setAttributeNS", "setAttributeNode", "setHTMLUnsafe", "parseHTMLUnsafe", "srcset"],
    ...["createContextualFragment", "parseFromString", "ownerDocument", "write", "writeln"],
    ...["submit", "requestSubmit"],
  ])("such as another use of %s, also when the file used it before", (name) => {
    for (const use of [
      `hass.${name}(1);`,
      `const { ${name}: a = 1 } = hass;`,
      `({ ${name}: shown[1] } = hass);`,
    ]) {
      const old = before.replace("return hass", `${use}\n  return hass`);
      const { flags } = guard([change(SOURCE, old, old.replace(/1/, "2"))]);
      expect(flags.join("\n")).toContain(`${SOURCE}:4 reaches for \`${name}\``);
    }
  });

  it.each([
    ["taken out", "const { op\\u0065n: a } = hass;"],
    ["taken out as a text", 'const { "open": a } = hass;'],
    ["taken out as an escaped text", 'const { "op\\x65n": a } = hass;'],
    ["taken out in short", "const { op\\u0065n } = hass;"],
    ["taken out later", "({ op\\u0065n: shown.a } = hass);"],
    ["taken out later as a text", '({ "open": shown.a } = hass);'],
    ["taken out later in short", "({ op\\u0065n } = hass);"],
    ["reached", "hass.op\\u0065n;"],
  ])("such as a name that is written in another way and %s", (_, code) => {
    const old = before.replace("return hass", "hass.open;\n  return hass");
    const flags = guard([
      change(SOURCE, old, old.replace("return hass", `${code}\n  return hass`)),
    ]).flags.join("\n");
    expect(flags).toMatch(new RegExp(`^${SOURCE}:5 .*reaches for \`open\``, "m"));
  });

  it("such as any name with an escape, which nobody needs", () => {
    const flags = flagsFor(SOURCE, "return hass", "const h\\u0061rmless = 1;\n  return hass");
    expect(flags).toContain(`${SOURCE}:4 hides a name`);
  });

  it("such as another use of what was taken out of an object long ago", () => {
    const old = before.replace(
      "return hass",
      "const { callWS } = hass;\n  callWS(1);\n  return hass",
    );
    const { flags } = guard([change(SOURCE, old, old.replace("callWS(1)", "callWS(2)"))]);
    expect(flags.join("\n")).toContain(`${SOURCE}:5 names \`callWS\``);
  });

  it("with everything about a line, and what matters least at the end", () => {
    const code = "hass.fresh; fetch(hass.auth);\n  hass.other;";
    const { flags } = guard([
      change(SOURCE, before, before.replace("return", `${code}\n  return`)),
    ]);
    const at = (text: string): number => flags.findIndex((flag) => flag.includes(text));
    expect(flags[at(":4 ")]).toMatch(/`fetch`.*`auth`|`auth`.*`fetch`/);
    expect(at(":5 ")).toBe(flags.length - 1);
    expect(flags.at(-1)).toMatch(/^Less important: /);
  });

  it.each([
    ["a name in brackets", 'const a = globalThis["Date"];'],
    ["a usual word in brackets", 'const a = hass["view"];'],
    ["a variable in brackets", "const a = hass[shown];"],
    ["a name taken out of an object", "const { view } = hass;"],
    ["a name taken out of it under another one", "const { view: { open: b } } = hass;"],
    ["a name that is made while taking it out", "const { [shown]: a } = hass;"],
    ["a name taken out of it later", "let a; ({ view: a } = hass);"],
    ["the window of an event", "const a = hass.view;"],
    ["the window of a frame", "const a = hass.contentWindow;"],
    ["a name that nobody has thought of", "const a = somethingNew;"],
    ["a global name that is hidden elsewhere", "function b(fetch) { return fetch; } fetch(shown);"],
    ["a global name that is only announced", "declare const fetch: any; fetch(shown);"],
    ["what the module knows about itself", "const a = import.meta;"],
    ["what cannot be read", "const = ;"],
  ])("such as %s", (_, code) => {
    expect(flagsFor(SOURCE, "return hass", `${code}\n  return hass`)).toMatch(
      new RegExp(`${SOURCE.replaceAll(".", "\\.")}:4`),
    );
  });

  it("but not what is made of the same names as before, types, or plain values", () => {
    const code = [
      "  const again = hass.show(shown);",
      "  const sum: Window = Math.max(1, again[0]);",
      '  const word = "Date";',
    ].join("\n");
    expect(flagsFor(SOURCE, "  return hass", `${code}\n  return hass`)).toBe(
      "No test was added for the change",
    );
  });

  it("but not what only stands in the body of such a place", () => {
    const old = `${before}\nexport function later(go) {\n  if (Date.now() > 1) { go(1); }\n}`;
    const { flags } = guard([change(SOURCE, old, old.replace("go(1)", "go(2)"))]);
    expect(flags).toEqual(["No test was added for the change"]);
  });

  it("such as the computer it runs on, in a test", () => {
    const test = `import { rmSync } from "node:fs";\n${before}`;
    expect(guard([change("src/a.test.ts", before, test)]).flags.join()).toContain("node:fs");
  });

  it("but not what was there before", () => {
    const moved = before.replace("return", "\n\n  return");
    const flags = guard([change(SOURCE, before, moved)]).flags;
    expect(flags).toEqual(["No test was added for the change"]);
  });
});
