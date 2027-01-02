import { describe, expect, it, vi } from "vitest";
import { argumentsFor, askClaude, type Request } from "../../scripts/nightwatch/claude";
import type { CommandResult, Run } from "../../scripts/nightwatch/command";
import { hiddenFolders } from "../../scripts/nightwatch/sandbox";

const REQUEST: Request = {
  prompt: "Repair it",
  folder: "/work",
  readable: ["/builds/new/homeassistant"],
  limits: { seconds: 60, dollars: 2 },
};
const valueOf = (args: string[], name: string): string => args[args.indexOf(name) + 1]!;

describe("Claude runs without a person and", () => {
  it("writes to its folder alone and reaches no other computer", () => {
    const args = argumentsFor(REQUEST, "/own");
    const { sandbox, permissions } = JSON.parse(valueOf(args, "--settings"));
    expect(sandbox).toMatchObject({
      enabled: true,
      failIfUnavailable: true,
      allowUnsandboxedCommands: false,
      network: { allowedDomains: [] },
    });
    expect(sandbox.filesystem.denyRead).toEqual(expect.arrayContaining(hiddenFolders()));
    expect(sandbox.filesystem.allowRead).toContain("/own");
    expect(permissions.deny).toEqual(["Read(//proc/**)", "Edit(//builds/new/homeassistant/**)"]);
    expect(valueOf(args, "--disallowedTools")).toContain("Bash(git push *)");
    expect(valueOf(args, "--max-budget-usd")).toBe("2.00");
  });

  it("may not write to the repository of its worktree, nor to what it only needs", () => {
    const args = argumentsFor({ ...REQUEST, needed: ["/repository/.git"] }, "/own");
    const { sandbox } = JSON.parse(valueOf(args, "--settings"));
    expect(sandbox.filesystem.denyWrite).toEqual([
      ...["/builds/new/homeassistant", "/repository/.git", "/work/.git"],
    ]);
  });

  it("has no web and reads its folders alone", () => {
    const args = argumentsFor(REQUEST, "/own");
    expect(args.join(" ")).not.toContain("Web");
    const allowed = valueOf(args, "--allowedTools").split(",");
    expect(allowed).toContain("Read(//work/**)");
    for (const tool of ["Read", "Grep", "Glob", "Edit", "Write"])
      expect(allowed).not.toContain(tool);
  });
});

describe("the answer of Claude", () => {
  const answerTo = (result: Partial<CommandResult>) => {
    const run = vi.fn<Run>(async () => ({
      code: 0,
      stdout: "",
      stderr: "",
      isTimedOut: false,
      ...result,
    }));
    return { run, answer: askClaude(REQUEST, run) };
  };

  it("tells the costs and what was done", async () => {
    const stdout = JSON.stringify({
      total_cost_usd: 0.42,
      modelUsage: { "claude-opus-5-6": {} },
      structured_output: { title: "Use the\nnew way", explanation: "Because" },
    });
    expect(await answerTo({ stdout: `A notice\n${stdout}\n` }).answer).toMatchObject({
      dollars: 0.42,
      models: ["claude-opus-5-6"],
      description: { title: "Use the new way", explanation: "Because" },
    });
  });

  it("costs as much as it may when it is not known", async () => {
    const late = await answerTo({ isTimedOut: true, stdout: '{"total' }).answer;
    expect(late).toMatchObject({ dollars: 2, problem: "The time was up" });
  });

  it("says why it ended early", async () => {
    const stdout = JSON.stringify({ is_error: true, subtype: "error_max_budget_usd" });
    expect((await answerTo({ stdout }).answer).problem).toContain("error_max_budget_usd");
  });

  it("is asked for without the secrets of the night watch", async () => {
    vi.stubEnv("GH_TOKEN", "secret");
    const { run, answer } = answerTo({ stdout: "{}" });
    await answer;
    vi.unstubAllEnvs();
    expect(run.mock.calls[0]![1]!.environment).not.toHaveProperty("GH_TOKEN");
  });

  it("is not asked for while a key is within reach", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "secret");
    const { run, answer } = answerTo({ stdout: "{}" });
    await expect(answer).rejects.toThrow("must not be here");
    vi.unstubAllEnvs();
    expect(run).not.toHaveBeenCalled();
  });

  it("costs what the proxy counted when that is more", async () => {
    let dollars = 1;
    vi.stubGlobal("fetch", async () => Response.json({ dollars: (dollars += 2) }));
    vi.stubEnv("NIGHT_WATCH_PROXY", "http://127.0.0.1:1");
    vi.stubEnv("NIGHT_WATCH_PROXY_WORD", "for this run");
    const { run, answer } = answerTo({ stdout: '{"total_cost_usd":0.5}' });
    expect((await answer).dollars).toBe(2);
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    expect(run.mock.calls[0]![1]!.environment).toMatchObject({
      ANTHROPIC_API_KEY: "for this run",
      ANTHROPIC_BASE_URL: "http://127.0.0.1:1",
    });
  });
});
