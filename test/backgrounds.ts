import { expect } from "vitest";
import type { Stop } from "../src/core/background";
import { groundsOver, type Surfaces } from "../src/core/background-legible";
import { contrast, mix, parseColor, type Rgb, toCss } from "../src/core/color";
import { STYLE_NAMES } from "../src/core/tokens";

export const MODES = ["light", "dark"] as const;
export const STYLES_AND_MODES = STYLE_NAMES.flatMap((style) =>
  MODES.map((mode) => [style, mode] as const),
);

/** Loud pairs, whose middle can be darker or lighter than both ends, and a grey no text likes. */
export const NASTY = [
  ["#ffff00", "#0000ff"],
  ["#000000", "#ffffff"],
  ["#ff0000", "#00ff00", "#0000ff"],
  ["#777777"],
];

/** `count` backgrounds of one to five colours, the same ones in every run. */
export function randomColors(count: number): string[][] {
  let seed = 20261230;
  const next = (limit: number): number => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor((seed / 2 ** 32) * limit);
  };
  const color = (): string => toCss([next(256), next(256), next(256)]);
  return Array.from({ length: count }, () => Array.from({ length: 1 + next(5) }, color));
}

/** The colours of a gradient: every stop, and `count` steps on the way to the next one. */
export const between = (stops: Pick<Stop, "color">[], count: number): Rgb[] =>
  stops.flatMap(({ color }, index) => {
    const next = stops[index + 1];
    if (!next) return [color];
    return Array.from({ length: count }, (_, step) => mix(next.color, (100 * step) / count, color));
  });

/** Normal and soft text, on the page and on both cards. */
export function expectLegible(page: Rgb, surfaces: Surfaces): void {
  const [bare, rest, on] = groundsOver(page, surfaces);
  for (const [name, ground, text] of [
    ["page", bare!, surfaces.text],
    ["card at rest", rest!, surfaces.text],
    ["card that is on", on!, surfaces.textOn],
  ] as const)
    for (const share of [100, 88])
      expect(
        contrast(mix(text, share, ground), ground),
        `${share} % on the ${name} in front of ${toCss(page)}`,
      ).toBeGreaterThanOrEqual(4.5);
}

/** The colours a painted gradient has, from its first stop to its last. */
export const pagesOf = (background: string): Rgb[] =>
  between(
    [...background.matchAll(/#\w{6}/g)].map(([hex]) => ({ color: parseColor(hex)! })),
    20,
  );
