// @vitest-environment node
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { collectResults } from "../../scripts/nightwatch/results";

const PARTS = ["checks", "looks-1"];
interface Left {
  name: string;
  text: string;
  digest?: string;
  run?: number;
  expired?: boolean;
}
interface Made {
  name: string;
  /** What it says in its log that it left. */
  log: (hashOf: (text: string) => string) => string;
  conclusion?: string;
  upload?: string;
}

describe("the results of the parts", () => {
  let folder: string;
  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), "night-watch-"));
  });
  afterEach(() => rmSync(folder, { recursive: true, force: true }));

  const zips = new Map<string, Buffer>();
  const zipOf = (text: string): Buffer => {
    const known = zips.get(text);
    if (known) return known;
    writeFileSync(join(folder, "result.json"), text);
    rmSync(join(folder, "a.zip"), { force: true });
    execFileSync("zip", ["-q", "a.zip", "result.json"], { cwd: folder });
    const made = readFileSync(join(folder, "a.zip"));
    zips.set(text, made);
    return made;
  };
  const hashOf = (text: string): string => createHash("sha256").update(zipOf(text)).digest("hex");
  const resultOf = (part: string, more: object = {}): string =>
    JSON.stringify({ part, sha256: "c".repeat(64), objections: [], ...more });
  const line = (hash: string): string => `2027-02-05T03:00:00.123Z night-watch-result ${hash}\n`;
  const leftBy = (part: string): Left => ({ name: `result-${part}`, text: resultOf(part) });
  const madeBy = (part: string): Made => ({
    name: `test (${part})`,
    log: (hash) => line(hash(resultOf(part))),
  });

  const collect = (
    change: (all: { left: Left[]; made: Made[] }) => void = () => undefined,
    attempt = 1,
  ) => {
    const all = { left: PARTS.map(leftBy), made: PARTS.map(madeBy) };
    change(all);
    const json = (value: object): Buffer => Buffer.from(JSON.stringify(value));
    const api = (path: string): Buffer => {
      const [, log] = /jobs\/(\d+)\/logs$/.exec(path) ?? [];
      if (log) return Buffer.from(all.made[Number(log)]!.log(hashOf));
      const [, zip] = /artifacts\/(\d+)\/zip$/.exec(path) ?? [];
      if (zip) return zipOf(all.left[Number(zip)]!.text);
      if (path.includes("/jobs"))
        return json({
          jobs: all.made.map(({ name, conclusion = "success", upload = "success" }, id) => ({
            ...{ id, name, conclusion },
            steps: [{ name: "Hand over the result", conclusion: upload }],
          })),
        });
      return json({
        artifacts: all.left.map(({ name, text, digest, run = 9, expired = false }, id) => ({
          ...{ id, name, expired, digest: `sha256:${digest ?? hashOf(text)}` },
          workflow_run: { id: run },
        })),
      });
    };
    return collectResults({ repository: "a/b", runId: 9, attempt, parts: PARTS, api });
  };

  it("are taken from the jobs that made them", () => {
    const { results, problems } = collect();
    expect(problems).toEqual([]);
    expect(results.map(({ part }) => part)).toEqual(PARTS);
  });

  it.each<[string, Parameters<typeof collect>[0]]>([
    ["is missing", ({ left }) => left.pop()],
    ["has expired", ({ left }) => (left[1]!.expired = true)],
    ["is there twice", ({ left }) => left.push(leftBy("looks-1"))],
    ["is from another run", ({ left }) => (left[1]!.run = 8)],
    ["was replaced", ({ left }) => (left[1]!.text = resultOf("looks-1", { result: "fine" }))],
    ["has another digest", ({ left }) => (left[1]!.digest = "a".repeat(64))],
    ["was made by no job", ({ made }) => made.pop()],
    ["was made by two jobs", ({ made }) => made.push(madeBy("looks-1"))],
    [
      "was made by another job alone",
      ({ made }) => {
        made[0]!.log = (hash) => line(hash(resultOf("checks"))) + line(hash(resultOf("looks-1")));
        made[1]!.log = () => "";
      },
    ],
    ["is from a job that failed", ({ made }) => (made[1]!.conclusion = "failure")],
    ["was not handed over", ({ made }) => (made[1]!.upload = "failure")],
    ["was not named", ({ made }) => (made[1]!.log = () => "")],
    [
      "was named only within a line",
      ({ made }) =>
        (made[1]!.log = (hash) => `2027-02-05T03:00:00Z | a\r${line(hash(resultOf("looks-1")))}`),
    ],
    [
      "is about another part",
      ({ left, made }) => {
        left[1]!.text = resultOf("checks");
        made[1]!.log = (hash) => line(hash(resultOf("checks")));
      },
    ],
    [
      "is not understood",
      ({ left, made }) => {
        left[1]!.text = "{}";
        made[1]!.log = (hash) => line(hash("{}"));
      },
    ],
  ])("are not complete when one %s", (_, change) => {
    const { results, problems } = collect(change);
    expect(results.map(({ part }) => part)).not.toContain("looks-1");
    expect(problems.join()).toContain("looks-1");
  });

  it("are not complete with one that nobody asked for", () => {
    const { problems } = collect(({ left }) => left.push(leftBy("looks-9")));
    expect(problems.join()).toContain("looks-9");
  });

  it("are not believed in a run that is repeated", () => {
    expect(() => collect(undefined, 2)).toThrow("repeated");
  });
});
