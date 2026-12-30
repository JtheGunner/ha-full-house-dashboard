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
import { adaptStops, groundsOver, restGlass, softShare } from "./background-legible";
import { surfacesOf } from "./background-paint";
import { contrast, luminance, mix, parseColor, type Rgb } from "./color";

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
    const surfaces = surfacesOf("focus", "light", {}, false);
    for (const colors of [...NASTY, ...randomColors(200)])
      for (const page of between(adaptStops(readStops(colors), surfaces), 200)) {
        const soft = contrast(mix(surfaces.text, 88, page), page);
        // Channels are whole numbers, so the contrast jumps by up to 0.02 from step to step.
        expect(soft).toBeGreaterThan(4.48);
      }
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
