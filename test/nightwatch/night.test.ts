// @vitest-environment node
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { beforeEach, describe, expect, it } from "vitest";
import { endsWithin, timeLeft } from "../../scripts/nightwatch/deadline";
import { readFinding } from "../../scripts/nightwatch/finding";
import { judge } from "../../scripts/nightwatch/judge";
import { exitCodeOf, runNight, type NightTools } from "../../scripts/nightwatch/night";
import { readRecords, summaryOf } from "../../scripts/nightwatch/report";
import type { Build, Comparison, Difference, NightRecord } from "../../scripts/nightwatch/types";
import { build as named } from "./recordings";

const build = (id: string): Build => ({ ...named(id), core: { version: "2027.2.0" } });
const TESTS = { passed: 379, repeated: [] };
const GONE: Difference = {
  ...{ kind: "look", aspect: "gone", where: "a-card", before: "a-card", after: "nothing to see" },
};
const DEAD: Difference = {
  ...{ kind: "reaction", aspect: "field", where: "desktop: editor: form field entity" },
  ...{ before: "changes the configuration", after: "does nothing" },
  measured: { before: 1, after: 0 },
};

let root: string;
let day: number;
beforeEach(() => {
  root = join(mkdtempSync(join(tmpdir(), "nights-")), "nights");
  day = 1;
});

/** Each step takes a minute. */
function tools(found: Partial<Comparison> = {}, changes: Partial<NightTools> = {}): NightTools {
  let minute = 0;
  return {
    subject: {
      ...{ name: "a-card", bundle: "/a-card.js", dashboard: { views: [] }, hasBrowserTests: true },
    },
    newest: () => Promise.resolve(`nightly-2027010${day}`),
    versions: () => Promise.resolve({ pinned: "2026.12.2", lowest: "2026.11.0" }),
    install: (id) => Promise.resolve(build(id)),
    compare: (subject, before, after, folder) => {
      mkdirSync(join(folder, "first"), { recursive: true });
      writeFileSync(join(folder, "first/1-desktop.png"), "");
      return Promise.resolve({
        ...{ subject: subject.name, before, after, differences: [], failures: [], tests: TESTS },
        ...found,
      });
    },
    judge,
    findCause: ({ comparison: { before, after } }) =>
      Promise.resolve({ lastGood: before, firstBad: after, commits: [], explanation: "No idea" }),
    now: () => new Date(Date.UTC(2027, 0, day, 3, minute++)),
    ...changes,
  };
}

const night = async (...given: Parameters<typeof tools>): Promise<NightRecord> =>
  (await runNight(root, tools(...given))).record;

