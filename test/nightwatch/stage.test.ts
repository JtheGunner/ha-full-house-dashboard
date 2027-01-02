// @vitest-environment node
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { partsOf, SHARES } from "../../scripts/nightwatch/conclude";
import { sealOf } from "../../scripts/nightwatch/handover";
import { hashOf, load, save, type Assembled, type Checked } from "../../scripts/nightwatch/stages";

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

  it("stays when it cannot be looked through, or there is no key to look for", () => {
    expect(scan("").status).toBe(1);
    writeFileSync(join(root, "proposal/proposal.patch"), "diff\nGIT binary patch\nliteral 3\n");
    expect(scan().status).toBe(1);
  });
});

describe("the job that puts the results together", () => {
  const ASSEMBLED: Assembled = {
    ...{ ref: "HEAD", base: "a".repeat(40), tree: "b".repeat(40), title: "Use the new picker" },
    ...{ patch: "a patch", sha256: hashOf("a patch"), versions: ["nightly-20270101"] },
    ...{ objections: [], flags: ["src/a.ts:1 fetch"], ownTests: [], isComplete: true },
  };
  let root: string;
  const leave = (part: string, more: object = {}): void => {
    const folder = join(root, "results", `result-${part}`);
    mkdirSync(folder, { recursive: true });
    const result = part === "checks" ? {} : { result: "fine" };
    const all = { part, sha256: ASSEMBLED.sha256, objections: [], ...result, ...more };
    writeFileSync(join(folder, "result.json"), JSON.stringify(all));
  };
  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "night-watch-"));
    save(join(root, "assembled"), "assembled", ASSEMBLED);
    for (const part of partsOf(1, SHARES)) leave(part);
  });
  afterEach(() => rmSync(root, { recursive: true, force: true }));
  const concludeWith = (seal = sealOf(join(root, "assembled"))) => {
    const file = join(root, "github-output");
    writeFileSync(file, "");
    const { PATH, HOME } = process.env;
    const { status } = spawnSync(process.execPath, [STAGE, "conclude", root], {
      env: { PATH, HOME, ASSEMBLED_SEAL: seal, GITHUB_OUTPUT: file },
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

  it("takes nothing from a part but its result", () => {
    leave("looks-1", { patch: "other", flags: [], objections: [] });
    concludeWith();
    const { patch, flags } = load<Checked>(join(root, "checked"), "checked");
    expect({ patch, flags }).toEqual({ patch: "a patch", flags: ASSEMBLED.flags });
  });

  it.each<[string, () => void]>([
    ["is missing", () => rmSync(join(root, "results/result-checks"), { recursive: true })],
    ["is about another patch", () => leave("looks-1", { sha256: "c" })],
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
