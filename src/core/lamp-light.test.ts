import { describe, expect, it } from "vitest";
import { contrast, parseColor } from "./color";
import { LIT_TEXT, LIT_TEXT_SOFT, lampLight } from "./lamp-light";

const warm = { color: "#ffc05c", brightness: 71 };
const violet = { color: "#b58cff", brightness: 55 };

describe("lampLight", () => {
  it("keeps the place of a lamp when another is switched", () => {
    const places = (css: string) => [...css.matchAll(/at (\d+)% -12%/g)].map((match) => match[1]);
    expect(places(lampLight([warm, violet]))).toEqual(["92", "50"]);
    expect(places(lampLight([undefined, violet]))).toEqual(["50"]);
    expect(places(lampLight([undefined, undefined, undefined, warm]))).toEqual(["92"]);
  });

  it("grows with the brightness", () => {
    expect(lampLight([{ ...warm, brightness: 100 }])).toContain("110% 180% at");
    expect(lampLight([{ ...warm, brightness: 0 }])).toContain("60% 110% at");
  });

  it.each(["#0000ff", "#000000", "#ff0000", "#ffffff", "0, 20, 90"])(
    "keeps text legible in the light of %s",
    (color) => {
      const css = lampLight([{ color, brightness: 100 }]);
      const light = parseColor(/rgba\((\d+, \d+, \d+), 0\.95\)/.exec(css)![1]!)!;
      for (const text of [LIT_TEXT, LIT_TEXT_SOFT])
        expect(contrast(parseColor(text)!, light)).toBeGreaterThanOrEqual(4.5);
    },
  );
});