describe("a night", () => {
  it("writes down what was compared, how it went and how long it took", async () => {
    const { record, folder } = await runNight(root, tools());
    expect(record).toMatchObject({
      ...{ date: "2027-01-01", counts: true, result: "fine", isAlarm: false, dollars: 0 },
      builds: { before: "2026.12.2", after: "nightly-20270101" },
      ...{ reasons: [], doubts: [], tests: TESTS },
      pictures: ["watch/pictures/first/1-desktop.png"],
    });
    expect(record.steps.map(({ name, state }) => `${name} ${state}`)).toEqual([
      ...["builds done", "compare done", "judge done", "browser tests done"],
    ]);
    expect(record.seconds).toBeGreaterThan(0);
    expect(JSON.parse(readFileSync(join(folder, "night.json"), "utf8"))).toEqual(record);
    expect(existsSync(join(folder, "watch/finding.json"))).toBe(false);
    expect(exitCodeOf(record)).toBe(0);
  });

  it("compares with the last build that was fine", async () => {
    await night();
    day = 2;
    expect((await night({ differences: [GONE] })).builds.before).toBe("nightly-20270101");
    // Not on a Sunday, which has the pinned version.
    day = 4;
    expect((await night()).builds).toEqual({
      ...{ before: "nightly-20270101", after: "nightly-20270104" },
    });
  });

  it("keeps the good build while a break is open, and until one is fine with it", async () => {
    await night();
    for (day = 4; day <= 5; day += 1)
      expect((await night({ differences: [GONE] })).builds.before).toBe("nightly-20270101");
    expect((await night()).builds.before).toBe("nightly-20270101");
    day = 7;
    expect((await night()).builds.before).toBe("nightly-20270106");
  });

  it("is told of the nights before when they are not in its folder", async () => {
    const earlier = [
      {
        ...{ started: "2026-12-31T04:00:00.000Z", counts: true, isAlarm: false },
        ...{ result: "fine" as const, builds: { before: "2026.12.2", after: "nightly-20261231" } },
      },
    ];
    const notes = ["The night of run 5 is not known"];
    const { record, folder } = await runNight(root, tools(), { earlier, notes });
    expect(folder).toBe(root);
    expect(record).toMatchObject({ builds: { before: "nightly-20261231" }, notes });
    expect(existsSync(join(root, "night.json"))).toBe(true);
    expect(existsSync(join(root, "watch/verdict.json"))).toBe(true);
  });

  it("writes a break down before its cause is looked for, and keeps it when that fails", async () => {
    let isWritten = false;
    const { record, folder } = await runNight(
      root,
      tools(
        { differences: [GONE] },
        {
          findCause: (_, to) => {
            isWritten = existsSync(join(to, "../../watch/finding.json"));
            return Promise.reject(new Error("GitHub is silent"));
          },
        },
      ),
    );
    expect(isWritten).toBe(true);
    const text = readFileSync(join(folder, "watch/finding.json"), "utf8");
    expect(readFinding(text, join(folder, "watch/pictures")).cause.explanation).toContain(
      "GitHub is silent",
    );
    expect(record).toMatchObject({ isAlarm: true, counts: false });
  });

  it("takes an older one when GitHub no longer has it, and says so", async () => {
    await night();
    day = 2;
    const install: NightTools["install"] = (id) =>
      id === "nightly-20270101" ? Promise.reject(new Error("is gone")) : Promise.resolve(build(id));
    const record = await night({}, { install });
    expect(record).toMatchObject({ counts: true, builds: { before: "2026.12.2" } });
    expect(record.notes).toEqual(["nightly-20270101 was fine, but cannot be had: is gone"]);
  });

  it("does not end a break with a release that has it, too", async () => {
    // The days from Monday on: the break is open against the nightly of the 4th.
    day = 4;
    await night();
    day = 5;
    expect(await night({ differences: [GONE] })).toMatchObject({ isAlarm: true });
    day = 6;
    const versions = () => Promise.resolve({ pinned: "2027.1.0", lowest: "2026.11.0" });
    const fails = (times: number): NightTools["install"] => {
      let left = times;
      return (id) =>
        id !== "2027.1.0" && id !== "nightly-2027010" + day && left-- > 0
          ? Promise.reject(new Error("is silent"))
          : Promise.resolve(build(id));
    };
    // Nothing is different from the release with the break.
    const compare: NightTools["compare"] = (subject, before, after, folder) =>
      tools({ differences: before.id === "2027.1.0" ? [] : [GONE] }).compare(
        ...([subject, before, after, folder] as const),
      );
    const lost = await night({}, { versions, compare, install: fails(Infinity) });
    expect(lost).toMatchObject({ counts: false, isAlarm: false });
    expect(lost.steps[0]).toMatchObject({ name: "builds", state: "failed" });
    expect(lost.notes?.join()).toContain("nightly-20270104 was fine, but cannot be had: is silent");
    day = 7;
    const again = await night({}, { versions, compare, install: fails(1) });
    expect(again).toMatchObject({ isAlarm: true, builds: { before: "nightly-20270104" } });
  });

  it("has one limit for both builds, however many of them are tried", async () => {
    await night();
    day = 2;
    const tried: string[] = [];
    const install: NightTools["install"] = async (id) => {
      tried.push(id);
      if (id === "nightly-20270102") return build(id);
      // As a download does, which its own limit would let go on.
      await endsWithin(60_000, () => sleep(timeLeft(60_000)));
      throw new Error("is silent");
    };
    const { record } = await runNight(root, tools({}, { install }), { buildsWithin: 50 });
    expect(tried).toEqual(["nightly-20270102", "nightly-20270101"]);
    expect(record).toMatchObject({
      counts: false,
      steps: [{ name: "builds", state: "failed" }, {}, {}, {}, {}],
    });
    expect(record.steps[0]!.problem).toContain("time");
  });

  it("leaves a finding of a break that the repair can read, and repairs nothing", async () => {
    const pictures = (folder: string) => ({
      before: join(folder, "first/1-desktop.png"),
      after: join(folder, "first/1-desktop.png"),
    });
    const { compare } = tools();
    const { record, folder } = await runNight(
      root,
      tools(undefined, {
        compare: async (subject, before, after, to) => ({
          ...(await compare(subject, before, after, to)),
          differences: [{ ...GONE, pictures: pictures(to) }, DEAD],
        }),
      }),
    );
    expect(record).toMatchObject({ counts: true, isAlarm: true, result: "broken", doubts: [DEAD] });
    expect(record.reasons[0]!.pictures!.after).toBe("watch/pictures/first/1-desktop.png");
    expect(record.steps.at(-1)).toMatchObject({ name: "cause", state: "done" });
    const text = readFileSync(join(folder, "watch/finding.json"), "utf8");
    const finding = readFinding(text, join(folder, "watch/pictures"));
    expect(finding.verdict.reasons).toHaveLength(1);
    expect(exitCodeOf(record)).toBe(1);
  });

  it("lists a doubt apart: it counts, is no alarm and no good build", async () => {
    const record = await night({ differences: [DEAD] });
    expect(record).toMatchObject({
      ...{ counts: true, isAlarm: false, result: "unclear", reasons: [], doubts: [DEAD] },
    });
    expect(exitCodeOf(record)).toBe(3);
    day = 2;
    expect((await night()).builds.before).toBe("2026.12.2");
    expect(summaryOf(readRecords(root))).toEqual({
      ...{ counted: ["2027-01-01", "2027-01-02"], lost: [], alarms: [], doubtful: ["2027-01-01"] },
    });
  });
});

