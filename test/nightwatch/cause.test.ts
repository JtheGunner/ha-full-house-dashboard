import { describe, expect, it, vi } from "vitest";
import {
  findCause,
  halve,
  mixedId,
  nightsBetween,
  type CauseSteps,
} from "../../scripts/nightwatch/cause";
import type { Build, Comparison, Verdict } from "../../scripts/nightwatch/types";
import type { Commit } from "../../scripts/nightwatch/upstream";
import { buildOf, MISSING_PICKER, SUBJECT } from "./builds";

const COMMIT: Commit = {
  repository: "home-assistant/frontend",
  sha: "abcdef1234567890",
  title: "Rename the card picker",
  files: ["src/panels/lovelace/editor/card-editor/hui-card-picker.ts"],
};

const comparisonOf = (before: Build, after: Build): Comparison => ({
  subject: SUBJECT.name,
  before,
  after,
  differences: [MISSING_PICKER],
});

const verdictOf = (comparison: Comparison, result: Verdict["result"]): Verdict => ({
  comparison,
  result,
  reasons: result === "broken" ? comparison.differences : [],
  explanation: "",
});

const broken = (good: string, bad: string): Verdict =>
  verdictOf(comparisonOf(buildOf(good), buildOf(bad)), "broken");

function stepsWith(
  resultOf: (build: Build) => Verdict["result"],
  more: Partial<CauseSteps> = {},
): CauseSteps & { tested: string[] } {
  const tested: string[] = [];
  return {
    tested,
    subject: SUBJECT,
    folder: "/results",
    install: async (id) => buildOf(id),
    compare: async (_, before, after) => {
      tested.push(after.id);
      return comparisonOf(before, after);
    },
    judge: (comparison) => verdictOf(comparison, resultOf(comparison.after)),
    upstream: { commits: vi.fn(async () => [COMMIT]), patch: async () => "-hui-card-picker" },
    ...more,
  };
}

const frontendDay = (build: Build): number => Number(build.frontend.version.slice(0, 8));
const coreDay = (build: Build): number => Number(build.id.slice("nightly-".length).slice(0, 8));

