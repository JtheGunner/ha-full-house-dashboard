import { describe, expect, it } from "vitest";
import { evidenceOf, mayRepair, NEVER_SHOWN, REPORTED } from "../../scripts/nightwatch/evidence";
import { hashOf, type Checked } from "../../scripts/nightwatch/stages";
import type { Verdict } from "../../scripts/nightwatch/types";
import { buildOf, MISSING_PICKER, SUBJECT } from "./builds";

const [GOOD, BAD] = [buildOf("nightly-20261230"), buildOf("nightly-20270101")];
const VERSIONS = ["2026.12.2", "2026.11.0"];
const VERDICT: Verdict = {
  comparison: { subject: SUBJECT.name, before: GOOD, after: BAD, differences: [MISSING_PICKER] },
  result: "broken",
  reasons: [MISSING_PICKER],
  explanation: "",
};
const CHECKED: Checked = {
  ref: "main",
  base: "a".repeat(40),
  tree: "b".repeat(40),
  patch: "a patch",
  sha256: hashOf("a patch"),
  title: "Use the new picker",
  objections: [],
  flags: [],
  checkedWith: [BAD.id, ...VERSIONS].map((build) => ({ build, result: "fine" })),
  isComplete: true,
  versions: [BAD.id, ...VERSIONS],
  ownTests: [],
  files: [],
  details: [],
};
/** What is open besides what no check can show. */
const ask = (checked: object, verdict: object = {}, versions = VERSIONS): string[] =>
  evidenceOf({ ...VERDICT, ...verdict }, { ...CHECKED, ...checked }, versions).notShown.filter(
    (text) => ![NEVER_SHOWN, REPORTED].includes(text),
  );

describe("what the owner is told about a repair", () => {
  it("is what was shown, and always what no check can show", () => {
    expect(ask({})).toEqual([]);
    const { shown, notShown } = evidenceOf(VERDICT, CHECKED, VERSIONS);
    expect(notShown).toEqual([NEVER_SHOWN, REPORTED]);
    // The results come from jobs that ran the repair: they are reports.
    for (const text of shown.filter((one) => /pass|works|looks/.test(one)))
      expect(text).toMatch(/was reported|were reported/);
    expect(REPORTED).toMatch(/finding.*pictures.*results?.*false/);
    for (const id of [BAD.id, ...VERSIONS]) expect(shown.join()).toContain(id);
  });

  it.each<[string, object]>([
    ["an objection", { objections: [{ text: "no" }] }],
    ["a person who has to decide", { objections: [{ text: "maybe", isForPerson: true }] }],
    ["a flag", { flags: ["server.ts belongs to the setup of the tests"] }],
    ["a check that was left out", { isComplete: false }],
    ["another patch", { patch: "another patch" }],
    ["an empty patch", { patch: "", sha256: hashOf("") }],
    ["a version that was not checked", { checkedWith: CHECKED.checkedWith.slice(0, 2) }],
    ["the new version not checked", { checkedWith: CHECKED.checkedWith.slice(1) }],
    [
      "an unclear version",
      { checkedWith: [...CHECKED.checkedWith, { build: BAD.id, result: "unclear" }] },
    ],
  ])("says what is open with %s", (_, checked) => {
    expect(ask(checked)).not.toEqual([]);
  });

  it("says what is open when anything is missing", () => {
    for (const name of Object.keys(CHECKED).filter(
      (key) => !["ref", "title", "versions", "ownTests", "details", "files"].includes(key),
    ))
      expect(ask({ [name]: undefined }), name).not.toEqual([]);
    for (const name of ["comparison", "result", "reasons"])
      expect(ask({}, { [name]: undefined }), name).not.toEqual([]);
    expect(evidenceOf(undefined, CHECKED, VERSIONS).notShown.length).toBeGreaterThan(1);
    expect(evidenceOf(VERDICT, undefined, VERSIONS)).toMatchObject({ shown: [] });
    expect(ask({}, {}, [])).not.toEqual([]);
    expect(ask({}, {}, [""])).not.toEqual([]);
  });

  it("names the tests that fail before the repair as well", () => {
    const failsWithBoth = ["home.spec.ts › shows the `rooms` (desktop)"];
    const details = [{ build: BAD.id, count: 1, failsWithBoth }];
    expect(ask({ details }).join()).toContain("1 browser test");
  });

  it.each(["unclear", "fine", "other"])(
    "names a verdict that is %s, and then nothing is repaired",
    (result) => {
      expect(ask({}, { result })).not.toEqual([]);
      expect(mayRepair({ ...VERDICT, result })).not.toEqual([]);
    },
  );

  it("names a run that failed, and then nothing is repaired", () => {
    const comparison = { ...VERDICT.comparison, failures: ["no download"] };
    expect(ask({}, { comparison })).not.toEqual([]);
    expect(mayRepair(VERDICT)).toEqual([]);
  });
});