describe("a night that does not count", () => {
  it.each<[string, Partial<Comparison>, Partial<NightTools>, string]>([
    [
      "without a build",
      {},
      { newest: () => Promise.reject(new Error("There is no build of last night")) },
      "builds: There is no build of last night",
    ],
    [
      "when the comparison ends early",
      {},
      { compare: () => Promise.reject(new Error("No space left")) },
      "compare: No space left",
    ],
    ["when a run failed", { failures: ["No connection"] }, {}, "No connection"],
    [
      "without the browser tests",
      { tests: undefined },
      {},
      "browser tests: They did not run to their end",
    ],
    [
      "when the cause could not be looked for",
      { differences: [GONE] },
      { findCause: () => Promise.reject(new Error("GitHub is silent")) },
      "cause: GitHub is silent",
    ],
    [
      "when the repair could not read the finding",
      { differences: [{ ...GONE, pictures: { before: "/other.png", after: "/other.png" } }] },
      {},
      "cause: The finding is not as it should be: it.verdict.comparison.differences.0.pictures.before is not among the pictures",
    ],
  ])("%s", async (_, found, changes, gap) => {
    const record = await night(found, changes);
    expect(record.counts).toBe(false);
    expect(record.gaps).toContain(gap);
    expect(exitCodeOf(record)).not.toBe(0);
    expect(summaryOf(readRecords(root))).toMatchObject({ counted: [], lost: ["2027-01-01"] });
  });

  it("says how far it got, even when nothing could be written at the end", async () => {
    let isReached = (): void => {};
    const reached = new Promise<void>((resolve) => (isReached = resolve));
    // As if the computer was switched off in the middle of it.
    void runNight(
      root,
      tools(undefined, {
        compare: () => {
          isReached();
          return new Promise(() => {});
        },
      }),
    );
    await reached;
    const [record] = readRecords(root);
    expect(record).toMatchObject({
      counts: false,
      isAlarm: false,
      builds: { before: "2026.12.2" },
    });
    expect(record!.gaps).toEqual([
      ...["compare: running", "judge: not reached", "browser tests: not reached"],
      "cause: not reached",
    ]);
  });

  it("keeps its record when the night is run again, and is one night with it", async () => {
    await night(undefined, { compare: () => Promise.reject(new Error("No space left")) });
    await night();
    expect(readRecords(root).map(({ counts }) => counts)).toEqual([false, true]);
    expect(summaryOf(readRecords(root))).toMatchObject({ counted: ["2027-01-01"], lost: [] });
  });

  it("keeps an alarm, even if it ended after it", async () => {
    const findCause = () => Promise.reject(new Error("GitHub is silent"));
    await night({ differences: [GONE] }, { findCause });
    await night();
    expect(summaryOf(readRecords(root)).alarms).toEqual(["2027-01-01"]);
  });

  it("is missed when its record is gone", () => {
    mkdirSync(join(root, "2027-01-01"), { recursive: true });
    expect(() => readRecords(root)).toThrow("2027-01-01");
  });
});
