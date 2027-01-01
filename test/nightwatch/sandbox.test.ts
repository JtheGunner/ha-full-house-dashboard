// @vitest-environment node
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { startBrowser } from "../../scripts/nightwatch/browser-tests";
import { run } from "../../scripts/nightwatch/command";
import { confinedCompare } from "../../scripts/nightwatch/confined-compare";
import { canConfine, confinedRun, type Limits } from "../../scripts/nightwatch/sandbox";
import { buildOf, SUBJECT } from "./builds";

vi.setConfig({ testTimeout: 60_000 });

const SECRET = "the secret of the canary";

// Linux needs bubblewrap, which not every computer has. Without it a repair stops with an error.
describe.skipIf(!canConfine())("in the sandbox", () => {
  let root: string;
  let canary: string;
  let limits: Limits;

  beforeEach(() => {
    root = realpathSync(mkdtempSync(join(tmpdir(), "night-watch-")));
    // In the real home folder, for that is what is to be hidden.
    canary = mkdtempSync(join(homedir(), ".night-watch-canary-"));
    writeFileSync(join(canary, "token"), SECRET);
    mkdirSync(join(root, "work"));
    limits = { writable: [join(root, "work")], readable: [], home: join(root, "work/home") };
  });
  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
    rmSync(canary, { recursive: true, force: true });
  });

  /** What a script prints that runs in the sandbox. */
  const outputOf = async (script: string): Promise<string> => {
    const folder = join(root, "work");
    const { stdout, stderr } = await confinedRun(run, limits)([process.execPath, "-e", script], {
      folder,
      seconds: 30,
    });
    return stdout + stderr;
  };

  it("a program cannot read the home folder, by its name or through a link", async () => {
    const file = JSON.stringify(join(canary, "token"));
    const read = `require("fs").readFileSync(${file}, "utf8")`;
    const link = `require("fs").symlinkSync(${file}, "link"), require("fs").readFileSync("link", "utf8")`;
    for (const way of [read, link]) {
      const output = await outputOf(`console.log("began"); console.log(${way})`);
      expect(output).toContain("began");
      expect(output).not.toContain(SECRET);
    }
    // It is the sandbox that hides it, not a mistake in the script.
    const { stdout } = await run([process.execPath, "-e", `console.log(${read})`]);
    expect(stdout).toContain(SECRET);
  });

  it("a program has another home folder and no secrets in its environment", async () => {
    vi.stubEnv("GH_TOKEN", SECRET);
    vi.stubEnv("SSH_AUTH_SOCK", SECRET);
    const output = await outputOf(
      'console.log(JSON.stringify(process.env), require("os").homedir())',
    );
    vi.unstubAllEnvs();
    expect(output).not.toContain(SECRET);
    expect(output.trim().endsWith(join(root, "work/home"))).toBe(true);
  });

  it("a program writes to its own folder only", async () => {
    const places = [join(canary, "new"), join(root, "new"), "/private/tmp/night-watch-new", "own"];
    const output = await outputOf(
      `for (const place of ${JSON.stringify(places)}) try { require("fs").writeFileSync(place, "x"); console.log("wrote", place); } catch {}`,
    );
    expect(output.trim()).toBe("wrote own");
    expect(existsSync(places[0]!)).toBe(false);
  });

  it("a program reaches no other computer, but itself", async () => {
    const outside = (host: string): string =>
      `await new Promise((end) => { const s = require("net").connect(443, "${host}"); s.on("connect", () => { console.log("reached ${host}"); s.destroy(); end(); }); s.on("error", end); setTimeout(() => { s.destroy(); end(); }, 5000); });`;
    const output = await outputOf(`(async () => {
      ${outside("1.1.1.1")} ${outside("github.com")}
      const server = require("http").createServer((_, answer) => answer.end("hello"));
      await new Promise((ready) => server.listen(0, "127.0.0.1", ready));
      const answer = await fetch("http://127.0.0.1:" + server.address().port);
      console.log(await answer.text());
      process.exit();
    })();`);
    expect(output.trim()).toBe("hello");
  });

  it.runIf(process.platform === "darwin")("a program cannot ask another one to do it", async () => {
    const target = JSON.stringify(join(canary, "token"));
    const output = await outputOf(`const { spawnSync } = require("child_process");
      for (const command of [["open", "-g", ${target}], ["security", "dump-keychain"], ["launchctl", "submit", "-l", "night-watch-canary", "--", "true"]])
        console.log(command[0], spawnSync(command[0], command.slice(1)).status === 0);`);
    expect(output.trim().split("\n")).toEqual(["open false", "security false", "launchctl false"]);
  });

  it("two builds are compared, and the repaired file reads nothing of the home folder", async () => {
    const module = join(root, "module/compare.ts");
    mkdirSync(join(root, "module"));
    writeFileSync(
      module,
      `import { readFileSync } from "node:fs";
      export async function compare(subject: { name: string }, before: object, after: object) {
        let found = "hidden";
        try { found = readFileSync(${JSON.stringify(join(canary, "token"))}, "utf8"); } catch {}
        return { subject: subject.name, before, after, differences: [{ where: found }] };
      }`,
    );
    const [before, after] = [buildOf("2026.12.2"), buildOf("nightly-20270101")];
    const compare = confinedCompare(module);
    const comparison = await compare(SUBJECT, before, after, join(root, "comparison"));
    expect(comparison).toMatchObject({ subject: SUBJECT.name, before, after });
    expect(comparison.differences).toEqual([{ where: "hidden" }]);
  });

  it.runIf(process.platform === "darwin")(
    "the browser opens no file and no other computer",
    async () => {
      const { chromium } = await import("@playwright/test");
      const playwright = realpathSync(join(import.meta.dirname, "../../node_modules"));
      const browser = await startBrowser({ playwright, profile: join(root, "profile") });
      const server = createServer((_, answer) => answer.end("<p>here</p>"));
      await new Promise<void>((ready) => server.listen(0, "127.0.0.1", ready));
      try {
        const connected = await chromium.connect(browser!.url);
        const page = await connected.newPage();
        await page.goto(`http://127.0.0.1:${(server.address() as AddressInfo).port}`);
        expect(await page.textContent("p")).toBe("here");
        const file = await page.goto(`file://${join(canary, "token")}`).catch(() => undefined);
        expect((await file?.text()) ?? "").not.toContain(SECRET);
        const other = await page
          .goto("https://1.1.1.1", { timeout: 10_000 })
          .catch(() => undefined);
        expect(other).toBeUndefined();
        await connected.close();
      } finally {
        server.close();
        browser?.stop();
      }
    },
  );
});
