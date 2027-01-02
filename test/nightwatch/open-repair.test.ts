// @vitest-environment node
import { describe, expect, it } from "vitest";
import { lineFor, marksIn, openRepairFor } from "../../scripts/nightwatch/open-repair";

const [MARK, OTHER] = ["0123456789abcdef", "fedcba9876543210"];
const pull = (changes: object = {}, head: object = {}): object => ({
  html_url: "https://github.com/a/b/pull/5",
  body: `Text\n\n${lineFor([OTHER, MARK])}`,
  head: { ref: "fix/night-watch-0123456789", repo: { full_name: "a/b" }, ...head },
  ...changes,
});
const openWith = (...pages: object[][]): string | undefined =>
  openRepairFor([MARK], {
    repository: "a/b",
    api: (path) => {
      const page = Number(/[?&]page=(\d+)/.exec(path)?.[1]);
      return Buffer.from(JSON.stringify(pages[page - 1] ?? []));
    },
  });

describe("an open repair of the same break", () => {
  it("shares a mark, as two attempts do", () => {
    expect(openWith([pull({ html_url: "other", body: "" }), pull()])).toBe(
      "https://github.com/a/b/pull/5",
    );
    expect(openWith([pull({ body: lineFor([OTHER]) })])).toBeUndefined();
    expect(openWith([])).toBeUndefined();
  });

  it("is found however many others are open", () => {
    const others = Array.from({ length: 100 }, () => pull({}, { ref: "feature" }));
    expect(openWith(others, [pull()])).toBeDefined();
  });

  it("is one of the night watch itself: anybody can open another one", () => {
    for (const head of [{ repo: { full_name: "c/b" } }, { repo: null }, { ref: "fix/other" }])
      expect(openWith([pull({}, head)])).toBeUndefined();
  });

  it("says so in its last line alone", () => {
    expect(marksIn(`${lineFor([MARK])}\n~~~\nText`)).toEqual([]);
    expect(marksIn(`Text\r\n${lineFor([MARK, OTHER])}\r\n\r\n`)).toEqual([MARK, OTHER]);
    expect(openWith([pull({ body: null })])).toBeUndefined();
  });
});
