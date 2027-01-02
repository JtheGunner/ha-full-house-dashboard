// @vitest-environment node
import { describe, expect, it } from "vitest";
import { conclude, parsePart, partsOf, readPartResult } from "../../scripts/nightwatch/conclude";
import { hashOf, type Assembled, type PartResult } from "../../scripts/nightwatch/stages";

const VERSIONS = ["nightly-20270101", "2026.12.2"];
const ASSEMBLED: Assembled = {
  ...{ ref: "main", base: "a".repeat(40), tree: "b".repeat(40), title: "Use the new picker" },
  ...{ patch: "a patch", sha256: hashOf("a patch"), versions: VERSIONS },
  ...{ objections: [], flags: ["src/a.ts:1 fetch"], files: [], ownTests: [], isComplete: true },
};
const RESULTS: PartResult[] = partsOf(2, 2).map((part) => ({
  ...{ part, sha256: ASSEMBLED.sha256, objections: [] },
  ...(part !== "checks" && { result: "fine" }),
  ...(part.startsWith("tests") && { tests: 100 }),
}));
const withChange = (name: string, change: Partial<PartResult>): PartResult[] =>
  RESULTS.map((one) => (one.part === name ? { ...one, ...change } : one));

describe("the parts of the checks", () => {
  it("are the checks, and the looks and the tests in shares for each version", () => {
    expect(partsOf(1, 2)).toEqual(["checks", "looks-1", "tests-1-1", "tests-1-2"]);
    expect(partsOf(1, 2, false)).toEqual(["checks", "looks-1"]);
    expect(parsePart("tests-2-3")).toEqual({ kind: "tests", version: 2, share: 3 });
    for (const name of ["", "looks", "tests-1", "../looks-1", "checks\n"])
      expect(() => parsePart(name)).toThrow("no part");
  });

  it("are put together for each version", () => {
    const checked = conclude(ASSEMBLED, RESULTS, { shares: 2 });
    expect(checked).toMatchObject({ isComplete: true, objections: [], patch: "a patch" });
    expect(checked.checkedWith).toEqual(VERSIONS.map((build) => ({ build, result: "fine" })));
    expect(checked.details[0]).toEqual({
      ...{ build: VERSIONS[0], looks: "fine", browserTests: "fine", count: 200 },
    });
  });

  it("turn the repair down when one is missing, doubled or about another patch", () => {
    const doubled = [...RESULTS, { ...RESULTS[0]! }];
    const other = withChange("tests-2-1", { sha256: hashOf("another") });
    const silent = withChange("looks-1", { result: undefined });
    for (const results of [RESULTS.slice(1), doubled, other, silent, []]) {
      const checked = conclude(ASSEMBLED, results, { shares: 2 });
      expect(checked.isComplete).toBe(false);
      expect(checked.objections.join()).not.toBe("");
      expect(checked.objections.some(({ isForPerson }) => !isForPerson)).toBe(true);
    }
  });

  it("count with the worst that one of them found", () => {
    const objections = [{ text: "no rooms" }];
    const results = withChange("tests-2-2", { result: "broken", objections });
    const checked = conclude(ASSEMBLED, results, { shares: 2 });
    expect(checked.checkedWith[1]).toEqual({ build: "2026.12.2", result: "broken" });
    expect(checked.objections).toEqual(objections);
  });

  it.each<[string, Partial<PartResult>]>([
    ["looks-1", { result: "broken" }],
    ["tests-2-2", { result: "unclear" }],
    ["tests-2-2", { result: "broken" }],
    ["tests-2-2", { result: "unclear", objections: [{ text: "maybe", isForPerson: true }] }],
    ["looks-1", { result: "broken", objections: [{ text: "maybe", isForPerson: true }] }],
  ])("turn the repair down when %s says %j, whatever it objects to", (name, change) => {
    const { objections } = conclude(ASSEMBLED, withChange(name, change), { shares: 2 });
    expect(objections.some(({ text, isForPerson }) => !isForPerson && text.includes(name))).toBe(
      true,
    );
  });

  it("leave it to a person when only changed tests are broken", () => {
    const change = {
      result: "broken" as const,
      objections: [{ text: "maybe", isForPerson: true }],
    };
    const { objections } = conclude(ASSEMBLED, withChange("tests-2-2", change), { shares: 2 });
    expect(objections).toEqual(change.objections);
  });

  it("leave it to a person when there is a new doubt about the looks, and nothing else", () => {
    const objections = [{ text: "With it: a new doubt", isForPerson: true }];
    const change = { result: "unclear" as const, objections, doubts: ["form field entity"] };
    const results = withChange("looks-1", change);
    expect(readPartResult(JSON.stringify(results[1]))).toEqual(results[1]);
    const checked = conclude(ASSEMBLED, results, { shares: 2 });
    expect(checked.objections).toEqual(objections);
    // It is not said to work.
    expect(checked.checkedWith[0]).toEqual({ build: VERSIONS[0], result: "unclear" });
    for (const other of [
      { ...change, doubts: [] },
      { ...change, objections: [] },
      { ...change, result: "broken" as const },
    ]) {
      const { objections: all } = conclude(ASSEMBLED, withChange("looks-1", other), { shares: 2 });
      expect(all.some(({ isForPerson }) => !isForPerson)).toBe(true);
    }
    expect(() => readPartResult(JSON.stringify({ ...results[1], doubts: [1] }))).toThrow();
  });

  it("turn the repair down when nobody says that its own browser tests pass", () => {
    const assembled = { ...ASSEMBLED, ownTests: ["test/e2e/home.spec.ts"] };
    const objections = [{ text: "maybe", isForPerson: true }];
    // Another share finds that a changed test fails as it was before.
    const broken = withChange("tests-1-2", { result: "broken", objections });
    const without = conclude(assembled, broken, { shares: 2 }).objections;
    expect(without.filter(({ isForPerson }) => !isForPerson).map(({ text }) => text)).toEqual(
      assembled.versions.map((id) => expect.stringContaining(id)),
    );
    const passed = broken.map((one) =>
      /^tests-\d-1$/.test(one.part) ? { ...one, ownTestsPassed: true as const } : one,
    );
    expect(readPartResult(JSON.stringify(passed[2]))).toEqual(passed[2]);
    const checked = conclude(assembled, passed, { shares: 2 });
    expect(checked.objections).toEqual(objections);
    expect(checked.details[0]).toMatchObject({ browserTests: "broken", ownTestsPassed: true });
    expect(() => readPartResult(JSON.stringify({ ...passed[2], ownTestsPassed: "yes" }))).toThrow(
      "no result",
    );
  });

  it("name the tests that show nothing, which do not count as passed", () => {
    const failsWithBoth = ["home.spec.ts › shows the rooms (desktop)"];
    const results = withChange("tests-1-2", { tests: 99, failsWithBoth });
    expect(readPartResult(JSON.stringify(results[3]))).toEqual(results[3]);
    const [first, second] = conclude(ASSEMBLED, results, { shares: 2 }).details;
    expect(first).toMatchObject({ browserTests: "fine", count: 199, failsWithBoth });
    expect(second).not.toHaveProperty("failsWithBoth");
    const forged = { ...results[3], failsWithBoth: ["a\u202e"] };
    expect(() => readPartResult(JSON.stringify(forged))).toThrow("no result");
  });

  it("name a test once that two shares say fails before the repair as well", () => {
    const failsWithBoth = ["home.spec.ts › shows the rooms (desktop)"];
    const results = withChange("tests-1-1", { failsWithBoth }).map((one) =>
      one.part === "tests-1-2" ? { ...one, failsWithBoth } : one,
    );
    const [first] = conclude(ASSEMBLED, results, { shares: 2 }).details;
    expect(first).toMatchObject({ failsWithBoth });
  });

  it("name the tests of the repair that were skipped", () => {
    const ownTestsSkipped = ["new.spec.ts › shows the cellar (phone)"];
    const results = withChange("tests-1-1", { ownTestsSkipped });
    const changed = results.find(({ part }) => part === "tests-1-1")!;
    expect(readPartResult(JSON.stringify(changed))).toEqual(changed);
    const [first, second] = conclude(ASSEMBLED, results, { shares: 2 }).details;
    expect(first).toMatchObject({ ownTestsSkipped });
    expect(second).not.toHaveProperty("ownTestsSkipped");
    for (const forged of [["a\u202e"], "all", [1]])
      expect(() => readPartResult(JSON.stringify({ ...changed, ownTestsSkipped: forged }))).toThrow(
        "no result",
      );
  });

  it("can say nothing but how their own check went", () => {
    const forged = { ...RESULTS[0], patch: "other", flags: [], tree: "c", isComplete: true };
    expect(() => readPartResult(JSON.stringify(forged))).toThrow("no result");
    const result = { ...RESULTS[0]!, ...forged } as PartResult;
    const checked = conclude(ASSEMBLED, [result, ...RESULTS.slice(1)], { shares: 2 });
    expect(checked).toMatchObject({
      patch: "a patch",
      flags: ASSEMBLED.flags,
      tree: ASSEMBLED.tree,
    });
  });

  it.each([
    ["null"],
    ["[]"],
    ['{"part":"checks"}'],
    [JSON.stringify({ ...RESULTS[1], result: "good" })],
    [JSON.stringify({ ...RESULTS[1], objections: [{ text: 1 }] })],
    [JSON.stringify({ ...RESULTS[1], objections: [{ text: "a", isForPerson: "yes" }] })],
    [JSON.stringify({ ...RESULTS[1], tests: -1 })],
    [JSON.stringify({ ...RESULTS[1], tests: 1e9 })],
    [JSON.stringify({ ...RESULTS[1], sha256: "@a" })],
    [JSON.stringify({ ...RESULTS[1], objections: [{ text: "a\u202e" }] })],
    [JSON.stringify({ ...RESULTS[1], objections: [{ text: "a", more: 1 }] })],
    [JSON.stringify({ ...RESULTS[1], part: "../../checked" })],
  ])("are no result when they say %s", (text) => {
    expect(() => readPartResult(text)).toThrow();
  });
});