describe("the cause of a break", () => {
  it("is the frontend when it alone breaks it, and the core stays the one that works", async () => {
    const steps = stepsWith((build) => (frontendDay(build) >= 20261228 ? "broken" : "fine"));
    const cause = await findCause(broken("nightly-20261220", "nightly-20270101"), steps);
    expect(cause.lastGood.id).toBe("nightly-20261220+frontend-20261227");
    expect(cause.firstBad.id).toBe("nightly-20261220+frontend-20261228");
    expect(cause.commits).toMatchObject([{ ...COMMIT, isLikely: true }]);
    expect(cause.explanation).toContain("The frontend changed it");
    expect(steps.upstream.commits).toHaveBeenCalledExactlyOnceWith(
      "frontend",
      cause.lastGood,
      cause.firstBad,
    );
    // Twelve nights take one look at the half and four at the nights.
    expect(steps.tested.length).toBeLessThanOrEqual(5);
  });

  it("is the core when it breaks it with the frontend that works", async () => {
    const steps = stepsWith((build) => (coreDay(build) >= 20261223 ? "broken" : "fine"));
    const cause = await findCause(broken("nightly-20261220", "nightly-20270101"), steps);
    expect(cause.lastGood.id).toBe("nightly-20261222+frontend-20261220");
    expect(cause.firstBad.id).toBe("nightly-20261223+frontend-20261220");
    expect(steps.upstream.commits).toHaveBeenCalledExactlyOnceWith(
      "core",
      expect.anything(),
      expect.anything(),
    );
  });

  it("is both when neither half is enough", async () => {
    const steps = stepsWith((build) =>
      Math.min(coreDay(build), frontendDay(build)) >= 20261225 ? "broken" : "fine",
    );
    const cause = await findCause(broken("nightly-20261220", "nightly-20270101"), steps);
    expect([cause.lastGood.id, cause.firstBad.id]).toEqual([
      "nightly-20261224",
      "nightly-20261225",
    ]);
    expect(cause.explanation).toContain("together");
  });

  it("is found around nights that are gone or unclear", async () => {
    const steps = stepsWith(
      (build) => {
        if (frontendDay(build) === 20261226) return "unclear";
        return frontendDay(build) >= 20261228 ? "broken" : "fine";
      },
      {
        install: async (id) => {
          if (id.endsWith("20261227")) throw new Error("404");
          return buildOf(id);
        },
      },
    );
    const cause = await findCause(broken("nightly-20261220", "nightly-20270101"), steps);
    expect(cause.lastGood.id).toContain("frontend-20261225");
    expect(cause.firstBad.id).toContain("frontend-20261228");
    expect(cause.explanation).toContain("2 builds between them not judged");
    expect(cause.explanation).toContain("404");
  });

  it("is not a build in which something else is broken", async () => {
    const other = { ...MISSING_PICKER, where: "ha-form in the settings" };
    const steps = stepsWith(() => "fine", {
      judge: (comparison) => {
        const day = frontendDay(comparison.after);
        const verdict = verdictOf(comparison, day >= 20261223 ? "broken" : "fine");
        return day < 20261228 && day >= 20261223 ? { ...verdict, reasons: [other] } : verdict;
      },
    });
    const cause = await findCause(broken("nightly-20261220", "nightly-20270101"), steps);
    expect(cause.firstBad.id).toContain("frontend-20261228");
  });

  it("accuses no commit that has nothing to do with it, and shows what is installed", async () => {
    const other = { ...COMMIT, title: "Update types", files: ["requirements_test.txt"] };
    const steps = stepsWith(() => "broken", {
      upstream: { commits: async () => [other], patch: async () => "+types" },
      difference: async () => "- what really changed",
    });
    const cause = await findCause(broken("nightly-20261231", "nightly-20270101"), steps);
    expect(cause.explanation).toContain("None of the");
    expect(cause.explanation).not.toContain("Update types");
    expect(cause.diff).toBe("- what really changed");
  });

  it("is looked for among the releases that are handed in", async () => {
    const between = async (): Promise<string[]> => ["2026.12.0b0", "2026.12.0", "2026.12.1"];
    const isBroken = (build: Build): boolean => !["2026.11.0", "2026.12.0b0"].includes(build.id);
    const steps = stepsWith((build) => (isBroken(build) ? "broken" : "fine"), {
      between,
      upstream: {
        commits: async () => Promise.reject(new Error("no network")),
        patch: async () => "",
      },
      difference: async () => "- yaml_conf = config.get(DOMAIN)",
    });
    const good = { ...buildOf("2026.11.0"), frontend: { version: "20261125.1" } };
    const bad = { ...buildOf("2026.12.2"), frontend: { version: "20261125.1" } };
    const cause = await findCause(verdictOf(comparisonOf(good, bad), "broken"), steps);
    expect([cause.lastGood.id, cause.firstBad.id]).toEqual(["2026.12.0b0", "2026.12.0"]);
    expect(cause.commits).toEqual([]);
    expect(cause.diff).toContain("yaml_conf");
    expect(cause.explanation).toContain("no network");
  });
});

describe("halving", () => {
  it("ends when nothing in between can be judged", async () => {
    expect(await halve(5, async () => "unclear")).toEqual({ good: 0, bad: 4 });
    expect(await halve(2, async () => "good")).toEqual({ good: 0, bad: 1 });
  });

  it("takes few steps", async () => {
    const test = vi.fn(async (index: number) =>
      index >= 77 ? ("bad" as const) : ("good" as const),
    );
    expect(await halve(128, test)).toEqual({ good: 76, bad: 77 });
    expect(test.mock.calls.length).toBeLessThanOrEqual(7);
  });
});

describe("ids of builds", () => {
  it("name every night in between, over the end of a year", () => {
    expect(nightsBetween(buildOf("nightly-20261230"), buildOf("nightly-20270102"))).toEqual([
      "nightly-20261231",
      "nightly-20270101",
    ]);
  });

  it("name the core of one build and the frontend of the other", () => {
    const release = { ...buildOf("2026.12.2"), frontend: { version: "20261125.5" } };
    expect(mixedId(buildOf("nightly-20270101+frontend-20261230"), release)).toBe(
      "nightly-20270101+frontend-20261125.5",
    );
  });
});
