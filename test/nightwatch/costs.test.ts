// @vitest-environment node
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { costsSoFar, isBeforeProxy, type CostOptions } from "../../scripts/nightwatch/costs";

const now = new Date("2027-02-10T04:00:00Z");
const LINE = `${JSON.stringify({ id: "a", at: "2027-02-03T04:00:00.000Z", dollars: 1.5, what: "x", marks: ["0123456789abcdef"] })}\n`;

interface Night {
  id: number;
  at?: string;
  run?: object;
  /** What is in its record; none was left when it is missing. */
  record?: string;
  artifact?: object;
  propose?: string;
  /** Every job with its steps, instead of `propose` as it usually is. */
  jobs?: { name: string; conclusion: string | null; steps?: object[] }[];
  /** How many jobs GitHub says there are. */
  total?: number;
  /** Result of the step that starts the proxy; without it nothing can be spent. */
  proxy?: string;
  /** What GitHub knows of an attempt before, when the run was repeated. */
  earlier?: { proxy: string };
  /** Result of the step that uploads the record. */
  upload?: string;
  /** What the job wrote down about the archive; what it is when left out. */
  log?: (digest: string) => string;
  /** What GitHub says about the archive. */
  digest?: string;
}
const LATER = LINE.replace('"id":"a"', '"id":"b"');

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
  const archives = new Map<string, Buffer>();
  const archiveOf = (text: string): Buffer => {
    const known = archives.get(text) ?? zip(text);
    archives.set(text, known);
    return known;
  };
  const hash = (content: Buffer): string => createHash("sha256").update(content).digest("hex");
  const costsAfter = (nights: Night[], options: Partial<CostOptions> = {}): string => {
    const json = (value: object): Buffer => Buffer.from(JSON.stringify(value));
    const api = vi.fn((path: string): Buffer => {
      const [, kind, id] = /actions\/(workflows|runs|artifacts|jobs)\/(\d+)?/.exec(path)!;
      if (kind === "workflows")
        return json({
          workflow_runs: nights.map((night) => ({
            id: night.id,
            path: ".github/workflows/night-watch.yaml",
            head_branch: "main",
            run_number: night.id,
            status: "completed",
            created_at: night.at ?? "2027-02-05T03:00:00Z",
            ...{ repository: { id: 7 }, head_repository: { id: 7 }, ...night.run },
          })),
        });
      const job = /actions\/jobs\/(\d+)\/logs/.exec(path)?.[1];
      const night = nights.find((one) => one.id === Number(job ?? id) % 1000)!;
      const digest = night.record === undefined ? "" : hash(archiveOf(night.record));
      if (job)
        return Buffer.from(
          night.log?.(digest) ??
            `2027-02-05T03:00:00.1234567Z ##[group]Run echo\n2027-02-05T03:00:00.1234567Z night-watch-costs ${digest}\n`,
        );
      if (kind === "artifacts") return archiveOf(night.record!);
      if (path.includes("/jobs") && night.jobs)
        return json({ jobs: night.jobs, total_count: night.total ?? night.jobs.length });
      if (path.includes("/jobs")) {
        const upload = { name: "Hand over the costs", conclusion: night.upload ?? "success" };
        const start = (proxy = "success"): object => ({
          ...{ name: "Start the proxy that has the key", conclusion: proxy },
        });
        const conclusion = night.propose ?? "success";
        const steps = conclusion === "skipped" ? [] : [start(night.proxy), upload];
        const last = { id: 1000 + night.id, name: "propose", conclusion, steps };
        const before = { ...last, id: 2000 + night.id, steps: [start(night.earlier?.proxy)] };
        // Without `filter` GitHub names only the jobs of the last attempt.
        const isAll = path.includes("filter=all") && night.earlier;
        return json({ jobs: isAll ? [before, last] : [last], total_count: isAll ? 2 : 1 });
      }
      const from = { id: night.id, repository_id: 7, head_repository_id: 7, head_branch: "main" };
      const artifact = {
        ...{ id: night.id, name: "night-watch-costs", expired: false },
        digest: `sha256:${night.digest ?? digest}`,
      };
      const isThere = night.record !== undefined;
      return json({
        artifacts: isThere ? [{ ...artifact, workflow_run: from, ...night.artifact }] : [],
      });
    });
    const runNumber = 1 + Math.max(0, ...nights.map(({ id }) => id).filter((id) => id < 99));
    const asked = { repository: "a/b", runId: 99, runNumber, attempt: 1, isFirst: false };
    return costsSoFar({ ...asked, now, api, ...options });
  };

  it("is what the last run left, past nights without a break", () => {
    const nights = [{ id: 99 }, { id: 5, propose: "skipped" }, { id: 4, record: LINE }, { id: 3 }];
    expect(costsAfter(nights)).toBe(LINE);
  });

  it("goes on from the record before, and is not stopped by one that has expired", () => {
    const last = { id: 5, record: `${LINE}${LATER}` };
    expect(costsAfter([last, { id: 4, record: LINE }])).toBe(last.record);
    expect(costsAfter([last, { id: 4, record: LATER, artifact: { expired: true } }])).toBe(
      last.record,
    );
  });

  it("takes no word of Claude for that of the job", () => {
    const log = (digest: string): string =>
      `2027-02-05T03:00:00Z | night-watch-costs ${"a".repeat(64)}\n2027-02-05T03:00:00Z night-watch-costs ${digest}\n`;
    expect(costsAfter([{ id: 5, record: LINE, log }])).toBe(LINE);
  });

  const OWN = "2027-02-05T03:00:00.1234567Z";
  const FORGED = `night-watch-costs ${"a".repeat(64)}`;

  it.each(["\r", "\u2028", "\u2029", "\v", "\f", "\u0085"])(
    "takes no text within a line for a line of its own, after %j",
    (separator) => {
      const inside = `${OWN} | text${separator}${OWN} ${FORGED}${separator}\n`;
      const log = (digest: string): string => `${inside}${OWN} night-watch-costs ${digest}\n`;
      expect(costsAfter([{ id: 5, record: LINE, log }])).toBe(LINE);
      // Nor when the job itself said nothing.
      const only = (digest: string): string =>
        `${OWN} | text${separator}${OWN} night-watch-costs ${digest}${separator}\n`;
      expect(() => costsAfter([{ id: 5, record: LINE, log: only }])).toThrow("nothing more is");
    },
  );

  it.each(["Z", "|Z", "2027-02-05Z", "x2027-02-05T03:00:00Z", "2027-02-05T03:00:00.Z"])(
    "takes %s for no time of GitHub",
    (time) => {
      const log = (digest: string): string => `${time} night-watch-costs ${digest}\n`;
      expect(() => costsAfter([{ id: 5, record: LINE, log }])).toThrow("nothing more is");
    },
  );

  it("is found in an earlier month, past nights without a break, as a break has a limit of its own", () => {
    const old = { id: 3, at: "2027-01-02T03:00:00Z", record: LINE };
    const quiet = { id: 4, at: "2027-01-20T03:00:00Z", propose: "skipped" };
    expect(costsAfter([{ id: 5, propose: "skipped" }, quiet, old])).toBe(LINE);
  });

  it("is nothing only when nothing was left for as long as a break is remembered", () => {
    const quiet = { id: 5, propose: "skipped" };
    expect(() => costsAfter([quiet, { id: 4, at: "2026-12-20T03:00:00Z" }])).toThrow(
      "nothing more is",
    );
    expect(costsAfter([quiet, { id: 4, at: "2026-12-01T03:00:00Z" }])).toBe("");
    // One is gone that could have been of this time.
    expect(() => costsAfter([quiet, { id: 3, at: "2026-12-01T03:00:00Z" }])).toThrow("first-run");
  });

  it("is nothing when no run could spend anything, back to the first one", () => {
    expect(costsAfter([{ id: 99 }])).toBe("");
    const quiet = [3, 2, 1].map((id): Night => ({ id, propose: "skipped" }));
    expect(costsAfter(quiet)).toBe("");
    // Those of other branches cannot spend anything, but they have numbers as well.
    const [last, other, first] = quiet;
    expect(costsAfter([last!, { ...other!, run: { head_branch: "x" } }, first!])).toBe("");
    for (const gap of [
      [last!, first!],
      [last!, other!],
      [other!, first!],
    ])
      expect(() => costsAfter(gap, { runNumber: 4 })).toThrow("first-run");
  });

  it("asks nothing about a run that began after this one", () => {
    const later = { id: 100, run: { status: "in_progress" }, jobs: [] };
    expect(costsAfter([later, { id: 4, record: LINE }])).toBe(LINE);
  });

  it("is nothing after runs that could not spend anything, when a person says so", () => {
    const quiet: Night = { id: 6, propose: "skipped" };
    const withoutKey: Night[] = ["skipped", "failure", "cancelled"].map((proxy, index) => ({
      ...{ id: index + 1, propose: "failure", proxy },
    }));
    expect(costsAfter([quiet, ...withoutKey], { isFirst: true })).toBe("");
    expect(() => costsAfter([quiet, ...withoutKey])).toThrow("first-run");
    expect(costsAfter([quiet, ...withoutKey, { id: 0, record: LINE }])).toBe(LINE);
  });

  it("is not known after a run that was repeated, unless no attempt could spend anything", () => {
    const repeated: Night = { id: 5, propose: "failure", proxy: "skipped" };
    const before = { id: 4, record: LINE };
    expect(() => costsAfter([{ ...repeated, earlier: { proxy: "success" } }, before])).toThrow(
      "nothing more is",
    );
    expect(costsAfter([{ ...repeated, earlier: { proxy: "skipped" } }, before])).toBe(LINE);
    // What the first attempt has left is there, and the second one had to end.
    const left = { ...before, earlier: { proxy: "skipped" } };
    expect(costsAfter([left])).toBe(LINE);
  });

  const stepsUntil = (last: string, conclusion = "cancelled"): object[] => [
    { name: "Set up job", conclusion: "success" },
    { name: "Look whether there is a key", conclusion: "success" },
    { name: `Run actions/checkout@${"a".repeat(40)}`, conclusion: "success" },
    { name: last, conclusion },
    { name: `Post Run actions/checkout@${"a".repeat(40)}`, conclusion: "success" },
    { name: "Complete job", conclusion: "success" },
  ];
  const NO_RUNNER = { runner_id: null, runner_name: null };
  const stopped = (
    steps?: object[],
    conclusion: string | null = "cancelled",
    runner: object = NO_RUNNER,
  ): Night => ({
    ...{
      id: 5,
      jobs: [
        { name: "watch", conclusion: "success" },
        { name: "propose", conclusion, steps, ...runner },
      ],
    },
  });
  const KEPT = { id: 4, record: LINE };

  it.each<[string, Night]>([
    ["before the job had a computer", stopped([])],
    [
      "before the job had a computer, in the other words of GitHub",
      stopped([], "cancelled", { runner_id: 0, runner_name: "" }),
    ],
    ["before the job was made", { id: 5, jobs: [{ name: "watch", conclusion: "cancelled" }] }],
    ["before there was any job", { id: 5, jobs: [] }],
    ["in a step before the proxy", stopped(stepsUntil("Give Claude a user of its own"))],
  ])("goes on from the record before, past a run that was stopped %s", (_, night) => {
    expect(costsAfter([night, KEPT])).toBe(LINE);
  });

  it.each<[string, Night]>([
    ["has a job that still runs", stopped([], null)],
    ["has a job without its steps", stopped(undefined)],
    [
      "has a job without steps on a computer",
      stopped([], "cancelled", { runner_id: 7, runner_name: "GitHub Actions 7" }),
    ],
    [
      "has a job without steps on a computer that has only a name",
      stopped([], "cancelled", { runner_id: 0, runner_name: "GitHub Actions 7" }),
    ],
    ["has a job without steps, and no word about its computer", stopped([], "cancelled", {})],
    ["still runs", { id: 5, jobs: [], run: { status: "in_progress" } }],
    ["has more jobs than GitHub names", { id: 5, jobs: [], total: 1 }],
    ["has more jobs than GitHub names beside the stopped one", { ...stopped([]), total: 3 }],
    ["was stopped in a step that is not known", stopped(stepsUntil("Another step"))],
    ["was stopped after the proxy", stopped(stepsUntil("Let Claude repair it"))],
    [
      "has a list of steps without its end",
      stopped(stepsUntil("Give Claude a user of its own").slice(0, -1)),
    ],
  ])("is not known after a run that %s", (_, night) => {
    expect(() => costsAfter([night, KEPT])).toThrow("nothing more is");
  });

  it("knows every step of the workflow before the proxy, and none after it", () => {
    const file = join(import.meta.dirname, "../../.github/workflows/night-watch.yaml");
    const [, job = ""] = /\n {2}propose:\n([^]*?)\n {2}assemble:\n/.exec(
      readFileSync(file, "utf8"),
    )!;
    const names = job
      .split(/^ {6}- /m)
      .slice(1)
      .map((step) => {
        const [, kind, value = ""] = /^(name|run|uses): (.*?)(?: #.*)?\n/.exec(step)!;
        return kind === "name" ? value : `Run ${value}`;
      });
    const at = names.indexOf("Start the proxy that has the key");
    expect(at).toBeGreaterThan(5);
    expect(names.slice(0, at).filter((name) => !isBeforeProxy(name))).toEqual([]);
    expect(names.slice(at).filter(isBeforeProxy)).toEqual([]);
  });

  it("is not known when GitHub has more runs than it names at once", () => {
    const many = Array.from({ length: 100 }, (_, index) => ({
      id: index + 100,
      propose: "skipped",
    }));
    expect(() => costsAfter(many, { runId: 999, isFirst: true })).toThrow("nothing more is");
  });

  it("is nothing after runs that are gone only when a person says so", () => {
    expect(() => costsAfter([{ id: 99 }], { runNumber: 2 })).toThrow("first-run");
    expect(costsAfter([{ id: 99 }], { runNumber: 2, isFirst: true })).toBe("");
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
    ["another job left the record", [{ id: 5, record: LINE, propose: "skipped" }]],
    ["the record was not handed over", [{ id: 5, record: LINE, upload: "failure" }]],
    ["the job did not say what it left", [{ id: 5, record: LINE, log: () => "" }]],
    [
      "the record was replaced afterwards",
      [
        {
          id: 5,
          record: LINE,
          log: () => `2027-02-05T03:00:00Z night-watch-costs ${"a".repeat(64)}`,
        },
      ],
    ],
    [
      "the job says two things",
      [
        {
          ...{ id: 5, record: LINE },
          log: (digest) =>
            `2027-02-05T03:00:00Z night-watch-costs ${digest}\n2027-02-05T03:00:00Z night-watch-costs ${"a".repeat(64)}`,
        },
      ],
    ],
    ["GitHub names another archive", [{ id: 5, record: LINE, digest: "b".repeat(64) }]],
    [
      "it is shorter than the one before",
      [
        { id: 5, record: LINE },
        { id: 4, record: `${LINE}${LATER}` },
      ],
    ],
    [
      "it does not go on from the one before",
      [
        { id: 6, record: `${LATER}${LATER}` },
        { id: 5, propose: "skipped" },
        { id: 4, record: LINE },
      ],
    ],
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
