// @vitest-environment node
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { lineOf, marksOf } from "../../scripts/nightwatch/budget";
import { run } from "../../scripts/nightwatch/command";
import { MOST_VERSIONS, partsOf, SHARES } from "../../scripts/nightwatch/conclude";
import { sealOf } from "../../scripts/nightwatch/handover";
import { lineFor } from "../../scripts/nightwatch/open-repair";
import {
  hashOf,
  load,
  save,
  type Assembled,
  type Checked,
  type Finding,
} from "../../scripts/nightwatch/stages";
import { makeUp } from "../../scripts/nightwatch/trial/finding";
import { buildOf, MISSING_PICKER, SUBJECT } from "./builds";
import { answersFor, archiveOf, serveGitHub } from "./fake-github";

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

describe("what is said once Claude has ended", { timeout: 60_000 }, () => {
  let root: string;
  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "night-watch-"));
    for (const name of ["watch", "costs"]) mkdirSync(join(root, name));
    writeFileSync(join(root, "costs/runs.jsonl"), "");
    const [before, after] = ["nightly-20261230", "nightly-20270101"].map((id) => {
      const build = buildOf(id);
      return { ...build, core: { ...build.core, commit: "a".repeat(40) } };
    });
    const differences = [MISSING_PICKER];
    const comparison = { subject: SUBJECT.name, before, after, differences };
    const verdict = { comparison, result: "broken", reasons: differences, explanation: "Gone" };
    const cause = { lastGood: before, firstBad: after, commits: [], explanation: "Renamed" };
    writeFileSync(join(root, "watch/finding.json"), JSON.stringify({ verdict, cause }));
  });
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  const take = async (said: object): Promise<{ code: number; output: string; told: string }> => {
    const proxy = createServer((_, response) => response.end(JSON.stringify(said)));
    await once(proxy.listen(0, "127.0.0.1"), "listening");
    const file = join(root, "github-output");
    writeFileSync(file, "");
    const { PATH, HOME } = process.env;
    const child = spawn(process.execPath, [STAGE, "take", root], {
      env: {
        ...{ PATH, HOME, GITHUB_OUTPUT: file, WATCH_SEAL: sealOf(join(root, "watch")) },
        NIGHT_WATCH_PROXY: `http://127.0.0.1:${(proxy.address() as AddressInfo).port}`,
        NIGHT_WATCH_PROXY_WORD: "a-word-for-this-run-alone",
      },
    });
    let output = "";
    for (const stream of [child.stdout, child.stderr])
      stream.setEncoding("utf8").on("data", (text: string) => (output += text));
    const [code] = (await once(child, "close")) as [number];
    proxy.close();
    return { code, output, told: readFileSync(file, "utf8") };
  };
  const costs = (): string => readFileSync(join(root, "costs/runs.jsonl"), "utf8");

  it("is why it was never answered, while the costs are still handed over", async () => {
    const refusal = "401: The API refused: authentication_error";
    const { code, output, told } = await take({ dollars: 0, answered: 0, refusal });
    expect(code).toBe(0);
    expect(output).toMatch(
      /^::error::Claude was never answered, so nothing was repaired\. .*401: The API refused: authentication_error/m,
    );
    expect(told).toContain("answered=no\n");
    expect(costs()).toBe("");
  });

  it("is no other order to GitHub, whatever the reason holds", async () => {
    const refusal = "400: a\n::add-mask::x\r::stop-commands::y%0A::z";
    const { output } = await take({ dollars: 0, answered: 0, refusal });
    expect(output.match(/^::/gm)).toHaveLength(1);
    expect(output).not.toMatch(/\r|%/);
  });

  it("is that nothing was asked when there was not even a refusal", async () => {
    const { output, told } = await take({ dollars: 0, answered: 0 });
    expect(output).toMatch(/^::error::.*asked nothing/m);
    expect(told).toContain("answered=no\n");
  });

  it("is nothing when it was answered, even if something was refused later", async () => {
    const refusal = "403: The limit of this run is reached";
    const { output, told } = await take({ dollars: 2, answered: 3, refusal });
    expect(output).not.toContain("::error::");
    expect(told).toContain("answered=yes\n");
    expect(JSON.parse(costs())).toMatchObject({ dollars: 2 });
  });

  it("is an error when the proxy does not say whether it was answered", async () => {
    expect((await take({ dollars: 0 })).code).toBe(1);
    expect(costs()).toBe("");
  });
});

