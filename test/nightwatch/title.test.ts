import { describe, expect, it } from "vitest";
import { titleFor } from "../../scripts/nightwatch/title";

describe("the title of a commit and a pull request", () => {
  it.each([
    ["Use the new picker", "fix: Use the new picker"],
    ["Ask @someone about #12 and GH-34", "fix: Ask someone about 12 and GH 34"],
    ["Fix it [skip ci]", "fix: Fix it skip ci"],
    [
      "Fix it [ci skip] [no ci] [skip actions] [actions skip]",
      "fix: Fix it ci skip no ci skip actions actions skip",
    ],
    ["Fix [skip[skip ci] ci]", "fix: Fix skip skip ci ci"],
    ["Fix it\n\nskip-checks: true", "fix: Fix it skip-checks true"],
    ["See https://github.com/a/b/issues/1 for it", "fix: See https github.com a b issues 1 for it"],
    ["Turn\u202e \u0000it\u200b `round`", "fix: Turn it round"],
    ["Fix GH-`12`", "fix: Fix GH 12"],
    ["Fix GH`-`12", "fix: Fix GH 12"],
    ["See https:`//github.com/a/b/issues/1`", "fix: See https github.com a b issues 1"],
    ["Fix it skip-`checks: true`", "fix: Fix it skip checks true"],
    ["Fix it [`skip ci`]", "fix: Fix it skip ci"],
    ["Fix @`@`some`one and ##`1", "fix: Fix some one and 1"],
    ["Fix G\u200bH-1\u200b2 \uff03\uff11", "fix: Fix GH 12 1"],
    [
      "Zeige `hui-card-picker` (ab 2027.2), für Räume",
      "fix: Zeige hui-card-picker (ab 2027.2), für Räume",
    ],
    ["", "fix: Work with the new Home Assistant"],
    [" @# ", "fix: Work with the new Home Assistant"],
  ])("makes %j harmless", (text, expected) => {
    expect(titleFor(text)).toBe(expected);
  });

  it("is the same when it is cleaned twice, whatever it is made of", () => {
    const parts = [
      "GH",
      "-",
      "1",
      "`",
      "@",
      "#",
      "[",
      "]",
      "skip",
      " ",
      ":",
      "/",
      "ci",
      ".",
      "'",
      "\u200b",
    ];
    for (let seed = 1; seed < 3000; seed += 1) {
      let rest = seed * 7919;
      let text = "";
      for (; rest > 0; rest = Math.floor(rest / parts.length)) text += parts[rest % parts.length];
      const once = titleFor(text);
      expect(titleFor(once.slice("fix: ".length))).toBe(once);
      expect(once.slice("fix: ".length)).not.toMatch(/[`@#[\]:/\\<>]|GH-\d/);
    }
  });

  it("is short, and the same when it is made twice", () => {
    const title = titleFor("word ".repeat(40));
    expect(title.length).toBeLessThanOrEqual(72);
    expect(titleFor(title.replace("fix: ", ""))).toBe(title);
  });
});
