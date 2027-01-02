import { describe, expect, it } from "vitest";
import { judge } from "../../scripts/nightwatch/judge";
import type { Aspect, Difference } from "../../scripts/nightwatch/types";
import { comparison } from "./recordings";

const difference = (aspect: Aspect, changes: Partial<Difference> = {}): Difference => ({
  kind: "look",
  aspect,
  where: "a-card/span",
  before: "before",
  after: "after",
  ...changes,
});

const resultOf = (aspect: Aspect, changes?: Partial<Difference>): string =>
  judge(comparison([difference(aspect, changes)])).result;

const measured = (before: number, after: number) => ({ measured: { before, after } });

describe("the judge", () => {
  it("is content when nothing differs", () => {
    expect(judge(comparison([]))).toMatchObject({ result: "fine", reasons: [] });
  });

  it.each([
    "element",
    "command",
    "service",
    "helper",
    "member",
    "exception",
    "card",
    "gone",
    "invisible",
    "empty",
    "covered",
    "unstyled",
    "own-colour",
    "lost",
    "changed",
    "added",
    "test",
    "setup",
  ] as const)("calls it a break when something is “%s”", (aspect) => {
    expect(resultOf(aspect)).toBe("broken");
  });

  it.each(["colour", "other", "hint", "element-gone"] as const)(
    "does not call “%s” a break: nobody is worse off",
    (aspect) => {
      expect(resultOf(aspect)).toBe("fine");
    },
  );

  it("allows for a little less room, contrast and another size", () => {
    expect(resultOf("cut", measured(1, 0.95))).toBe("fine");
    expect(resultOf("cut", measured(1, 0.5))).toBe("broken");
    expect(resultOf("unreadable", measured(12, 4.6))).toBe("fine");
    expect(resultOf("unreadable", measured(12, 1.2))).toBe("broken");
    expect(resultOf("size", measured(40, 48))).toBe("fine");
    expect(resultOf("size", measured(40, 300))).toBe("broken");
    expect(resultOf("overlap", measured(0, 0.15))).toBe("fine");
    expect(resultOf("overlap", measured(0, 0.8))).toBe("broken");
  });

  it("allows for other words, but not for nonsense or nothing", () => {
    expect(resultOf("text", { before: "21.5 °C", after: "21.5°C" })).toBe("fine");
    expect(resultOf("text", { before: "21.5 °C", after: "undefined °C" })).toBe("broken");
    expect(resultOf("text", { before: "On", after: "component.light.state.on" })).toBe("broken");
    expect(resultOf("text", { before: "On", after: " " })).toBe("broken");
    expect(resultOf("new", { before: "nothing", after: "“Entity not found”" })).toBe("broken");
  });

  it("takes a form as broken only when most of its fields do nothing", () => {
    expect(resultOf("field", measured(10, 2))).toBe("broken");
    expect(resultOf("field", measured(1, 0))).toBe("unclear");
  });

  it("keeps a single dead field as a doubt, whatever else there is", () => {
    const field = difference("field", measured(1, 0));
    const alone = judge(comparison([field, difference("colour")]));
    expect(alone).toMatchObject({ result: "unclear", reasons: [], doubts: [field] });
    expect(alone.explanation).toContain("perhaps a break that was missed");
    const gone = difference("gone");
    expect(judge(comparison([gone, field]))).toMatchObject({
      ...{ result: "broken", reasons: [gone], doubts: [field] },
    });
    expect(judge(comparison([gone]))).not.toHaveProperty("doubts");
  });

  it("never reports a failed run as a break", () => {
    const failed = comparison([difference("gone")], { failures: ["No connection"] });
    expect(judge(failed)).toMatchObject({ result: "unclear", reasons: [] });
  });

  it("names the breaks, what else is gone, and what was not looked at", () => {
    const gone = difference("hint", { kind: "missing", where: "CSS variable --x" });
    const verdict = judge(comparison([difference("gone"), gone], { unseen: ["the editor"] }));
    expect(verdict.reasons).toHaveLength(1);
    expect(verdict.explanation).toContain("a-card/span: before → after");
    expect(verdict.explanation).toContain("--x");
    expect(verdict.explanation).toContain("Not looked at: the editor");
  });

  it("judges a difference without an aspect by its kind", () => {
    const plain = (kind: Difference["kind"]) =>
      judge(comparison([{ kind, where: "x", before: "a", after: "b" }])).result;
    expect(["missing", "error", "test", "reaction"].map((kind) => plain(kind as "test"))).toEqual(
      Array(4).fill("broken"),
    );
    expect(plain("look")).toBe("fine");
  });
});
