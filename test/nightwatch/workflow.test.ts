// @vitest-environment node
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { MOST_VERSIONS, partsOf, SHARES } from "../../scripts/nightwatch/conclude";

const text = readFileSync(
  join(import.meta.dirname, "../../.github/workflows/night-watch.yaml"),
  "utf8",
)
  // What it says about itself does not count.
  .replace(/^ *#.*\n/gm, "");
const JOBS = ["watch", "propose", "assemble", "test", "conclude", "publish"];
const [head = "", body = ""] = text.split("\njobs:\n");
const parts = body.split(/^ {2}([a-z]+):\n/m).slice(1);
const jobs = Object.fromEntries(
  parts.flatMap((name, index) => (index % 2 ? [] : [[name, parts[index + 1]!]])),
);

describe("the jobs of the night watch on GitHub", () => {
  it("are one for each stage, started by hand, without rights of their own", () => {
    expect(Object.keys(jobs)).toEqual(JOBS);
    expect(/\non:\n((?: .*\n)+)/.exec(head)?.[1]).toMatch(/^ {2}workflow_dispatch:\n( {4}.*\n)+$/);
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
    expect(withText(/environment: night-watch$/m)).toEqual(["propose"]);
    expect(withText(/: write$/m)).toEqual(["publish"]);
    expect(withText(/persist-credentials: true/)).toEqual([]);
  });

  const jobsWith = (wanted: RegExp): string[] =>
    Object.keys(jobs).filter((name) => wanted.test(jobs[name]!));

  it("install and start Home Assistant only where there is neither a key nor a patch to make", () => {
    expect(jobsWith(/setup-uv|stage\.ts install|playwright install/)).toEqual(["watch", "test"]);
    expect(jobsWith(/stage\.ts (watch|part)/)).toEqual(["watch", "test"]);
    expect(jobsWith(/stage\.ts (propose|sources|costs)/)).toEqual(["propose"]);
  });

  it("make and name the patch where no code of others runs", () => {
    expect(jobsWith(/stage\.ts assemble/)).toEqual(["assemble"]);
    expect(jobsWith(/stage\.ts conclude/)).toEqual(["conclude"]);
    expect(jobs.publish).toContain("CHECKED_SHA256: ${{ needs.assemble.outputs.sha256 }}");
    // A job that runs code of others can leave a result, and nothing else.
    expect(jobs.test).not.toContain("outputs:");
    expect(jobs.test!.match(/upload-artifact/g)).toHaveLength(1);
    expect(jobs.test).toContain("name: result-${{ matrix.part }}");
    expect(jobs.publish).not.toMatch(/needs\.test|name: result|npm (run|test)|npx/);
  });

  it("read nothing that an earlier job did not name to GitHub itself", () => {
    const seals = {
      watch: "watch",
      propose: "proposal",
      assemble: "assembled",
      conclude: "checked",
    };
    for (const [from, name] of Object.entries(seals)) {
      const variable = `${name.toUpperCase()}_SEAL: \${{ needs.${from}.outputs.seal }}`;
      for (const job of JOBS.filter((one) => one !== from))
        if (jobs[job]!.includes(`name: ${name}\n`)) expect(jobs[job], job).toContain(variable);
      expect(jobs[from]).toMatch(/seal: \$\{\{ steps\.[a-z]+\.outputs\.seal \}\}/);
    }
  });

  it("run every part of the checks at the same time, and a missing one counts", () => {
    const [, list] = /part:\n((?: {10,}- .*\n)+)/.exec(jobs.test!) ?? [];
    const named = list!.trim().split(/\s*- /).filter(Boolean);
    expect(named.map((name) => name.trim())).toEqual(partsOf(MOST_VERSIONS, SHARES));
    expect(jobs.test).toContain("fail-fast: false");
    expect(jobs.conclude).toMatch(/if: always\(\) && needs\.assemble\.outputs\.usable == 'true'/);
  });

  it("run nothing of a repair where there is a token", () => {
    const step = jobs.test!.split(/^ {6}- /m).find((one) => one.includes("stage.ts part"));
    expect(step).toBeDefined();
    expect(step).not.toMatch(/token|secrets/i);
  });

  it("use programs of a certain version alone, and no cache that another run filled", () => {
    const stepsWith = (action: string): string[] =>
      text.split(/^ {6}- /m).filter((step) => step.includes(`uses: ${action}@`));
    for (const step of stepsWith("actions/setup-node")) {
      expect(step).toMatch(/node-version: \d+\.\d+\.\d+\n/);
      expect(step).toContain("package-manager-cache: false");
    }
    expect(stepsWith("astral-sh/setup-uv")).toHaveLength(2);
    for (const step of stepsWith("astral-sh/setup-uv")) {
      expect(step).toMatch(/version: "\d+\.\d+\.\d+"\n/);
      expect(step).toMatch(/checksum: "[0-9a-f]{64}"\n/);
      expect(step).toContain("enable-cache: false");
    }
    expect(text).not.toMatch(/npm install|lts\/\*|@latest/);
    expect(text).toContain("npm ci --ignore-scripts --prefix scripts/nightwatch/claude-code");
  });

  it.each([
    ["propose", "costs", "night-watch-costs", "night-watch-costs"],
    ["test", "result", "result-${{ matrix.part }}", "night-watch-result"],
  ])("say in the log of %s what they left as the %s", (job, id, name, word) => {
    const steps = jobs[job]!.split(/^ {6}- /m);
    const at = steps.findIndex((step) => step.startsWith(`name: Hand over the ${id}\n`));
    expect(steps[at]).toContain(`name: ${name}\n`);
    expect(steps[at + 1]).toContain(`echo "${word} $DIGEST"`);
    expect(steps[at + 1]).toContain(`DIGEST: \${{ steps.${id}.outputs.artifact-digest }}`);
  });

  it("read the results by way of GitHub, which knows the job that made each", () => {
    expect(jobs.conclude).toContain("actions: read");
    expect(jobs.conclude).not.toMatch(/name: result|path: .*results/);
  });

  it("put no value of GitHub into a command, where it would be run", () => {
    const commands = text.match(/^ +(- )?run: (\|\n( {10}.*\n)+|.*\n)/gm)!;
    expect(commands.length).toBeGreaterThan(10);
    for (const command of commands) expect(command).not.toContain("${{");
  });

  it("keep the key from the step in which Claude works", () => {
    const steps = jobs.propose!.split(/^ {6}- /m);
    const withKey = steps.filter((step) => step.includes("secrets."));
    expect(withKey.map((step) => step.split("\n")[0])).toEqual([
      "name: Start the proxy that has the key",
      "name: Look for the key in what leaves",
    ]);
    const at = (part: string): number => steps.findIndex((step) => step.includes(part));
    expect(at("stage.ts propose")).toBeLessThan(at("stage.ts scan"));
    expect(at("stage.ts scan")).toBeLessThan(at("upload-artifact"));
  });

  it("hand over named files, each job from a folder of its own", () => {
    expect(text).not.toContain("merge-multiple");
    expect(text).not.toContain("pattern:");
    const paths = [...text.matchAll(/^ +(?:path: )?(\$\{\{ env\.FOLDER \}\}.*)$/gm)];
    expect(paths.length).toBeGreaterThan(8);
    for (const [, path] of paths)
      expect(path).toMatch(
        /FOLDER \}\}\/(watch|proposal|assembled|results?|checked|costs)(\/.+\.(json|jsonl|patch|png))?$/,
      );
  });
});
