import { homedir } from "node:os";
import { describe, expect, it, vi } from "vitest";
import { argumentsFor, askClaude, type Request } from "../../scripts/nightwatch/claude";
import type { CommandResult, Run } from "../../scripts/nightwatch/command";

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
    // What other programs of this person keep in the temporary folder stays hidden.
    expect(sandbox.filesystem.denyRead).toEqual(expect.arrayContaining([homedir()]));
    if (process.platform === "darwin")
      expect(sandbox.filesystem.denyRead).toContain("/private/tmp");
    expect(sandbox.filesystem.allowRead).toContain("/own");
    expect(permissions.deny).toEqual(["Edit(//builds/new/homeassistant/**)"]);
    expect(valueOf(args, "--disallowedTools")).toContain("Bash(git push *)");
    expect(valueOf(args, "--max-budget-usd")).toBe("2.00");
  });

  it("has no web when it is sealed", () => {
    expect(valueOf(argumentsFor(REQUEST, "/own"), "--tools")).toContain("WebFetch");
    const sealed = argumentsFor({ ...REQUEST, isSealed: true }, "/own").join(" ");
    expect(sealed).not.toContain("WebFetch");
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
      structured_output: { title: "Use the\nnew way", explanation: "Because" },
    });
    expect(await answerTo({ stdout: `A notice\n${stdout}\n` }).answer).toMatchObject({
      dollars: 0.42,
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
});