describe("what is asked before the key is there", { timeout: 60_000 }, () => {
  let root: string;
  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "night-watch-"));
    makeUp(join(root, "watch"), "2026.12.2", "nightly-20270101");
  });
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  /** Every path of GitHub with its answer. */
  const ask = async (stage: string, answers: Record<string, string | Buffer>) => {
    const github = await serveGitHub(answers);
    const file = join(root, "github-output");
    writeFileSync(file, "");
    const { code: status, stdout } = await run([process.execPath, STAGE, stage, root], {
      environment: {
        ...{ PATH: process.env.PATH, HOME: process.env.HOME, GITHUB_OUTPUT: file },
        ...{ GITHUB_REPOSITORY: "a/b", GITHUB_RUN_ID: "9", GITHUB_RUN_NUMBER: "2" },
        ...{ GITHUB_RUN_ATTEMPT: "1", WATCH_SEAL: sealOf(join(root, "watch")) },
        ...github.environment,
      },
    });
    github.close();
    return { status, stdout, told: readFileSync(file, "utf8") };
  };
  const findingHere = (): Finding =>
    JSON.parse(readFileSync(join(root, "watch/finding.json"), "utf8")) as Finding;
  const pulls = (...all: string[][]): string =>
    JSON.stringify(
      all.map((marks, index) => ({
        ...{ html_url: `https://github.com/a/b/pull/${5 + index}` },
        body: `Text\n\n${lineFor(marks)}`,
        head: { ref: "fix/night-watch-0123456789", repo: { full_name: "a/b" } },
      })),
    );

  it("is whether a repair of this break waits already, which then is enough", async () => {
    const { status, stdout, told } = await ask("known", {
      "pulls?": pulls(marksOf(findingHere())),
    });
    expect(status).toBe(0);
    expect(told).toBe("repaired=yes\n");
    expect(stdout).toContain("::notice::");
    expect(stdout).toContain("https://github.com/a/b/pull/5");
    expect(stdout).not.toContain("::warning::");
  });

  it("names what such a repair says nothing about", async () => {
    const finding = findingHere();
    const [since, first] = marksOf(finding);
    const [reason] = finding.verdict.reasons;
    finding.verdict.reasons.push({ ...reason!, where: "b-card ::error::x" });
    writeFileSync(join(root, "watch/finding.json"), JSON.stringify(finding));
    const other = marksOf(finding)[2]!;
    const { stdout, told } = await ask("known", { "pulls?": pulls([since!, first!]) });
    expect(told).toBe("repaired=yes\n");
    const warning = /^::warning::.*$/m.exec(stdout)?.[0];
    expect(warning).toContain("b-card");
    expect(warning).not.toContain(reason!.where);
    expect(stdout).not.toMatch(/^::error/m);
    // One that waits for it as well is enough.
    const both = await ask("known", { "pulls?": pulls([since!, first!], [other]) });
    expect(both.stdout).not.toContain("::warning::");
    expect(both.stdout).toContain("pull/6");
  });

  it("does not say that a full list of marks leaves something out", async () => {
    const finding = findingHere();
    const [reason] = finding.verdict.reasons;
    finding.verdict.reasons = Array.from({ length: 53 }, (_, index) => ({
      ...reason!,
      where: `card-${index + 1}`,
    }));
    writeFileSync(join(root, "watch/finding.json"), JSON.stringify(finding));
    const { stdout, told } = await ask("known", { "pulls?": pulls(marksOf(finding)) });
    expect(told).toBe("repaired=yes\n");
    const warning = /^::warning::.*$/m.exec(stdout)?.[0];
    expect(warning).toContain("names only the first 50");
    expect(warning).toContain("not known");
    expect(warning).toContain("card-51; card-52; card-53");
    expect(stdout).not.toMatch(/does not name|Not named/);
  });

  it("is no reason to wait when it is another break", async () => {
    expect((await ask("known", { "pulls?": pulls(["0123456789abcdef"]) })).told).toBe(
      "repaired=no\n",
    );
  });

  it("is not answered when GitHub is silent", async () => {
    const { status, told } = await ask("known", {});
    expect({ status, told }).toEqual({ status: 1, told: "" });
  });

  it("is whether enough is left, and says so when it is not", async () => {
    const at = new Date().toISOString();
    const line = lineOf({ id: "a", at, dollars: 28, what: "x", marks: ["0123456789abcdef"] });
    const { archive, hash } = archiveOf("runs.jsonl", line);
    const before = {
      ...{ id: 8, run_number: 1, path: ".github/workflows/night-watch.yaml", head_branch: "main" },
      ...{ status: "completed", created_at: at, repository: { id: 7 }, head_repository: { id: 7 } },
    };
    const from = { id: 8, repository_id: 7, head_repository_id: 7, head_branch: "main" };
    const artifact = { id: 3, name: "night-watch-costs", expired: false, digest: `sha256:${hash}` };
    const steps = [
      { name: "Start the proxy that has the key", conclusion: "success" },
      { name: "Hand over the costs", conclusion: "success" },
    ];
    const { status, stdout } = await ask("costs", {
      "workflows/": JSON.stringify({ workflow_runs: [before] }),
      "runs/8/artifacts": JSON.stringify({ artifacts: [{ ...artifact, workflow_run: from }] }),
      "runs/8/jobs": JSON.stringify({
        jobs: [{ id: 4, name: "propose", conclusion: "success", steps }],
        total_count: 1,
      }),
      "jobs/4/logs": `2027-02-05T03:00:00Z night-watch-costs ${hash}\n`,
      "artifacts/3/zip": archive,
    });
    expect(status).toBe(1);
    expect(stdout).toMatch(/^::error::The repairs of \d{4}-\d\d have cost 28\.00 dollars\./m);
    expect(stdout).not.toContain("never answered");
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
  const concludeWith = async (seal = sealOf(join(root, "assembled"))) => {
    const file = join(root, "github-output");
    writeFileSync(file, "");
    const github = await serveGitHub(answersFor(left));
    const job = { GITHUB_REPOSITORY: "a/b", GITHUB_RUN_ID: "9", GITHUB_RUN_ATTEMPT: "1" };
    const { PATH, HOME } = process.env;
    const { code: status } = await run([process.execPath, STAGE, "conclude", root], {
      environment: {
        ...{ ...job, ...github.environment, PATH, HOME },
        ...{ ASSEMBLED_SEAL: seal, GITHUB_OUTPUT: file },
      },
    });
    github.close();
    return { status, told: readFileSync(file, "utf8") };
  };

  it("says that the repair can be used when every part is fine, and seals that", async () => {
    const { status, told } = await concludeWith();
    expect(status).toBe(0);
    expect(told).toContain("usable=true\n");
    expect(told).toContain(`seal=${sealOf(join(root, "checked"))}\n`);
  });

  it("takes nothing from a part that says more than its result", async () => {
    leave("looks-1", { patch: "other", flags: [] });
    expect((await concludeWith()).told).toContain("usable=false\n");
    const { patch, flags } = load<Checked>(join(root, "checked"), "checked");
    expect({ patch, flags }).toEqual({ patch: "a patch", flags: ASSEMBLED.flags });
  });

  it.each<[string, () => void]>([
    ["is missing", () => left.delete("checks")],
    ["is about another patch", () => leave("looks-1", { sha256: "c".repeat(64) })],
    ["says that it is another one", () => leave("looks-1", { part: "checks" })],
    ["is not understood", () => leave("looks-1", { result: "good" })],
    ["found something", () => leave("looks-1", { objections: [{ text: "no rooms" }] })],
  ])("turns the repair down when a part %s", async (_, change) => {
    change();
    expect((await concludeWith()).told).toContain("usable=false\n");
  });

  it("takes no patch but the one that was named to GitHub", async () => {
    const seal = sealOf(join(root, "assembled"));
    save(join(root, "assembled"), "assembled", { ...ASSEMBLED, flags: [] });
    const { status, told } = await concludeWith(seal);
    expect(status).toBe(1);
    expect(told).toBe("");
  });
});
