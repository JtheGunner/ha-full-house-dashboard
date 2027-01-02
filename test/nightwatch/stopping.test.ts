// @vitest-environment node
import { spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { expect, it } from "vitest";

const COMMAND = join(process.cwd(), "scripts/nightwatch/command.ts");
const STOPPING = join(process.cwd(), "scripts/nightwatch/stopping.ts");

const isRunning = (pid: number): boolean => {
  try {
    return process.kill(pid, 0);
  } catch {
    return false;
  }
};

it.each(["SIGINT", "SIGTERM"] as const)(
  "ends a child and its own children on %s",
  async (signal) => {
    const folder = mkdtempSync(join(tmpdir(), "stopping-"));
    const script = join(folder, "parent.mjs");
    const started = join(folder, "pids");
    writeFileSync(
      script,
      `import { run } from ${JSON.stringify(COMMAND)};
     import { exitOnSignals } from ${JSON.stringify(STOPPING)};
     exitOnSignals();
     const child = \`
       const { spawn } = require("node:child_process");
       const { pid } = spawn("sleep", ["60"], { stdio: "ignore" });
       require("node:fs").writeFileSync(process.argv[1], process.pid + " " + pid);
       setInterval(() => {}, 1000);\`;
     await run(["node", "-e", child, process.argv[2]]);`,
    );
    const parent = spawn("node", [script, started], { stdio: ["ignore", "ignore", "inherit"] });
    const readPids = (): number[] =>
      existsSync(started) ? readFileSync(started, "utf8").split(" ").map(Number) : [];
    for (let attempt = 0; attempt < 100 && readPids().length < 2; attempt++) await sleep(50);
    const pids = readPids();
    expect(pids.map(isRunning)).toEqual([true, true]);
    parent.kill(signal);
    await once(parent, "exit");
    for (let attempt = 0; attempt < 50 && pids.some(isRunning); attempt++) await sleep(50);
    expect(pids.map(isRunning)).toEqual([false, false]);
  },
);
