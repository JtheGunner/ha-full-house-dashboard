// @vitest-environment node
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { askGitHub } from "../../scripts/nightwatch/artifacts";
import { run } from "../../scripts/nightwatch/command";
import { serveGitHub } from "./fake-github";

const PROGRAM = join(import.meta.dirname, "../../scripts/nightwatch/github-answer.ts");

describe("an answer of GitHub", () => {
  let close = (): void => {};
  afterEach(() => {
    close();
    vi.unstubAllEnvs();
  });
  const ask = async (path: string, answers: Record<string, string>, more: object = {}) => {
    const github = await serveGitHub(answers);
    ({ close } = github);
    return run([process.execPath, PROGRAM, path], {
      environment: { PATH: process.env.PATH, ...github.environment, ...more },
    });
  };
  const LOG = "\u001b[36;1mcoloured\u001b[0m ü\r\n";

  it("is given as it is, whatever a terminal would make of it", async () => {
    expect(await ask("repos/a/b/x?c=1", { "/repos/a/b/x?c=1": LOG })).toMatchObject({
      ...{ code: 0, stdout: LOG },
    });
  });

  it("can lie elsewhere, where nobody gets the token", async () => {
    const { code, stdout } = await ask("repos/a/b/logs", { "/logs": LOG });
    expect({ code, stdout }).toEqual({ code: 0, stdout: LOG });
  });

  it("is waited for no longer than is asked for", async () => {
    const github = await serveGitHub({ "/repos/a/b/x": "late" });
    ({ close } = github);
    for (const [name, value] of Object.entries(github.environment)) vi.stubEnv(name, value);
    // The server is in this process, which waits, so it never answers.
    const start = Date.now();
    expect(() => askGitHub("repos/a/b/x", 1_000)).toThrow(/does not answer repos.*ETIMEDOUT/);
    expect(Date.now() - start).toBeLessThan(60_000);
  });

  it("is missing with its reason, and without the token", async () => {
    const { code, stdout, stderr } = await ask("repos/a/b/gone", {});
    expect({ code, stdout }).toEqual({ code: 1, stdout: "" });
    expect(stderr).toContain("404");
    expect(stderr).toContain("Not Found");
    expect(stderr).not.toContain("the-token");
    const without = await ask("repos/a/b/x", { x: "" }, { GH_TOKEN: "" });
    expect(without.stderr).toContain("GH_TOKEN");
  });
});
