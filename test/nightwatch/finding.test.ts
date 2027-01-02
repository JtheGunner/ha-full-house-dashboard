// @vitest-environment node
import { describe, expect, it } from "vitest";
import { cleanTexts, readFinding } from "../../scripts/nightwatch/finding";
import type { Finding } from "../../scripts/nightwatch/stages";
import { buildOf, MISSING_PICKER, SUBJECT } from "./builds";

const before = buildOf("2026.12.2");
const night = buildOf("nightly-20270101+frontend-20261230");
const after = { ...night, core: { ...night.core, commit: "0123456789".repeat(4) } };
const PICTURES = "/run/watch/pictures";
const reason = {
  ...MISSING_PICKER,
  pictures: { before: `${PICTURES}/1/a.png`, after: `${PICTURES}/2/a.png` },
  measured: { before: 4.5, after: 1 },
};
const FINDING: Finding = {
  verdict: {
    comparison: { subject: SUBJECT.name, before, after, differences: [reason], unseen: ["a"] },
    ...{ result: "broken", reasons: [reason], explanation: "The picker\nis gone" },
  },
  cause: {
    ...{ lastGood: before, firstBad: after, explanation: "It was renamed", diff: "-a\n+b" },
    commits: [
      {
        ...{ repository: "home-assistant/frontend", sha: "abcdef1234", title: "Rename `x` for @a" },
        ...{ files: ["src/a.ts"], isLikely: true },
      },
    ],
  },
};
const read = (finding: unknown): Finding => readFinding(JSON.stringify(finding), PICTURES);
/** The finding with another value at a place such as `cause.commits.0.sha`. */
function withValue(place: string, value: unknown): unknown {
  const finding = structuredClone(FINDING) as unknown as Record<string, unknown>;
  const names = place.split(".");
  const last = names.pop()!;
  let target = finding;
  for (const name of names) target = target[name] as Record<string, unknown>;
  target[last] = value;
  return finding;
}

describe("a finding of another job", () => {
  it("is taken as it is, but for the folders of the other computer", () => {
    const { verdict, cause } = read(FINDING);
    expect(verdict.comparison.after).toEqual({ ...after, environment: "" });
    expect(cause.commits).toEqual(FINDING.cause.commits);
    expect(verdict.reasons).toEqual([reason]);
  });

  it("may name doubts and how the browser tests went", () => {
    const withDoubts = withValue("verdict.doubts", [reason]) as Finding;
    const tests = { passed: 379, repeated: ["home.spec.ts › shows the rooms (phone)"] };
    withDoubts.verdict.comparison.tests = tests;
    const { verdict } = read(withDoubts);
    expect(verdict.doubts).toEqual([reason]);
    expect(verdict.comparison.tests).toEqual(tests);
  });

  it.each<[string, unknown]>([
    ["cause.commits.0.repository", "somebody/else"],
    ["verdict.doubts", [{ ...reason, kind: "other" }]],
    ["verdict.comparison.tests", { passed: "379", repeated: [] }],
    ["cause.commits.0.repository", "home-assistant/core/../../a"],
    ["cause.commits.0.sha", "abc"],
    ["cause.commits.0.sha", "abcdef1234)](https://a.b"],
    ["cause.commits.0.sha", "ABCDEF1234"],
    ["cause.commits.0.sha", "abcdef1234\n"],
    ["cause.commits.0.title", 1],
    ["cause.commits.0.title", "a".repeat(30_000)],
    ["cause.commits.0.title", "a \u202e b"],
    ["cause.commits.0.title", "a \u001b[31m b"],
    ["cause.commits.0.title", "a \u200b b"],
    ["cause.commits.0.url", "https://a.b"],
    ["cause.commits", "none"],
    ["cause.more", 1],
    ["more", {}],
    ["verdict.result", "fine and more"],
    ["verdict.reasons.0.kind", "other"],
    ["verdict.reasons.0.aspect", "@a"],
    ["verdict.reasons.0.where", undefined],
    ["verdict.reasons.0.measured", { before: "1", after: 2 }],
    ["verdict.reasons.0.pictures", { before: "/home/runner/a.png", after: "/home/runner/b.png" }],
    [
      "verdict.reasons.0.pictures",
      { before: `${PICTURES}/../../a.png`, after: `${PICTURES}/a.png` },
    ],
    ["verdict.reasons.0.pictures", { before: `${PICTURES}/a`, after: `${PICTURES}/b` }],
    ["verdict.comparison.after.id", "../../other"],
    ["verdict.comparison.after.id", "nightly-20270101 @a"],
    ["verdict.comparison.after.core.version", "<b>1</b>"],
    ["verdict.comparison.differences", new Array(6000).fill(reason)],
  ])("is refused as a whole with another %s", (place, value) => {
    // Nothing is left out without a word.
    expect(() => read(withValue(place, value))).toThrow(/^The finding is not as it should be: /);
  });

  it("is refused when it is none", () => {
    for (const text of ["", "null", "[]", "1", "{}"])
      expect(() => readFinding(text, PICTURES)).toThrow();
  });

  it("is always accepted when the watch has cleaned it, whatever Home Assistant wrote", () => {
    const wild = `\u001b[31mError\u001b[0m \u202e\u200b${"x".repeat(90_000)}\ud800`;
    const dirty = withValue("verdict.reasons.0.after", wild);
    expect(() => read(dirty)).toThrow();
    const clean = read(cleanTexts(dirty));
    expect(clean.verdict.reasons[0]!.after).toMatch(/^\[31mError\[0m x+ \.\.\.$/);
  });
});
