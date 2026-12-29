import { describe, expect, it } from "vitest";
import { contrast, mix, parseColor } from "./color";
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

  it("keeps text legible where the light of several lamps meets", () => {
    const colors = [
      "255, 0, 0",
      "0, 255, 0",
      "0, 0, 255",
      "255, 0, 255",
      "0, 180, 0",
      "0, 180, 180",
    ];
    const lights = colors.map((color) => {
      const css = lampLight([{ color, brightness: 100 }]);
      return parseColor(/rgba\((\d+, \d+, \d+), 0\.95\)/.exec(css)![1]!)!;
    });
    const shares = [0, 25, 50, 75, 95];
    let least = 21;
    for (const a of lights)
      for (const b of lights)
        for (const c of lights)
          for (const first of shares)
            for (const second of shares) {
              const light = mix(a, first, mix(b, second, c));
              least = Math.min(least, contrast(parseColor(LIT_TEXT_SOFT)!, light));
            }
    expect(least).toBeGreaterThanOrEqual(4.5);
  });
});
