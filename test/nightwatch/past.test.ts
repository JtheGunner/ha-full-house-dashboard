// @vitest-environment node
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { earlierNights } from "../../scripts/nightwatch/past";
import { basesFor } from "../../scripts/nightwatch/report";

const NOW = new Date("2027-02-10T05:00:00Z");
const nightly = (day: number): string => `nightly-202702${String(day).padStart(2, "0")}`;
const recordOf = (day: number, changes: object = {}): object => ({
  ...{ date: `2027-02-${String(day).padStart(2, "0")}`, counts: true, isAlarm: false },
  ...{ started: `2027-02-${String(day).padStart(2, "0")}T05:00:00.000Z`, result: "fine" },
  builds: { before: nightly(day - 1), after: nightly(day) },
  ...{ steps: [], reasons: [], doubts: [], pictures: [], seconds: 1, dollars: 0 },
  ...changes,
});

interface Night {
  day: number;
  record?: object | string;
  run?: object;
  artifact?: object;
  /** What the job wrote into its log about its file. */
  log?: (hash: string) => string;
  job?: string;
}

interface Limits {
  clock?: () => number;
  onAsk?: (milliseconds?: number) => void;
}

describe("the nights before, as GitHub has them", () => {
  let folder: string;
  let asked: string[];
  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), "night-watch-"));
    asked = [];
  });
  afterEach(() => rmSync(folder, { recursive: true, force: true }));

  const archiveOf = (record: object | string): Buffer => {
    writeFileSync(
      join(folder, "night.json"),
      typeof record === "string" ? record : JSON.stringify(record),
    );
    rmSync(join(folder, "night.zip"), { force: true });
    execFileSync("zip", ["-q", "-X", "night.zip", "night.json"], { cwd: folder });
    return readFileSync(join(folder, "night.zip"));
  };
  const read = (nights: Night[], now = NOW, limits: Limits = {}) => {
    const archives = new Map(
      nights.flatMap(({ day, record }) => (record ? [[day, archiveOf(record)] as const] : [])),
    );
    const json = (value: object): Buffer => Buffer.from(JSON.stringify(value));
    const api = (path: string, milliseconds?: number): Buffer => {
      asked.push(path);
      limits.onAsk?.(milliseconds);
      if (path.includes("/workflows/"))
        return json({
          workflow_runs: nights.map(({ day, run }) => ({
            ...{ id: day, path: ".github/workflows/night-watch.yaml", head_branch: "main" },
            ...{ status: "completed", repository: { id: 7 }, head_repository: { id: 7 } },
            created_at: `2027-02-${String(day).padStart(2, "0")}T04:20:00Z`,
            ...run,
          })),
        });
      const id = Number(/(?:runs|artifacts|jobs)\/(\d+)/.exec(path)![1]);
      const night = nights.find(({ day }) => day === id)!;
      const archive = archives.get(id);
      const hash = archive ? createHash("sha256").update(archive).digest("hex") : "";
      if (path.endsWith("/zip")) return archive!;
      if (path.endsWith("/logs"))
        return Buffer.from(
          night.log?.(hash) ?? `2027-02-05T03:00:00.1Z night-watch-record ${hash}\n`,
        );
      if (path.includes("/jobs"))
        return json({
          jobs: [
            {
              ...{ id, name: night.job ?? "watch", conclusion: "success" },
              steps: [{ name: "Hand over the record", conclusion: "success" }],
            },
          ],
        });
      const from = { id, repository_id: 7, head_repository_id: 7, head_branch: "main" };
      const artifact = { id, name: "night", expired: false, digest: `sha256:${hash}` };
      return json({
        artifacts: archive ? [{ ...artifact, workflow_run: from, ...night.artifact }] : [],
      });
    };
    return earlierNights({ repository: "a/b", runId: 99, now, api, clock: limits.clock });
  };

  it("are those of this workflow on main, the oldest first, with what the next one needs", () => {
    const { nights, notes } = read([
      { day: 10, record: recordOf(10), run: { id: 99 } },
      // One that was started later, such as by hand.
      { day: 10, record: recordOf(10), run: { id: 100 } },
      { day: 9, record: recordOf(9) },
      { day: 8, record: recordOf(8), run: { head_branch: "feature" } },
      { day: 7, record: recordOf(7), run: { head_repository: { id: 8 } } },
      { day: 6, record: recordOf(6), run: { path: ".github/workflows/other.yaml" } },
      { day: 5, record: recordOf(5, { isAlarm: true, result: "broken" }) },
    ]);
    expect(nights).toEqual([
      {
        ...{ started: "2027-02-05T05:00:00.000Z", counts: true, isAlarm: true, result: "broken" },
        builds: { before: nightly(4), after: nightly(5) },
      },
      {
        ...{ started: "2027-02-09T05:00:00.000Z", counts: true, isAlarm: false, result: "fine" },
        builds: { before: nightly(8), after: nightly(9) },
      },
    ]);
    expect(notes).toEqual([]);
  });

  it.each<[string, Omit<Night, "day">]>([
    ["that left none", {}],
    ["whose record another job left", { record: recordOf(9), job: "test (looks-1)" }],
    [
      "whose job named another file",
      {
        record: recordOf(9),
        log: () => `2027-02-05T03:00:00Z night-watch-record ${"a".repeat(64)}`,
      },
    ],
    ["with an artifact of another run", { record: recordOf(9), artifact: { workflow_run: null } }],
    ["whose record is no JSON", { record: "{" }],
    ["whose record names no build", { record: recordOf(9, { builds: { after: "../x" } }) }],
    ["whose record is of no time", { record: recordOf(9, { started: "yesterday" }) }],
    ["whose record is of a time to come", { record: recordOf(20) }],
    ["whose record is half a one", { record: recordOf(9, { counts: undefined }) }],
  ])("do not hold one %s, and that is said", (_, night) => {
    const { nights, notes } = read([
      { day: 9, ...night },
      { day: 8, record: recordOf(8) },
    ]);
    expect(nights.map(({ builds }) => builds.after)).toEqual([nightly(8)]);
    expect(notes).toEqual([expect.stringMatching(/^The night of run 9 is not known: /)]);
  });

  it("go back a week, and further only until one of them says which build is good", () => {
    const unclear = { counts: false, result: undefined };
    const late = (day: number) => ({
      ...{ run: { created_at: `2027-01-${String(day).padStart(2, "0")}T04:20:00Z` } },
      record: recordOf(1, { started: `2027-01-${String(day).padStart(2, "0")}T05:00:00.000Z` }),
    });
    const old = { day: 3, ...late(31) };
    const older = { day: 2, ...late(30) };
    expect(read([{ day: 9, record: recordOf(9) }, old, older]).nights).toHaveLength(1);
    const lost = { day: 9, record: recordOf(9, unclear) };
    expect(read([lost, old, older]).nights).toHaveLength(2);
  });

  describe("with a break open since the 6th, and a release that has it pinned since", () => {
    // A Monday. The 7th and the 14th are Sundays.
    const MONDAY = new Date("2027-02-15T05:00:00Z");
    const PINNED = "2027.2.0";
    const against = (day: number, before: string, changes: object = {}): Night => ({
      day,
      record: recordOf(day, { builds: { before, after: nightly(day) }, ...changes }),
    });
    const ALARM = { isAlarm: true, result: "broken" };
    const LOST = { counts: false, result: undefined };
    const WEEK = [13, 12, 11, 10, 9, 8];
    const BEGIN = [against(6, nightly(5), ALARM), against(5, nightly(4)), against(4, nightly(3))];
    const baseAfter = (nights: Night[]): string =>
      basesFor(read(nights, MONDAY).nights, { pinned: PINNED, lowest: "2026.11.0" }, MONDAY)[0]!;

    it("do not end at a fine Sunday, which says nothing about the break", () => {
      const lost = WEEK.map((day) => against(day, nightly(5), LOST));
      const sundays = [against(14, PINNED), ...lost, against(7, PINNED)];
      expect(baseAfter([...sundays, ...BEGIN])).toBe(nightly(5));
      // No further than to the night that tells it.
      expect(asked.filter((path) => path.includes("runs/5/"))).toEqual([]);
    });

    it("do not begin with one either, for the next one would seem to end the break", () => {
      const open = WEEK.map((day) => against(day, nightly(5), ALARM));
      const first = { ...against(7, PINNED), run: { created_at: "2027-02-07T05:10:00Z" } };
      expect(baseAfter([against(14, PINNED), ...open, first, ...BEGIN])).toBe(nightly(5));
    });
  });

  it("are read for five minutes at most, and the rest is said to be unknown", () => {
    let time = 0;
    const given: number[] = [];
    // Nights that do not say whether a break was open before them.
    const nights = [9, 8, 7, 6, 5, 4, 3].map((day) => ({
      ...{ day, record: recordOf(day, { builds: { before: "2027.1.0", after: nightly(day) } }) },
    }));
    const found = read(nights, NOW, {
      clock: () => time,
      onAsk: (milliseconds) => {
        given.push(milliseconds!);
        time += 30_000;
      },
    });
    // The list, then four answers for each.
    expect(asked).toHaveLength(10);
    expect(given).toEqual(asked.map((_, index) => (10 - index) * 30_000));
    expect(found.nights.map(({ builds }) => builds.after)).toEqual([nightly(8), nightly(9)]);
    expect(found.notes).toEqual([expect.stringMatching(/^The time .* was up after 2 of 7 /)]);
    expect(found.notes[0]).toContain("whether a break was open before them is not known");
  });

  it("do not blame a night for the end of that time", () => {
    let time = 0;
    const nights = [9, 8].map((day) => ({ day, record: recordOf(day) }));
    const { notes } = read(nights, NOW, {
      clock: () => time,
      onAsk: () => {
        if (asked.length < 7) return;
        time = 300_000;
        throw new Error("GitHub does not answer: ETIMEDOUT");
      },
    });
    expect(notes).toEqual([expect.stringMatching(/^The time .* was up after 1 of 2 /)]);
    // A nightly was fine against a nightly, so none was open.
    expect(notes[0]).not.toContain("whether a break was open");
  });

  it("are none when GitHub does not answer, which stops nothing", () => {
    const api = (): Buffer => {
      throw new Error("GitHub is silent");
    };
    const { nights, notes } = earlierNights({ repository: "a/b", runId: 99, now: NOW, api });
    expect(nights).toEqual([]);
    expect(notes).toEqual(["The nights before are not known: GitHub is silent"]);
  });
});
