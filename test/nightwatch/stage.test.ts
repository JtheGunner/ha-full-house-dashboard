// @vitest-environment node
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { MOST_VERSIONS, partsOf, SHARES } from "../../scripts/nightwatch/conclude";
import { sealOf } from "../../scripts/nightwatch/handover";
import { hashOf, load, save, type Assembled, type Checked } from "../../scripts/nightwatch/stages";
import { fakeGitHub } from "./fake-gh";

const KEY = "sk-ant-made-up-0123456789";
const STAGE = join(import.meta.dirname, "../../scripts/nightwatch/stage.ts");

describe("what leaves the job that has the key", () => {
  let root: string;
  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "night-watch-"));
    for (const name of ["proposal", "costs"]) mkdirSync(join(root, name));
    writeFileSync(join(root, "proposal/proposal.json"), '{"problem":"none"}');
    writeFileSync(join(root, "costs/runs.jsonl"), "");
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

  it("is shown line by line, whatever separates the lines", () => {
    const separators = ["\r", "\r\n", "\u2028", "\u2029", "\v", "\f", "\u0085"];
    const order = "night-watch-costs 0";
    writeFileSync(join(root, "propose.log"), separators.map((one) => `a${one}${order}`).join("\n"));
    const { output } = scan();
    expect(output).not.toMatch(/[\r\u2028\u2029\v\f\u0085]/);
    expect(output.match(/^\| night-watch-costs 0$/gm)).toHaveLength(separators.length);
    expect(output).not.toMatch(/^night-watch/m);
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

  it("stays when there is no key to look for", () => {
    expect(scan("").status).toBe(1);
  });

  it("leaves without a proposal that cannot be looked through, for the costs have to be known", () => {
    writeFileSync(join(root, "proposal/proposal.patch"), "diff\nGIT binary patch\nliteral 3\n");
    const { status, output } = scan();
    expect(status).toBe(0);
    expect(output).toContain("cannot be looked through");
    expect(existsSync(join(root, "proposal"))).toBe(false);
    expect(existsSync(join(root, "costs/runs.jsonl"))).toBe(true);
  });
});

// Each result takes three calls of a program.
describe("the job that puts the results together", { timeout: 60_000 }, () => {
  const ASSEMBLED: Assembled = {
    ...{ ref: "HEAD", base: "a".repeat(40), tree: "b".repeat(40), title: "Use the new picker" },
    ...{ patch: "a patch", sha256: hashOf("a patch"), versions: ["nightly-20270101"] },
    ...{ objections: [], flags: ["src/a.ts:1 fetch"], files: [], ownTests: [], isComplete: true },
  };
  let root: string;
  let left: Map<string, string>;
  const leave = (part: string, more: object = {}): void => {
    const result = part === "checks" ? {} : { result: "fine" };
    const all = { part, sha256: ASSEMBLED.sha256, objections: [], ...result, ...more };
    left.set(part, JSON.stringify(all));
  };
  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "night-watch-"));
    save(join(root, "assembled"), "assembled", ASSEMBLED);
    left = new Map();
    for (const part of partsOf(MOST_VERSIONS, SHARES)) leave(part);
  });
  afterEach(() => rmSync(root, { recursive: true, force: true }));
  const concludeWith = (seal = sealOf(join(root, "assembled"))) => {
    const file = join(root, "github-output");
    writeFileSync(file, "");
    fakeGitHub(join(root, "bin"), left);
    const run = { GITHUB_REPOSITORY: "a/b", GITHUB_RUN_ID: "9", GITHUB_RUN_ATTEMPT: "1" };
    const PATH = `${join(root, "bin")}:${process.env.PATH}`;
    const { status } = spawnSync(process.execPath, [STAGE, "conclude", root], {
      env: { ...run, PATH, HOME: process.env.HOME, ASSEMBLED_SEAL: seal, GITHUB_OUTPUT: file },
      encoding: "utf8",
    });
    return { status, told: readFileSync(file, "utf8") };
  };

  it("says that the repair can be used when every part is fine, and seals that", () => {
    const { status, told } = concludeWith();
    expect(status).toBe(0);
    expect(told).toContain("usable=true\n");
    expect(told).toContain(`seal=${sealOf(join(root, "checked"))}\n`);
  });

  it("takes nothing from a part that says more than its result", () => {
    leave("looks-1", { patch: "other", flags: [] });
    expect(concludeWith().told).toContain("usable=false\n");
    const { patch, flags } = load<Checked>(join(root, "checked"), "checked");
    expect({ patch, flags }).toEqual({ patch: "a patch", flags: ASSEMBLED.flags });
  });

  it.each<[string, () => void]>([
    ["is missing", () => left.delete("checks")],
    ["is about another patch", () => leave("looks-1", { sha256: "c".repeat(64) })],
    ["says that it is another one", () => leave("looks-1", { part: "checks" })],
    ["is not understood", () => leave("looks-1", { result: "good" })],
    ["found something", () => leave("looks-1", { objections: [{ text: "no rooms" }] })],
  ])("turns the repair down when a part %s", (_, change) => {
    change();
    expect(concludeWith().told).toContain("usable=false\n");
  });

  it("takes no patch but the one that was named to GitHub", () => {
    const seal = sealOf(join(root, "assembled"));
    save(join(root, "assembled"), "assembled", { ...ASSEMBLED, flags: [] });
    const { status, told } = concludeWith(seal);
    expect(status).toBe(1);
    expect(told).toBe("");
  });
});
