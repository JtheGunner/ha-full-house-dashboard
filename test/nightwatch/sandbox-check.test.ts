// @vitest-environment node
import { existsSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { CommandResult, Run } from "../../scripts/nightwatch/command";
import { whySandboxFails } from "../../scripts/nightwatch/sandbox-check";

const ENDED: CommandResult = {
  code: 0,
  stdout: '{"total_cost_usd":0}',
  stderr: "",
  isTimedOut: false,
};
const DENIED = "apply-seccomp: write /proc/self/setgroups: Permission denied";

/** Asks as Claude Code does, and runs the command that the answer names. */
const claude =
  (execute: (command: string) => { content: string; is_error?: boolean }): Run =>
  async (_command, { environment, folder } = {}) => {
    expect(existsSync(join(folder!, ".git"))).toBe(true);
    const ask = async (messages: object[]): Promise<string> => {
      const answer = await fetch(`${environment!.ANTHROPIC_BASE_URL}/v1/messages?beta=true`, {
        method: "POST",
        body: JSON.stringify({ model: "a", messages, tools: [{ name: "Edit" }] }),
      });
      return answer.text();
    };
    const first = await ask([{ role: "user", content: "Try it" }]);
    const delta = /"partial_json":("(?:[^"\\]|\\.)*")/.exec(first)![1]!;
    const { command } = JSON.parse(JSON.parse(delta) as string) as { command: string };
    await ask([{ role: "user", content: [{ type: "tool_result", ...execute(command) }] }]);
    return ENDED;
  };

describe("whether commands of Claude can run", () => {
  let folder: string;
  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), "night-watch-"));
  });
  afterEach(() => rmSync(folder, { recursive: true, force: true }));

  it("is tried with one that Claude Code itself runs, and leaves nothing behind", async () => {
    const commands: string[] = [];
    const run = claude((command) => {
      commands.push(command);
      return { content: "4711\n" };
    });
    expect(await whySandboxFails(folder, { run })).toBeUndefined();
    expect(commands).toEqual([expect.stringMatching(/^node -p /)]);
    // The command itself must not hold what it has to say.
    expect(commands[0]).not.toContain("4711");
    expect(readdirSync(folder)).toEqual([]);
  });

  it("says what the command said instead", async () => {
    const run = claude(() => ({ content: `Exit code 1\n${DENIED}`, is_error: true }));
    expect(await whySandboxFails(folder, { run })).toContain(DENIED);
  });

  it("says why Claude Code has not even tried", async () => {
    const run: Run = () => Promise.resolve({ ...ENDED, code: 1, stdout: "", stderr: "no bwrap" });
    expect(await whySandboxFails(folder, { run })).toContain("no bwrap");
  });
});
