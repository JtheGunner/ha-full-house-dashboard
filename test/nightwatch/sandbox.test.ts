// @vitest-environment node
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { startBrowser } from "../../scripts/nightwatch/playwright-tests";
import { run } from "../../scripts/nightwatch/command";
import { confinedCompare } from "../../scripts/nightwatch/confined-compare";
import { jobsWith, type Finished, type RunJob } from "../../scripts/nightwatch/confined-run";
import { canConfine, endLeftovers, hiddenFolders } from "../../scripts/nightwatch/sandbox";
import { buildOf, SUBJECT } from "./builds";

vi.setConfig({ testTimeout: 60_000 });

const SECRET = "the secret of the canary";

describe("the folders that are hidden", () => {
  it("have their real names, and none is left out", () => {
    const hidden = hiddenFolders();
    for (const folder of [homedir(), tmpdir(), "/tmp", "/var/tmp"])
      expect(hidden).toContain(realpathSync(folder));
    expect(hidden.every((folder) => realpathSync(folder) === folder)).toBe(true);
    if (process.platform === "darwin")
      expect(hidden).toEqual(
        expect.arrayContaining(["/private/tmp", "/private/var/tmp", "/private/var/folders"]),
      );
  });
});

// Linux needs bubblewrap, which not every computer has. Without it a repair stops with an error.
describe.skipIf(!canConfine())("in the sandbox", () => {
  let root: string;
  let canary: string;

  beforeEach(() => {
    root = realpathSync(mkdtempSync(join(tmpdir(), "night-watch-")));
    // In the real home folder, for that is what is to be hidden.
    canary = mkdtempSync(join(homedir(), ".night-watch-canary-"));
    writeFileSync(join(canary, "token"), SECRET);
  });
  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
    rmSync(canary, { recursive: true, force: true });
  });

  const runJob: RunJob = jobsWith();
  const script = <T>(text: string, use: (finished: Finished) => T, source?: string): Promise<T> =>
    runJob({ source, command: () => [process.execPath, "-e", text], seconds: 30 }, use);
  /** What a script prints that runs in the sandbox. */
  const outputOf = (text: string): Promise<string> =>
    script(text, ({ stdout, stderr }) => stdout + stderr);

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

  it("a program cannot read what others keep in the temporary folders", async () => {
    for (const folder of ["/tmp", "/var/tmp", tmpdir()]) {
      const other = mkdtempSync(join(realpathSync(folder), "night-watch-other-"));
      try {
        writeFileSync(join(other, "token"), SECRET);
        const file = JSON.stringify(join(other, "token"));
        const output = await outputOf(
          `console.log("began"); console.log(require("fs").readFileSync(${file}, "utf8"))`,
        );
        expect(output).toContain("began");
        expect(output).not.toContain(SECRET);
      } finally {
        rmSync(other, { recursive: true, force: true });
      }
    }
  });

  it("a program has another home folder and no secrets in its environment", async () => {
    vi.stubEnv("GH_TOKEN", SECRET);
    vi.stubEnv("SSH_AUTH_SOCK", SECRET);
    const output = await outputOf(
      'console.log(JSON.stringify(process.env), require("os").homedir())',
    );
    vi.unstubAllEnvs();
    expect(output).not.toContain(SECRET);
    expect(output.trim()).toMatch(/night-watch-\w+\/run\/home$/);
  });

  it("a program writes to its own folder only", async () => {
    const places = [join(canary, "new"), join(root, "new"), "/private/tmp/night-watch-new", "own"];
    const output = await outputOf(
      `for (const place of ${JSON.stringify(places)}) try { require("fs").writeFileSync(place, "x"); console.log("wrote", place); } catch {}`,
    );
    expect(output.trim()).toBe("wrote own");
    expect(places.slice(0, 3).some((place) => existsSync(place))).toBe(false);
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

  it("a run finds nothing that the one before prepared", async () => {
    const source = join(root, "source");
    mkdirSync(source);
    writeFileSync(join(source, "input.txt"), "as it was");
    const prepare = `const fs = require("fs"); const { HOME } = process.env;
      fs.writeFileSync(HOME + "/.npmrc", "prepared"); fs.writeFileSync("input.txt", "changed");
      fs.writeFileSync("left.txt", "left"); console.log(HOME);`;
    const first = await script(prepare, ({ stdout }) => stdout.trim(), source);
    const look = `const fs = require("fs"); const { HOME } = process.env;
      console.log(HOME, fs.readdirSync(HOME).join(), fs.readdirSync("../output").length, fs.readdirSync(".").join(), fs.readFileSync("input.txt", "utf8"));`;
    const second = await script(look, ({ stdout }) => stdout.trim(), source);
    expect(second.startsWith(first)).toBe(false);
    expect(second.replace(/^\S+ /, "")).toBe("tmp 0 input.txt as it was");
    expect(readFileSync(join(source, "input.txt"), "utf8")).toBe("as it was");
    expect(existsSync(first)).toBe(false);
  });

  it("a link in the output is not followed", async () => {
    const token = JSON.stringify(join(canary, "token"));
    const plant = `const fs = require("fs"); fs.symlinkSync(${token}, "../output/result.json");
      fs.symlinkSync(${JSON.stringify(canary)}, "../output/folder");
      fs.writeFileSync("../output/plain.json", "plain");`;
    const to = join(root, "taken");
    const found = await script(plant, ({ read, take }) => [
      ...["result.json", "folder/token", "../../../token", "plain.json"].map((path) => read(path)),
      take("output/result.json", to),
    ]);
    expect(found).toEqual([undefined, undefined, undefined, "plain", false]);
    expect(existsSync(to)).toBe(false);
  });

  it("a program ends no other one", async () => {
    const other = spawn("sleep", ["30"]);
    try {
      const text = `try { process.kill(${other.pid}); console.log("ended"); } catch (error) { console.log("refused"); }`;
      expect(await outputOf(text)).toBe("refused\n");
    } finally {
      other.kill();
    }
  });

  it("a Python starts that is found through several links, and shows nothing beside it", async () => {
    // As uv leaves it: the environment names a folder that is itself a link to the one of the version.
    const pythons = join(canary, "pythons");
    mkdirSync(join(pythons, "python-3.14.2/bin"), { recursive: true });
    writeFileSync(join(pythons, "token"), SECRET);
    const program = join(pythons, "python-3.14.2/bin/python3.14");
    writeFileSync(program, `#!/bin/sh\necho started; cat "${pythons}/token"\n`, { mode: 0o755 });
    symlinkSync("python-3.14.2", join(pythons, "python-3.14"));
    const environment = join(root, "environment");
    mkdirSync(join(environment, "bin"), { recursive: true });
    symlinkSync(join(pythons, "python-3.14/bin/python3.14"), join(environment, "bin/python"));
    const command = (): string[] => [join(environment, "bin/python")];
    const job = { readable: [environment], command, seconds: 30 };
    const output = await runJob(job, ({ stdout, stderr }) => stdout + stderr);
    expect(output).toContain("started");
    expect(output).not.toContain(SECRET);
  });

  it("a folder behind a link is turned down", async () => {
    const link = join(root, "link");
    symlinkSync(canary, link);
    const job = { readable: [link], command: () => ["true"], seconds: 5 };
    await expect(runJob(job, () => undefined)).rejects.toThrow("behind a link");
  });

  it("what goes on in a session of its own ends with the run", async () => {
    const file = "../output/ticks.txt";
    const daemon = `setInterval(() => require("fs").appendFileSync(${JSON.stringify(file)}, "x"), 20)`;
    const begin = `const { spawn } = require("child_process");
      const child = spawn(process.execPath, ["-e", ${JSON.stringify(daemon)}], { detached: true, stdio: "inherit", env: {} });
      child.unref(); console.log(child.pid); setTimeout(() => process.exit(), 1500);`;
    await script(begin, async ({ read, stdout }) => {
      const before = read("ticks.txt");
      expect(before).toMatch(/^x+$/);
      await new Promise((later) => setTimeout(later, 300));
      expect(read("ticks.txt")).toBe(before);
      if (process.platform === "darwin")
        expect(() => process.kill(Number(stdout.trim()), 0)).toThrow("ESRCH");
    });
  });

  it.runIf(process.platform === "darwin")("nothing else is ended", () => {
    const folder = join(root, "unused");
    mkdirSync(folder);
    expect(() => endLeftovers(folder)).not.toThrow();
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
        return { subject: subject.name, before, after, differences: [{ kind: "look", where: found, before: "", after: "" }] };
      }`,
    );
    const environment = join(root, "environment");
    mkdirSync(environment);
    const before = { ...buildOf("2026.12.2"), environment };
    const after = { ...buildOf("nightly-20270101"), environment };
    const bundle = join(root, "module/dashboard.js");
    const compare = confinedCompare(module);
    const comparison = await compare(
      { ...SUBJECT, bundle },
      before,
      after,
      join(root, "comparison"),
    );
    expect(comparison).toMatchObject({ subject: SUBJECT.name, before, after });
    expect(comparison.differences).toEqual([
      { kind: "look", where: "hidden", before: "", after: "" },
    ]);
  });

  it.runIf(process.platform === "darwin")(
    "the browser opens no file and no other computer",
    async () => {
      const { chromium } = await import("@playwright/test");
      const packages = realpathSync(join(import.meta.dirname, "../../node_modules"));
      const browser = await startBrowser(packages);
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
