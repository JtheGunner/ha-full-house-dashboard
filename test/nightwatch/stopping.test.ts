// @vitest-environment node
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { expect, it } from "vitest";

const MODULE = join(process.cwd(), "scripts/nightwatch/stopping.ts");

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
    const script = join(mkdtempSync(join(tmpdir(), "stopping-")), "parent.mjs");
    writeFileSync(
      script,
      `import { spawn } from "node:child_process";
     import { endGroupWithUs, exitOnSignals } from ${JSON.stringify(MODULE)};
     exitOnSignals();
     const grandchild = 'console.log(require("node:child_process").spawn("sleep", ["60"]).pid)';
     const child = spawn("node", ["-e", grandchild], {
       detached: true,
       stdio: ["ignore", "pipe", "ignore"],
     });
     endGroupWithUs(child);
     child.stdout.once("data", (text) => console.log(child.pid + " " + String(text).trim()));`,
    );
    const parent = spawn("node", [script], { stdio: ["ignore", "pipe", "inherit"] });
    const [line] = (await once(parent.stdout, "data")) as [Buffer];
    const pids = String(line).trim().split(" ").map(Number);
    expect(pids.map(isRunning)).toEqual([true, true]);
    parent.kill(signal);
    await once(parent, "exit");
    for (let attempt = 0; attempt < 50 && pids.some(isRunning); attempt++) await sleep(50);
    expect(pids.map(isRunning)).toEqual([false, false]);
  },
);
