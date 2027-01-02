import { describe, expect, it } from "vitest";
import { mayMerge, mayRepair } from "../../scripts/nightwatch/may-merge";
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
};
const ask = (checked: object, verdict: object = {}, versions = VERSIONS): string[] =>
  mayMerge({ ...VERDICT, ...verdict }, { ...CHECKED, ...checked }, versions);

describe("a repair may be merged without a person", () => {
  it("when everything is there and good", () => {
    expect(ask({})).toEqual([]);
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
  ])("but not with %s", (_, checked) => {
    expect(ask(checked)).not.toEqual([]);
  });

  it("but not when anything is missing", () => {
    for (const name of Object.keys(CHECKED).filter((key) => !["ref", "title"].includes(key)))
      expect(ask({ [name]: undefined }), name).not.toEqual([]);
    for (const name of ["comparison", "result", "reasons"])
      expect(ask({}, { [name]: undefined }), name).not.toEqual([]);
    expect(mayMerge(undefined, CHECKED, VERSIONS)).not.toEqual([]);
    expect(mayMerge(VERDICT, undefined, VERSIONS)).not.toEqual([]);
    expect(ask({}, {}, [])).not.toEqual([]);
    expect(ask({}, {}, [""])).not.toEqual([]);
  });

  it.each(["unclear", "fine", "other"])("but not after a verdict that is %s", (result) => {
    expect(ask({}, { result })).not.toEqual([]);
    expect(mayRepair({ ...VERDICT, result })).not.toEqual([]);
  });

  it("but not when the run that found it failed", () => {
    const comparison = { ...VERDICT.comparison, failures: ["no download"] };
    expect(ask({}, { comparison })).not.toEqual([]);
    expect(mayRepair(VERDICT)).toEqual([]);
  });
});
