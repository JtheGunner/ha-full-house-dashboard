import { describe, expect, it } from "vitest";
import { contrast, legible, mix, parseColor, toCss, type Rgb } from "./color";

const WHITE: Rgb = [255, 255, 255];
const BLACK: Rgb = [0, 0, 0];

describe("colours", () => {
  it("reads the notations of the configuration and of Home Assistant", () => {
    expect(parseColor("#fff")).toEqual(WHITE);
    expect(parseColor("#12707a")).toEqual([18, 112, 122]);
    expect(parseColor("47,122 , 76")).toEqual([47, 122, 76]);
    expect(parseColor("red-ish")).toBeUndefined();
  });

  it("keeps channels in range", () => {
    expect(parseColor("300, 0, 10")).toEqual([255, 0, 10]);
  });

  it("writes and mixes colours", () => {
    expect(toCss([18, 112, 122])).toBe("#12707a");
    expect(mix(WHITE, 25, BLACK)).toEqual([64, 64, 64]);
  });

  it("measures contrast like WCAG", () => {
    expect(contrast(BLACK, WHITE)).toBeCloseTo(21, 1);
    expect(contrast(WHITE, WHITE)).toBe(1);
  });

  it("leaves a colour alone that is legible already", () => {
    expect(legible([18, 112, 122], WHITE, 4.5)).toEqual([18, 112, 122]);
  });

  it.each<Rgb>([WHITE, [0, 0, 255], [255, 255, 0], BLACK, [181, 140, 255]])(
    "makes %i, %i, %i legible on light and dark",
    (...color) => {
      for (const background of [WHITE, [42, 47, 55]] as Rgb[])
        for (const ratio of [3, 4.5])
          expect(contrast(legible(color, background, ratio), background)).toBeGreaterThanOrEqual(
            ratio,
          );
    },
  );
});
