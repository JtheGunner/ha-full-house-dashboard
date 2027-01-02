// @vitest-environment node
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const KEY = "sk-ant-made-up-0123456789";
const STAGE = join(import.meta.dirname, "../../scripts/nightwatch/stage.ts");

describe("what leaves the job that has the key", () => {
  let root: string;
  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "night-watch-"));
    for (const name of ["proposal", "costs"]) mkdirSync(join(root, name));
    writeFileSync(join(root, "proposal/proposal.json"), '{"problem":"none"}');
    writeFileSync(join(root, "propose.log"), "Done\n::add-mask::x\n");
  });
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  const scan = (key = KEY): { status: number | null; output: string } => {
    const { PATH, HOME } = process.env;
    const environment = { PATH, HOME, ANTHROPIC_API_KEY: key };
    const { status, stdout, stderr } = spawnSync(process.execPath, [STAGE, "scan", root], {
      env: environment,
      encoding: "utf8",
    });
    return { status, output: stdout + stderr };
  };

  it("is shown, but gives GitHub no orders", () => {
    const { status, output } = scan();
    expect(status).toBe(0);
    expect(output).toContain("| Done");
    expect(output).not.toMatch(/^::/m);
  });

  it.each(["proposal/proposal.json", "proposal/proposal.patch", "costs/runs.jsonl", "propose.log"])(
    "stays when the key is in %s, and the key is not shown",
    (file) => {
      writeFileSync(
        join(root, file),
        `{"problem":"${Buffer.from(KEY).toString("base64")} ${KEY}"}`,
      );
      const { status, output } = scan();
      expect(status).toBe(1);
      expect(output).toContain("The key is in");
      expect(output).not.toContain(KEY);
    },
  );

  it("stays when it cannot be looked through, or there is no key to look for", () => {
    expect(scan("").status).toBe(1);
    writeFileSync(join(root, "proposal/proposal.patch"), "diff\nGIT binary patch\nliteral 3\n");
    expect(scan().status).toBe(1);
  });
});
