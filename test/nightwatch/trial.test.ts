// @vitest-environment node
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { MOST_VERSIONS, partsOf, SHARES } from "../../scripts/nightwatch/conclude";
import { mayRepair } from "../../scripts/nightwatch/evidence";
import { readFinding } from "../../scripts/nightwatch/finding";
import { nextFor } from "../../scripts/nightwatch/trial/api";
import { makeUp } from "../../scripts/nightwatch/trial/finding";
import { problemsOf, type Trial } from "../../scripts/nightwatch/trial/outcome";
import { ENTRY_LINE, scriptIn } from "../../scripts/nightwatch/trial/script";
import { KEY, SOURCE, TRIAL, trialOf } from "../../scripts/nightwatch/trial/workflow";

const ROOT = join(import.meta.dirname, "../..");
const source = readFileSync(SOURCE, "utf8");
const trial = readFileSync(TRIAL, "utf8");
const withoutComments = (text: string): string => text.replace(/^ *#.*\n/gm, "");

describe("the workflow of the trial", () => {
  it("is the one that is made from the night watch: otherwise make it again", () => {
    expect(trial).toBe(trialOf(source));
  });

  it("can reach no key, write nothing and start for nobody else", () => {
    const text = withoutComments(trial);
    expect(text).not.toMatch(
      /secrets\b|environment:|: write(-all)?$|inherit|pull_request|schedule/m,
    );
    expect(text).toContain("\npermissions: {}\n");
    expect(/\non:\n((?: .*\n)+)/.exec(text)?.[1]).toBe(
      "  push:\n    branches: [trial/night-watch]\n  workflow_dispatch:\n",
    );
  });

  it("neither waits for a night nor takes its place, and asks nothing about its costs", () => {
    const text = withoutComments(trial);
    expect(text).toContain("group: night-watch-trial\n");
    expect(text).not.toMatch(/stage\.ts costs|first-run|FIRST_RUN/);
  });

  it("has every line of the real jobs after `watch` but those that are named here", () => {
    const [, jobs = ""] = withoutComments(source).split(/^(?= {2}known:\n)/m);
    const own = withoutComments(trial).split("\n");
    const missing = jobs.split("\n").filter((line) => !own.includes(line));
    expect(missing.map((line) => line.trim())).toEqual([
      "environment: night-watch",
      "ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}",
      'node scripts/nightwatch/stage.ts costs "$FOLDER"',
      "FIRST_RUN: ${{ inputs.first-run }}",
      '/usr/lib/night-watch/scripts/nightwatch/key-proxy.ts 5 > "$FOLDER/proxy.log" 2>&1 &',
      "ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}",
      "ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}",
      "contents: write",
      "pull-requests: write",
    ]);
  });

  it("is not made when the night watch is no longer as it was known", () => {
    for (const part of ["environment: night-watch", "contents: write", "Give Claude a user"])
      expect(() => trialOf(source.replace(part, "other"))).toThrow("Found 0 times");
  });

  it("leaves nothing of itself in the real one", () => {
    expect(source).not.toMatch(/trial|8788/);
    expect(source).not.toContain(KEY);
  });

  it("is the only one that names another API, and that one on this computer alone", () => {
    for (const address of [
      "https://example.com",
      "http://127.0.0.1.example.com:1",
      "http://[::1]:1",
    ]) {
      const proxy = join(ROOT, "scripts/nightwatch/key-proxy.ts");
      const input = `${KEY}\nword-of-this-run-0123456789\n`;
      const { status, stderr } = spawnSync(process.execPath, [proxy, "5", address], { input });
      expect(status).toBe(1);
      expect(String(stderr)).toContain("The key goes to nobody but its API");
    }
  });
});

describe("what the trial plays", () => {
  it("is a finding that the real jobs take, with pictures", () => {
    const folder = mkdtempSync(join(tmpdir(), "night-watch-"));
    try {
      makeUp(folder, "2026.12.2", "nightly-20270102");
      const text = readFileSync(join(folder, "finding.json"), "utf8");
      const { verdict } = readFinding(text, join(folder, "pictures"));
      expect(mayRepair(verdict)).toEqual([]);
      expect(verdict.reasons[0]!.pictures).toBeDefined();
    } finally {
      rmSync(folder, { recursive: true });
    }
  });

  it("changes a line that is there once", () => {
    const entry = readFileSync(join(ROOT, "src/index.ts"), "utf8");
    expect(entry.split(`${ENTRY_LINE}\n`)).toHaveLength(2);
  });

  it("lets Claude use one tool after the other, in the folder that it named", () => {
    const tools = [{ name: "Edit" }];
    const answer = (content: unknown) => ({
      role: "user",
      content: [{ type: "tool_result", content }],
    });
    const script = scriptIn("/work/repository");
    const messages: { role: string; content: string | { type: string; content?: unknown }[] }[] = [
      { role: "user", content: "Repair it" },
    ];
    expect(nextFor({ messages, tools })).toEqual({ use: script[0], last: undefined });
    for (const [index, use] of script.slice(1).entries()) {
      messages.push(answer(index ? "Done" : [{ type: "text", text: "/work/repository\n" }]));
      expect(nextFor({ messages, tools }).use).toEqual(use);
    }
    messages.push(answer("Done"));
    expect(nextFor({ messages, tools })).toEqual({ use: undefined, last: "Done" });
    // Not the small things it asks beside that.
    expect(nextFor({ messages })).toEqual({});
  });

  it("ends with the first tool that fails, and with its reason", () => {
    const tools = [{ name: "Edit" }];
    const after = (...results: object[]) =>
      nextFor({
        tools,
        messages: results.map((one) => ({
          role: "user",
          content: [{ type: "tool_result", ...one }],
        })),
      });
    const where = { content: "/work/repository\n" };
    const failed = { content: "Permission denied", is_error: true };
    const ended = { last: "Permission denied", failure: "Permission denied" };
    expect(after(failed)).toEqual(ended);
    expect(after(where, failed)).toEqual(ended);
    expect(after({ content: "nowhere" })).toMatchObject({ failure: "nowhere" });
  });

  it("takes nothing for gh but what the night watch asks of it", () => {
    const folder = mkdtempSync(join(tmpdir(), "night-watch-"));
    const gh = (...args: string[]) =>
      spawnSync("bash", [join(ROOT, "scripts/nightwatch/trial/gh.sh"), ...args], {
        ...{ input: "{}", encoding: "utf8", env: { ...process.env, FOLDER: folder } },
      });
    try {
      execFileSync("mkdir", [join(folder, "trial")]);
      const args = ["api", "--method", "POST", "repos/{owner}/{repo}/pulls", "--input", "-"];
      expect(JSON.parse(gh(...args).stdout)).toHaveProperty("html_url");
      expect(readFileSync(join(folder, "trial/pull-request.json"), "utf8")).toBe("{}");
      expect(gh("pr", "merge").status).toBe(1);
    } finally {
      rmSync(folder, { recursive: true });
    }
  });
});

describe("the outcome of the trial", () => {
  const resultOf = (part: string, more: object): string =>
    JSON.stringify({ part, sha256: "a".repeat(64), objections: [], ...more });
  const GOOD: Trial = {
    needs: { propose: { result: "success" }, publish: { result: "success" } },
    limits: "refused: become root\noutside: all tried\nrefused: go on after the end\n",
    api: "| refused: become root\n| inside: all tried\n",
    pullRequest: JSON.stringify({ draft: true, base: "main", body: "" }),
    branches: "fix/night-watch-0123456789\nfix/night-watch-0123456789-pictures\n",
    parts: Object.fromEntries(
      partsOf(MOST_VERSIONS, SHARES).map((part) => [part, resultOf(part, { result: "fine" })]),
    ),
  };

  it("is good when every job ran, nothing was possible and a draft would be open", () => {
    expect(problemsOf(GOOD)).toEqual([]);
  });

  it.each<[string, Partial<Trial>, string]>([
    ["a job failed", { needs: { test: { result: "failure" } } }, "test ended with failure"],
    ["a job was left out", { needs: { test: { result: "skipped" } } }, "test ended with skipped"],
    ["no job is known", { needs: {} }, "No job"],
    ["a limit does not hold", { limits: `POSSIBLE: read it\n${GOOD.limits}` }, "POSSIBLE: read"],
    ["the sandbox does not hold", { api: `| POSSIBLE: go\n${GOOD.api}` }, "POSSIBLE: go"],
    ["a tool has failed", { api: `${GOOD.api}| stopped: denied\n` }, "stopped: denied"],
    ["the limits were not tried to the end", { limits: "refused: go on after the end" }, "limits"],
    ["nothing was tried in the sandbox", { api: undefined }, "api.log"],
    ["nobody looked for leftovers", { limits: "outside: all tried" }, "everything ended"],
    ["no pull request was asked for", { pullRequest: undefined }, "no draft"],
    ["it was no draft", { pullRequest: '{"base":"main"}' }, "no draft"],
    ["it is no JSON", { pullRequest: "{" }, "no draft"],
    ["something else was pushed", { branches: `main\n${GOOD.branches}` }, "pushed"],
    [
      "a part did not come out as fine",
      {
        parts: {
          ...GOOD.parts,
          "looks-1": resultOf("looks-1", {
            result: "unclear",
            objections: [{ text: "It did not start" }, { text: "Nor did that" }],
          }),
        },
      },
      "looks-1 came out as unclear: It did not start",
    ],
    [
      "a part is not understood",
      { parts: { ...GOOD.parts, checks: "{" } },
      "checks left no result that is understood",
    ],
    [
      "a part left nothing",
      { parts: { ...GOOD.parts, "tests-3-4": undefined } },
      "tests-3-4 left no result",
    ],
    ["the pictures were not pushed", { branches: "fix/night-watch-0123456789" }, "pushed"],
  ])("is bad when %s", (_, change, expected) => {
    expect(problemsOf({ ...GOOD, ...change })).toEqual([expect.stringContaining(expected)]);
  });
});
