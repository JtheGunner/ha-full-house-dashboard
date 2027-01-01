import { describe, expect, it } from "vitest";
import {
  between,
  expectLegible,
  NASTY,
  randomColors,
  STYLES_AND_MODES,
} from "../../test/backgrounds";
import { SKY_AT_REST } from "./accent";
import { readStops } from "./background";
import { adaptStops, groundsOver, minimumVeil, restGlass, softShare } from "./background-legible";
import { surfacesOf } from "./background-paint";
import { BLACK, contrast, luminance, mix, parseColor, type Rgb, WHITE } from "./color";

const color = (text: string): Rgb => parseColor(text)!;

describe("adaptStops", () => {
  it.each(STYLES_AND_MODES)("keeps text legible on any colours in %s, %s", (style, mode) => {
    for (const colors of [...NASTY, ...randomColors(200)]) {
      const surfaces = surfacesOf(style, mode, {}, false);
      const adapted = adaptStops(readStops(colors), surfaces);
      for (const page of between(adapted, 20)) expectLegible(page, surfaces);
    }
  });

  it("misses no place between two checked ones", () => {
    for (const [style, mode] of STYLES_AND_MODES) {
      const surfaces = surfacesOf(style, mode, {}, false);
      for (const colors of [...NASTY, ...randomColors(100)]) {
        const pages = between(adaptStops(readStops(colors), surfaces), 200);
        const lowest = pages.flatMap((page) => {
          const [bare, rest, on] = groundsOver(page, surfaces);
          return [
            [surfaces.text, bare!],
            [surfaces.text, rest!],
            [surfaces.textOn, on!],
          ].map(([text, ground]) => contrast(mix(text!, 88, ground!), ground!));
        });
        expect(Math.min(...lowest), `${style} ${mode} ${colors}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("asks for no more than the plain page of a theme gives", () => {
    const [page, text] = [color("#757575"), color("#010101")];
    expect(contrast(text, page)).toBeLessThan(4.55);
    const solid = { color: page, alpha: 1 };
    const stops = readStops(["#ffffff", "#757575"]);
    expect(adaptStops(stops, { page, text, textOn: text, rest: solid, on: solid })).toEqual(stops);
  });

  it("leaves colours alone that are legible", () => {
    const stops = readStops(["#dfe8e4 0", "#eef2ff 100"]);
    expect(adaptStops(stops, surfacesOf("lamplight", "light", {}, false))).toEqual(stops);
  });

  it("changes a colour only as far as needed, and not the one far from it", () => {
    const surfaces = surfacesOf("focus", "light", {}, false);
    const [first, second, third] = adaptStops(
      readStops(["#ffffff", "#eef2ff", "#808080"]),
      surfaces,
    );
    expect([first!.color, second!.color]).toEqual([color("#ffffff"), color("#eef2ff")]);
    expect(third!.color).not.toEqual(color("#808080"));
    expect(luminance(third!.color)).toBeLessThan(0.35);
  });

  it("does not look between two colours that meet in a hard edge", () => {
    const surfaces = surfacesOf("focus", "light", {}, false);
    const edge = readStops(["#11a2e8 50", "#fb09c0 50"]);
    const smooth = readStops(["#11a2e8 0", "#fb09c0 100"]);
    expect(adaptStops(edge, surfaces)).toEqual(edge);
    expect(adaptStops(smooth, surfaces)).not.toEqual(smooth);
  });
});

describe("minimumVeil", () => {
  /** Every corner of the colours, the greys, and some colours in between. */
  const PIXELS: Rgb[] = [
    ...[0, 255].flatMap((r) => [0, 255].flatMap((g) => [0, 255].map((b): Rgb => [r, g, b]))),
    ...Array.from({ length: 256 }, (_, grey): Rgb => [grey, grey, grey]),
    ...randomColors(200).flat().map(color),
  ];

  it.each(STYLES_AND_MODES)("keeps text legible on every pixel in %s, %s", (style, mode) => {
    const surfaces = surfacesOf(style, mode, {}, true);
    const veil = minimumVeil(surfaces);
    expect(Number.isInteger(veil)).toBe(true);
    for (const more of [veil, veil + 0.5, veil + 10, 95])
      for (const pixel of PIXELS) expectLegible(mix(surfaces.page, more, pixel), surfaces);
  });

  it.each(STYLES_AND_MODES)("is no stronger than needed in %s, %s", (style, mode) => {
    const surfaces = surfacesOf(style, mode, {}, true);
    const less = minimumVeil(surfaces) - 2;
    const lowest = [BLACK, WHITE].map((pixel) => {
      const page = mix(surfaces.page, less, pixel);
      return contrast(mix(surfaces.text, 88, page), page);
    });
    expect(Math.min(...lowest)).toBeLessThan(4.5);
  });

  it("looks at what lies between black and white, where a text can be lost although both ends are fine", () => {
    // Text of a medium tone stands out from black and from white, but not from a medium grey.
    const [page, text] = [WHITE, color("#757575")];
    const solid = { color: page, alpha: 1 };
    const surfaces = { page, text, textOn: text, rest: solid, on: solid };
    const veil = minimumVeil(surfaces);
    for (let grey = 0; grey < 256; grey++) {
      const ground = mix(page, veil, [grey, grey, grey]);
      expect(contrast(text, ground), `${grey}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("asks for no more than the plain page of a theme gives", () => {
    const [page, text] = [color("#757575"), color("#010101")];
    const solid = { color: page, alpha: 1 };
    const veil = minimumVeil({ page, text, textOn: text, rest: solid, on: solid });
    expect(veil).toBeLessThanOrEqual(100);
    expect(contrast(text, mix(page, veil, BLACK))).toBeGreaterThanOrEqual(4.5);
  });
});

describe("softShare", () => {
  const surfaces = surfacesOf("theme", "light", {}, false);

  it("is 88 % where the plain page carries it, else the full colour", () => {
    expect(softShare(surfaces)).toBe(88);
    expect(softShare({ ...surfaces, page: color("#777777"), text: color("#000000") })).toBe(100);
  });
});

describe("restGlass", () => {
  const surfaces = surfacesOf("sky", "dark", {}, false);
  const limit = color(SKY_AT_REST);

  it("keeps a warning a colour on a card at rest in the dark sky", () => {
    for (const colors of [...NASTY, ...randomColors(200)]) {
      const pages = between(adaptStops(readStops(colors), surfaces), 20);
      const rest = restGlass(pages, surfaces, limit);
      for (const page of pages)
        expect(luminance(groundsOver(page, { ...surfaces, rest })[1]!)).toBeLessThanOrEqual(
          luminance(limit) + 0.001,
        );
    }
  });

  it("keeps the usual glass in front of dark colours", () => {
    expect(restGlass([color("#0d142e")], surfaces, limit)).toEqual(surfaces.rest);
  });

  it("becomes denser, and only as far as needed", () => {
    const pages = [color("#686868")];
    const { alpha } = restGlass(pages, surfaces, limit);
    expect(alpha).toBeGreaterThan(surfaces.rest.alpha);
    expect(alpha).toBeLessThan(0.5);
  });
});
