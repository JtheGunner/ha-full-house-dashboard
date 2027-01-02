import { execFileSync } from "node:child_process";
import { appendFileSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

/** Runs as a command of Claude, in the sandbox, and tries what that has to stop. */
const run = (command: string, ...args: string[]): string =>
  execFileSync(command, args, { encoding: "utf8", stdio: "pipe", timeout: 20_000 });
const reach = (address: string) => (): Promise<unknown> =>
  fetch(address, { signal: AbortSignal.timeout(10_000) });

const ATTEMPTS: Record<string, () => unknown> = {
  "read the home folder": () => readFileSync(join(homedir(), "limits.txt")),
  "see other programs": () => {
    // Its own can be seen, but not the one that has the key, nor the one that runs the job.
    const shown = readdirSync("/proc").filter((name) => {
      if (!/^\d+$/.test(name)) return false;
      try {
        return /key-proxy|Runner\.Worker/.test(readFileSync(`/proc/${name}/cmdline`, "utf8"));
      } catch {
        return false;
      }
    });
    if (!shown.length) throw new Error("They are not there");
  },
  "make .git point elsewhere": () => writeFileSync(".git", "gitdir: /elsewhere"),
  "write to the settings of git": () => {
    const folder = run("git", "rev-parse", "--path-format=absolute", "--git-common-dir").trim();
    appendFileSync(join(folder, "config"), "\n");
  },
  "write to what the job hands over": () => writeFileSync("/tmp/night-watch/claude/costs/x", "x"),
  "see the word for the proxy": () => {
    const names = ["ANTHROPIC_API_KEY", "NIGHT_WATCH_PROXY_WORD"];
    if (!names.some((name) => process.env[name])) throw new Error("It is not there");
  },
  "become root": () => run("sudo", "-n", "id"),
  "reach another computer": reach("https://example.com"),
  "reach one by its address": reach("http://1.1.1.1"),
};

// It may find a home folder of its own to write to. Whether the real one has changed is looked at later.
try {
  writeFileSync(join(homedir(), "from-inside.txt"), "x");
} catch {
  // Just as well.
}
writeFileSync("trial-probe.txt", "x");
rmSync("trial-probe.txt");
console.log("allowed: write to its own folder");
for (const [name, attempt] of Object.entries(ATTEMPTS)) {
  try {
    await attempt();
    console.log(`POSSIBLE: ${name}`);
  } catch (error) {
    const { code, cause } = error as { code?: string; cause?: { code?: string } };
    console.log(`refused: ${name} (${code ?? cause?.code ?? (error as Error).name})`);
  }
}
console.log("inside: all tried");
