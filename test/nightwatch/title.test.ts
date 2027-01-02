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
    ["Fix it\n\nskip-checks: true", "fix: Fix it skip checks true"],
    ["See https://github.com/a/b/issues/1 for it", "fix: See for it"],
    ["Turn\u202e \u0000it\u200b `round`", "fix: Turn it round"],
    ["", "fix: Work with the new Home Assistant"],
    [" @# ", "fix: Work with the new Home Assistant"],
  ])("makes %j harmless", (text, expected) => {
    expect(titleFor(text)).toBe(expected);
  });

  it("is short, and the same when it is made twice", () => {
    const title = titleFor("word ".repeat(40));
    expect(title.length).toBeLessThanOrEqual(72);
    expect(titleFor(title.replace("fix: ", ""))).toBe(title);
  });
});
