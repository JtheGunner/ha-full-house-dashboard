// @vitest-environment node
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const text = readFileSync(
  join(import.meta.dirname, "../../docs/night-watch-workflow.yaml"),
  "utf8",
);
const [head = "", body = ""] = text.split("\njobs:\n");
const parts = body.split(/^ {2}([a-z]+):\n/m).slice(1);
const jobs = Object.fromEntries(
  parts.flatMap((name, index) => (index % 2 ? [] : [[name, parts[index + 1]!]])),
);

describe("the jobs of the night watch on GitHub", () => {
  it("are one for each stage, started by hand, without rights of their own", () => {
    expect(Object.keys(jobs)).toEqual(["watch", "propose", "check", "publish"]);
    expect(/\non:\n((?: .*\n)+)/.exec(head)?.[1]).toBe("  workflow_dispatch:\n");
    expect(head).toContain("\npermissions: {}\n");
  });

  it("use the actions of others by commit only", () => {
    const used = [...text.matchAll(/uses: (\S+)/g)].map(([, action]) => action);
    expect(used.length).toBeGreaterThan(0);
    for (const action of used) expect(action).toMatch(/@[0-9a-f]{40}$/);
  });

  it("give the key to one, and the right to write to another", () => {
    const withText = (wanted: RegExp): string[] =>
      Object.keys(jobs).filter((name) => wanted.test(jobs[name]!));
    expect(withText(/secrets\./)).toEqual(["propose"]);
    expect(withText(/environment: night-watch-claude/)).toEqual(["propose"]);
    expect(withText(/: write$/m)).toEqual(["publish"]);
    expect(withText(/persist-credentials: true/)).toEqual([]);
  });

  it("run nothing of a repair where there is a token", () => {
    const step = jobs.check!.split(/^ {6}- /m).find((one) => one.includes("stage.ts check"));
    expect(step).toBeDefined();
    expect(step).not.toMatch(/token|secrets/i);
    expect(jobs.publish).not.toMatch(/npm|npx|stage\.ts check/);
  });
});
