import { describe, expect, it } from "vitest";
import { contrast, mix, parseColor, type Rgb } from "./color";
import { type Lamp, lampLight } from "./lamp-light";

const warm = { color: "#ffc05c", brightness: 71 };
const violet = { color: "#b58cff", brightness: 55 };
const orange = { color: "255, 147, 41", brightness: 100 };
const LOUD = ["#ff0000", "#00ff00", "#0000ff", "#ff00ff", "#00b400", "#00b4b4", "#000000"];
const THEMES = ["#009ac7", "#ffeb3b", "#ffffff", "#000000", "#0000ff", "#d0453a"];

/** The colour and the full strength of each light, the first one on top. */
const lightsIn = (surface: string): { color: Rgb; strength: number }[] =>
  [...surface.matchAll(/-12%, rgba\((\d+, \d+, \d+), ([\d.]+)\)/g)].map((match) => ({
    color: parseColor(match[1]!)!,
    strength: Number(match[2]),
  }));
const groundsIn = (surface: string): Rgb[] =>
  (/linear-gradient\(.*$/.exec(surface)![0].match(/#[\da-f]{6}/g) ?? []).map((hex) =>
    parseColor(hex)!,
  );
/** The strongest a tile can get: every light at its full strength in one spot. */
const strongest = (surface: string): Rgb =>
  lightsIn(surface).reduceRight<Rgb>(
    (below, { color, strength }) => mix(color, strength * 100, below),
    groundsIn(surface)[0]!,
  );
/** How colourful it is, from grey at 0 to 255. */
const chroma = (color: Rgb): number => Math.max(...color) - Math.min(...color);
const surfaceOf = (lamps: (Lamp | undefined)[], theme?: string): string =>
  lampLight(lamps, theme === undefined ? undefined : parseColor(theme)).surface;

describe("lampLight", () => {
  it("keeps the place of a lamp when another is switched", () => {
    const places = (lamps: (Lamp | undefined)[]) =>
      [...surfaceOf(lamps).matchAll(/at (\d+)% -12%/g)].map((match) => match[1]);
    expect(places([warm, violet])).toEqual(["92", "50"]);
    expect(places([undefined, violet])).toEqual(["50"]);
    expect(places([undefined, undefined, undefined, warm])).toEqual(["92"]);
  });

  it.each([undefined, "#009ac7"])("grows with the brightness, theme: %s", (theme) => {
    const [dim, bright] = [0, 100].map((brightness) => surfaceOf([{ ...warm, brightness }], theme));
    expect(dim).toContain("60% 85% at");
    expect(bright).toContain("100% 135% at");
    expect(lightsIn(bright!)[0]!.strength).toBeGreaterThan(lightsIn(dim!)[0]!.strength);
  });

  it("stays soft in a room with five warm lamps", () => {
    expect(chroma(parseColor(orange.color)!)).toBe(214);
    expect(chroma(strongest(surfaceOf(Array(5).fill(orange))))).toBeLessThan(150);
  });

  it("gives each lamp a smaller part the more are on", () => {
    const strength = (count: number) => lightsIn(surfaceOf(Array(count).fill(orange)))[0]!.strength;
    expect(strength(5)).toBeLessThan(strength(3));
    expect(strength(3)).toBeLessThan(strength(1));
  });

  it.each(["#ff0000", "#ff8000", "#0000ff"])("mutes %s, but keeps its hue", (color) => {
    const [light] = lightsIn(surfaceOf([{ color, brightness: 100 }]));
    expect(chroma(light!.color)).toBeLessThan(0.7 * chroma(parseColor(color)!));
    const loudest = (rgb: Rgb) => rgb.indexOf(Math.max(...rgb));
    expect(loudest(light!.color)).toBe(loudest(parseColor(color)!));
  });

  it.each([undefined, ...THEMES])("keeps text legible where lights meet, theme: %s", (theme) => {
    const { surface, text, soft } = lampLight(
      LOUD.map((color) => ({ color, brightness: 100 })),
      theme === undefined ? undefined : parseColor(theme),
    );
    const lights = lightsIn(surface).map(({ color }) => color);
    const shares = [0, 25, 50, 75, 100];
    let least = 21;
    for (const a of lights)
      for (const b of lights)
        for (const ground of [...lights, ...groundsIn(surface)])
          for (const first of shares)
            for (const second of shares)
              for (const on of [text, soft])
                least = Math.min(
                  least,
                  contrast(parseColor(on)!, mix(a, first, mix(b, second, ground))),
                );
    expect(least).toBeGreaterThanOrEqual(4.5);
  });

  it("takes the colour of the theme instead of those of the lamps", () => {
    const surface = surfaceOf([orange, violet], "#009ac7");
    const [first, second] = lightsIn(surface);
    expect(first!.color).toEqual(second!.color);
    expect(first!.color[2]).toBeGreaterThan(first!.color[0]);
    for (const [red, , blue] of groundsIn(surface)) expect(blue).toBeGreaterThan(red);
  });

  it.each(["255, 249, 251", "#ffffff", "#ffd1a3", "#fffde0"])(
    "sets a lit room apart from a white tile in the light of %s",
    (color) => {
      const tile = strongest(surfaceOf([{ color, brightness: 71 }]));
      expect(contrast(tile, [255, 255, 255])).toBeGreaterThan(1.15);
    },
  );

  it.each(THEMES)("sets a lit room apart from a white tile with the theme %s", (theme) => {
    const tile = strongest(surfaceOf([warm], theme));
    expect(contrast(tile, [255, 255, 255])).toBeGreaterThan(1.15);
  });
});
