// @vitest-environment node
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { costsSoFar, type CostOptions } from "../../scripts/nightwatch/costs";

const now = new Date("2027-02-10T04:00:00Z");
const LINE = `${JSON.stringify({ id: "a", at: "2027-02-03T04:00:00.000Z", dollars: 1.5, what: "x" })}\n`;

interface Night {
  id: number;
  at?: string;
  run?: object;
  /** What is in its record; none was left when it is missing. */
  record?: string;
  artifact?: object;
  propose?: string;
}

describe("what was spent until now", () => {
  let folder: string;
  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), "night-watch-"));
  });
  afterEach(() => rmSync(folder, { recursive: true, force: true }));

  const zip = (text: string, name = "runs.jsonl"): Buffer => {
    writeFileSync(join(folder, name), text);
    execFileSync("zip", ["-q", "costs.zip", name], { cwd: folder });
    return readFileSync(join(folder, "costs.zip"));
  };
  const costsAfter = (nights: Night[], options: Partial<CostOptions> = {}): string => {
    const json = (value: object): Buffer => Buffer.from(JSON.stringify(value));
    const api = vi.fn((path: string): Buffer => {
      const [, kind, id] = /actions\/(workflows|runs|artifacts)\/(\d+)?/.exec(path)!;
      if (kind === "workflows")
        return json({
          workflow_runs: nights.map((night) => ({
            id: night.id,
            path: ".github/workflows/night-watch.yaml",
            head_branch: "main",
            created_at: night.at ?? "2027-02-05T03:00:00Z",
            ...{ repository: { id: 7 }, head_repository: { id: 7 }, ...night.run },
          })),
        });
      const night = nights.find((one) => one.id === Number(id))!;
      if (kind === "artifacts") return zip(night.record!);
      if (path.includes("/jobs"))
        return json({ jobs: [{ name: "propose", conclusion: night.propose ?? "success" }] });
      const from = { id: night.id, repository_id: 7, head_repository_id: 7, head_branch: "main" };
      const artifact = { id: night.id, name: "night-watch-costs", expired: false };
      const isThere = night.record !== undefined;
      return json({
        artifacts: isThere ? [{ ...artifact, workflow_run: from, ...night.artifact }] : [],
      });
    });
    const asked = { repository: "a/b", runId: 99, attempt: 1, isFirst: false };
    return costsSoFar({ ...asked, now, api, ...options });
  };

  it("is what the last run left, past nights without a break", () => {
    const nights = [{ id: 99 }, { id: 5, propose: "skipped" }, { id: 4, record: LINE }, { id: 3 }];
    expect(costsAfter(nights)).toBe(LINE);
  });

  it("is nothing when nothing was repaired in this month", () => {
    expect(
      costsAfter([
        { id: 5, propose: "skipped" },
        { id: 4, at: "2027-01-20T03:00:00Z" },
      ]),
    ).toBe("");
  });

  it("is nothing for the first run only when a person says so", () => {
    expect(() => costsAfter([{ id: 99 }])).toThrow("nobody said");
    expect(costsAfter([{ id: 99 }], { isFirst: true })).toBe("");
    // Said by mistake, it does not make the record of an earlier run go away.
    expect(costsAfter([{ id: 4, record: LINE }], { isFirst: true })).toBe(LINE);
  });

  it.each<[string, Night[], Partial<CostOptions>?]>([
    ["a run left no record", [{ id: 5 }, { id: 4, record: LINE }]],
    ["a run was stopped", [{ id: 5, propose: "cancelled" }]],
    ["the record has expired", [{ id: 5, record: LINE, artifact: { expired: true } }]],
    ["the record is of another run", [{ id: 5, record: LINE, artifact: { workflow_run: null } }]],
    ["the run is of a copy", [{ id: 5, record: LINE, run: { head_repository: { id: 8 } } }]],
    ["the run is of another branch", [{ id: 5, record: LINE, run: { head_branch: "main2" } }]],
    ["the run is of another workflow", [{ id: 5, record: LINE, run: { path: "other.yaml" } }]],
    ["a line is not understood", [{ id: 5, record: `${LINE}{}\n` }]],
    ["a line is no JSON", [{ id: 5, record: "nothing\n" }]],
    ["it is less than nothing", [{ id: 5, record: LINE.replace("1.5", "-20") }]],
    ["it is of a month to come", [{ id: 5, record: LINE.replace("-02-03", "-03-03") }]],
    ["the run is repeated", [{ id: 5, record: LINE }], { attempt: 2 }],
  ])("is too much to go on when %s", (_, nights, options) => {
    expect(() => costsAfter(nights, options)).toThrow("nothing more is");
  });

  it("is too much to go on when GitHub does not answer", () => {
    const api = (): Buffer => {
      throw new Error("no answer");
    };
    expect(() => costsAfter([], { api, isFirst: true })).toThrow("no answer");
  });
});
