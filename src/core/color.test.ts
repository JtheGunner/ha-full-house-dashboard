import { describe, expect, it } from "vitest";
import {
  contrast,
  isWarm,
  legible,
  legibleWarm,
  mix,
  parseColor,
  toCss,
  toHsv,
  type Rgb,
} from "./color";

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

  it("knows hue, saturation and value", () => {
    expect(toHsv([255, 0, 0])).toEqual([0, 1, 1]);
    expect(toHsv([0, 255, 0])).toEqual([120, 1, 1]);
    expect(toHsv([0, 0, 128])).toEqual([240, 1, 128 / 255]);
    expect(toHsv([255, 0, 255])).toEqual([300, 1, 1]);
    expect(toHsv(WHITE)).toEqual([0, 0, 1]);
    expect(toHsv(BLACK)).toEqual([0, 0, 0]);
  });
});

describe("warm light", () => {
  it.each<Rgb>([
    [255, 192, 92],
    [255, 167, 89],
    [255, 206, 166],
    [255, 255, 0],
  ])("is %i, %i, %i", (...color) => {
    expect(isWarm(color)).toBe(true);
  });

  it.each<Rgb>([
    WHITE,
    BLACK,
    // Neutral and cold white of a lamp.
    [255, 228, 206],
    [214, 225, 255],
    [255, 0, 0],
    [0, 255, 0],
    [0, 0, 255],
    [255, 0, 80],
  ])("is not %i, %i, %i", (...color) => {
    expect(isWarm(color)).toBe(false);
  });

  it("goes no further towards orange than it takes to stay bright", () => {
    const hue = (color: Rgb): number => toHsv(legibleWarm(color, WHITE, 3))[0];
    expect(hue([255, 255, 0])).toBeGreaterThan(30);
    expect(hue([255, 255, 0])).toBeLessThan(40);
    expect(hue([255, 167, 89])).toBeCloseTo(toHsv([255, 167, 89])[0], 0);
  });

  it("is bright also where the lamp reports a dark colour", () => {
    expect(toHsv(legibleWarm([90, 60, 20], WHITE, 3))[2]).toBeGreaterThan(0.75);
  });
});
