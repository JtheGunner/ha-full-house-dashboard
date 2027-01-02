// @vitest-environment node
import { describe, expect, it } from "vitest";
import { lineFor, marksIn, openRepairs } from "../../scripts/nightwatch/open-repair";

const [MARK, OTHER] = ["0123456789abcdef", "fedcba9876543210"];
const pull = (changes: object = {}, head: object = {}): object => ({
  html_url: "https://github.com/a/b/pull/5",
  body: `Text\n\n${lineFor([OTHER, MARK])}`,
  head: { ref: "fix/night-watch-0123456789", repo: { full_name: "a/b" }, ...head },
  ...changes,
});
const openWith = (...pages: object[][]) =>
  openRepairs({
    repository: "a/b",
    api: (path) => {
      const page = Number(/[?&]page=(\d+)/.exec(path)?.[1]);
      return Buffer.from(JSON.stringify(pages[page - 1] ?? []));
    },
  });

const FOUND = { url: "https://github.com/a/b/pull/5", marks: [OTHER, MARK] };

describe("the open repairs", () => {
  it("come with what their break is known by", () => {
    expect(openWith([pull()])).toEqual([FOUND]);
    expect(openWith([])).toEqual([]);
  });

  it("are found however many others are open", () => {
    const others = Array.from({ length: 100 }, () => pull({}, { ref: "feature" }));
    expect(openWith(others, [pull()])).toEqual([FOUND]);
  });

  it("are those of the night watch itself: anybody can open another one", () => {
    for (const head of [{ repo: { full_name: "c/b" } }, { repo: null }, { ref: "fix/other" }])
      expect(openWith([pull({}, head)])).toEqual([]);
  });

  it("say so in their last line alone", () => {
    expect(marksIn(`${lineFor([MARK])}\n~~~\nText`)).toEqual([]);
    expect(marksIn(`Text\r\n${lineFor([MARK, OTHER])}\r\n\r\n`)).toEqual([MARK, OTHER]);
    expect(openWith([pull({ body: null })])).toEqual([{ ...FOUND, marks: [] }]);
  });
});
