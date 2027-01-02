import { describe, expect, it } from "vitest";
import { confinedCompare } from "../../scripts/nightwatch/confined-compare";
import type { Finished, Job, RunJob } from "../../scripts/nightwatch/confined-run";
import { judge } from "../../scripts/nightwatch/judge";
import type { Verdict } from "../../scripts/nightwatch/types";
import { buildOf, MISSING_PICKER, SUBJECT } from "./builds";

const compared = async (found: unknown, more: Partial<Finished> = {}): Promise<Verdict> => {
  const runJob = (_: Job, use: (finished: Finished) => unknown): unknown =>
    use({
      ...{ code: 0, stdout: "", stderr: "", isTimedOut: false, take: () => false },
      place: { work: "/run/work", output: "/run/output" },
      read: () => (found === undefined ? undefined : JSON.stringify(found)),
      ...more,
    });
  const compare = confinedCompare("/module/watch.ts", runJob as RunJob);
  return judge(await compare(SUBJECT, buildOf("2026.12.2"), buildOf("2027.2.0"), "/to"));
};

describe("a comparison in the sandbox", () => {
  it("hands over what the judge needs", async () => {
    const cut = { kind: "look", where: "a", before: "", after: "", aspect: "cut" };
    const verdict = await compared({
      differences: [{ ...cut, measured: { before: 1, after: 0.9 } }, MISSING_PICKER],
      unseen: ["a camera"],
    });
    expect(verdict.result).toBe("broken");
    expect(verdict.reasons).toHaveLength(1);
    expect(verdict.comparison.differences[0]).toMatchObject({ measured: { after: 0.9 } });
    expect(verdict.explanation).toContain("a camera");
  });

  it("is never fine when the run failed", async () => {
    expect((await compared({ differences: [] })).result).toBe("fine");
    const failed = await compared({ differences: [], failures: ["Home Assistant did not start"] });
    expect(failed.result).toBe("unclear");
    for (const more of [{ code: 1 }, { isTimedOut: true }])
      expect((await compared({ differences: [] }, more)).result).toBe("unclear");
  });

  it.each([
    ["nothing", undefined],
    ["no list", { differences: {} }],
    ["an unknown kind", { differences: [{ kind: "x", where: "", before: "", after: "" }] }],
    ["failures that are no texts", { differences: [], failures: [1] }],
  ])("is unclear when it leaves %s", async (_, found) => {
    expect((await compared(found)).result).toBe("unclear");
  });
});
