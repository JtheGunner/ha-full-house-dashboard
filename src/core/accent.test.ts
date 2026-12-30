import { describe, expect, it } from "vitest";
import { MODES, NASTY, pagesOf, randomColors, STYLES_AND_MODES } from "../../test/backgrounds";
import { accentStyle, deviceColor, GROUNDS, SKY_AT_REST, warningStyle } from "./accent";
import { groundsOver } from "./background-legible";
import { backgroundValues, surfacesOf } from "./background-paint";
import { contrast, mix, parseColor, type Rgb } from "./color";
import type { Room } from "./home-model";
import { skyColors } from "./scenes";
import { TIMES } from "./time-of-day";
import { KINDS, STYLE_NAMES, STYLES, type StyleName, WARNING } from "./tokens";
import { readThemeColor } from "./theme-colors";
import type { HassEntityState } from "./types";

const entity = (id: string, state: string, attributes: object = {}): HassEntityState => ({
  entity_id: id,
  state,
  attributes: attributes as Record<string, unknown>,
});
const lamp = (rgb: unknown): HassEntityState => entity("light.a", "on", { rgb_color: rgb });
const heating = entity("climate.a", "heat");
const room = { color: "47, 122, 76" } as Room;

/** What lies behind a card at rest in `sky`: the page of every time, seen through its glass. */
const restingGlass = (mode: "light" | "dark"): Rgb[] => glass(mode, "surface");

/** The page of every time of `sky`, seen through the glass of a card at rest or of one that is on. */
function glass(mode: "light" | "dark", name: "surface" | "surface-on"): Rgb[] {
  const white = Number(/([\d.]+)\)$/.exec(STYLES.sky[mode][name])![1]) * 100;
  return TIMES.flatMap((time) => skyColors(mode, time)).map((page) =>
    mix([255, 255, 255], white, page),
  );
}

/** The declarations as an object. */
const read = (css: string): Record<string, string> =>
  Object.fromEntries(
    css
      .split(";")
      .filter((part) => part.trim())
      .map((part) => part.split(":").map((text) => text.trim()) as [string, string]),
  );

describe("deviceColor", () => {
  it("takes a lamp's own light, or a warm one", () => {
    expect(deviceColor(lamp([181, 140, 255]), "lamplight", "dark")).toBe("181, 140, 255");
    expect(deviceColor(lamp(null), "sky", "light")).toBe("#ffc05c");
    expect(deviceColor(lamp(["a", 1]), "sky", "light")).toBe("#ffc05c");
  });

  it("takes the room in the style rooms, and the kind without one", () => {
    expect(deviceColor(lamp([1, 2, 3]), "rooms", "light", room)).toBe("47, 122, 76");
    expect(deviceColor(heating, "rooms", "light")).toBe("#9c523b");
    expect(deviceColor(heating, "lamplight", "dark", room)).toBe("#cf9079");
  });

  it("warns of an open lock in every coloured style", () => {
    for (const state of ["unlocked", "open", "jammed"])
      expect(deviceColor(entity("lock.a", state), "rooms", "light", room)).toBe(WARNING);
    expect(deviceColor(entity("lock.a", "locked"), "sky", "light")).toBe(KINDS.media.light);
  });

  it.each(["focus", "theme"] as const)("leaves %s to its accent", (style) => {
    expect(deviceColor(heating, style, "light", room)).toBeUndefined();
    expect(accentStyle("1, 2, 3", style, "light")).toBe("");
  });

  it("has a colour for a device that is missing", () => {
    expect(deviceColor(undefined, "lamplight", "light")).toBe(KINDS.media.light);
  });
});

describe("accentStyle", () => {
  const colors = [
    "#ffffff",
    "#0000ff",
    "#ffff00",
    "#000000",
    "#ffc05c",
    ...Object.values(KINDS).flatMap(({ light, dark }) => [light, dark]),
  ];
  const cases = (["lamplight", "rooms", "sky"] as const).flatMap((style) =>
    (["light", "dark"] as const).map((mode) => [style, mode] as const),
  );

  it.each(cases)("keeps every colour legible in %s, %s", (style, mode) => {
    const ground = parseColor(GROUNDS[style][mode])!;
    for (const color of colors) {
      const values = read(accentStyle(color, style, mode));
      const of = (name: string) => parseColor(values[`--fh-${name}`]!)!;
      expect(contrast(of("accent-text"), ground), color).toBeGreaterThanOrEqual(4.5);
      expect(contrast(of("on-accent"), of("accent")), color).toBeGreaterThanOrEqual(4.5);
      for (const name of ["accent", "fill", "switch-on", "icon-on"])
        expect(contrast(of(name), ground), `${name} ${color}`).toBeGreaterThanOrEqual(3);
      expect(contrast(of("switch-knob"), of("switch-on")), color).toBeGreaterThanOrEqual(3);
    }
  });

  it("keeps icon and switch legible on resting glass in front of every sky", () => {
    for (const mode of ["light", "dark"] as const)
      for (const color of colors) {
        const accent = parseColor(read(accentStyle(color, "sky", mode))["--fh-accent"]!)!;
        for (const ground of restingGlass(mode))
          expect(contrast(accent, ground), `${color} on ${ground}`).toBeGreaterThanOrEqual(3);
      }
  });

  it("knows the least favourable card of `sky`", () => {
    const worst = (text: Rgb, grounds: Rgb[]): number =>
      Math.min(...grounds.map((ground) => contrast(text, ground)));
    for (const [mode, text, name] of [
      ["light", [0, 0, 0], "surface"],
      ["dark", [255, 255, 255], "surface-on"],
    ] as const)
      expect(contrast(text, parseColor(GROUNDS.sky[mode])!), mode).toBeCloseTo(
        worst(text, glass(mode, name)),
        1,
      );
  });

  it("sets nothing for something that is no colour", () => {
    expect(accentStyle("red; background: url(x)", "sky", "light")).toBe("");
  });
});

describe("warningStyle", () => {
  const warning = (style: StyleName, mode: "light" | "dark"): Rgb =>
    parseColor(read(warningStyle(style, mode))["--fh-warning-text"]!)!;

  // In `theme` it is one of the colours of the theme, see topic-colors.test.ts.
  const computed = STYLE_NAMES.filter((name) => name !== "theme");
  it.each(computed)("keeps the text of a warning legible on a card at rest in %s", (style) => {
    for (const mode of ["light", "dark"] as const) {
      const color = warning(style, mode);
      const values: Record<string, string> = STYLES[style][mode];
      const grounds = [parseColor(values["surface-solid"]!)!];
      if (style === "sky") grounds.push(...restingGlass(mode));
      else if (style !== "focus") grounds.push(parseColor(GROUNDS[style][mode])!);
      for (const ground of grounds)
        expect(contrast(color, ground), `${mode} on ${ground}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("is still a colour in front of a dark sky, not white", () => {
    const [red, green, blue] = warning("sky", "dark");
    expect(red - Math.max(green, blue)).toBeGreaterThan(30);
  });

  it("knows the lightest dark sky behind a card at rest", () => {
    const lightest = Math.min(
      ...restingGlass("dark").map((tone) => contrast([255, 255, 255], tone)),
    );
    expect(contrast([255, 255, 255], parseColor(SKY_AT_REST)!)).toBeCloseTo(lightest, 1);
  });
});

describe("in front of own colours", () => {
  const cases = (["lamplight", "rooms", "sky"] as const).flatMap((style) =>
    MODES.map((mode) => [style, mode] as const),
  );
  /** Each card at rest and each that is on, in front of the colours. */
  function cardsOver(colors: string[], style: StyleName, mode: "light" | "dark"): [Rgb, Rgb][] {
    const values = backgroundValues({ colors }, style, mode, {})!;
    const surfaces = surfacesOf(style, mode, {}, false);
    const rest = values.surface ? readThemeColor(values.surface)! : surfaces.rest;
    return pagesOf(values.background!).map((page) => {
      const [, atRest, on] = groundsOver(page, { ...surfaces, rest });
      return [atRest!, on!];
    });
  }

  const worst = (color: Rgb, grounds: Rgb[]): number =>
    Math.min(...grounds.map((ground) => contrast(color, ground)));

  it.each(cases)("keeps accents legible in %s, %s", (style, mode) => {
    for (const colors of [...NASTY, ...randomColors(40)]) {
      const backgrounds = { [style]: { colors } };
      const cards = cardsOver(colors, style, mode);
      for (const device of ["#ffc05c", "#9c523b", "#ffffff", "#000000"]) {
        const values = read(accentStyle(device, style, mode, backgrounds));
        for (const [name, ratio] of [
          ["accent", 3],
          ["accent-text", 4.5],
        ] as const)
          expect(
            worst(parseColor(values[`--fh-${name}`]!)!, cards.flat()),
            `${name} of ${device} in front of ${colors}`,
          ).toBeGreaterThanOrEqual(ratio);
      }
    }
  });

  const withWarning = STYLES_AND_MODES.filter(([style]) => style !== "theme");
  it.each(withWarning)("keeps a warning legible and a colour in %s, %s", (style, mode) => {
    const harmless = [["#ffffff"], ["#dfe8e4"], ["#101820"], ["#0d142e", "#1d4a5c"]];
    for (const colors of [...harmless, ...NASTY, ...randomColors(40)]) {
      const css = warningStyle(style, mode, { [style]: { colors } });
      const warning = parseColor(read(css)["--fh-warning-text"]!)!;
      const atRest = cardsOver(colors, style, mode).map(([rest]) => rest);
      expect(worst(warning, atRest), `${colors}`).toBeGreaterThanOrEqual(4.5);
      const [red, green, blue] = warning;
      expect(red - Math.max(green, blue), `${colors}: ${warning}`).toBeGreaterThan(30);
    }
  });

  it("keeps the warning of the dark sky as it is", () => {
    const backgrounds = { sky: { colors: ["#777777"] } };
    expect(warningStyle("sky", "dark", backgrounds)).toBe(warningStyle("sky", "dark"));
  });
});

describe("in front of a picture", () => {
  /** Each card at rest and each that is on, over a black and a white pixel under the veil. */
  function cardsOver(style: StyleName, mode: "light" | "dark", veil?: number): [Rgb, Rgb][] {
    const own = { image: "/local/a.jpg", veil };
    const values = backgroundValues(own, style, mode, {}, { url: "/local/a.jpg", ratio: 1 })!;
    const usual = surfacesOf(style, mode, {}, true);
    const rest = values.surface ? readThemeColor(values.surface)! : usual.rest;
    const { alpha } = readThemeColor(/rgba\([^)]*\)/.exec(values.background!)![0])!;
    return [
      [0, 0, 0],
      [255, 255, 255],
    ].map((pixel) => {
      const page = mix(usual.page, alpha * 100, pixel as unknown as Rgb);
      const [, atRest, on] = groundsOver(page, { ...usual, rest });
      return [atRest!, on!];
    });
  }
  const worst = (color: Rgb, grounds: Rgb[]): number =>
    Math.min(...grounds.map((ground) => contrast(color, ground)));

  // Until the picture is there the built-in background shows, so both count.
  const colored = STYLES_AND_MODES.filter(([style]) => style !== "focus" && style !== "theme");
  it.each(colored)("keeps accents legible in %s, %s", (style, mode) => {
    const builtIn = parseColor(GROUNDS[style as keyof typeof GROUNDS][mode])!;
    for (const veil of [undefined, 80]) {
      const grounds = [...cardsOver(style, mode, veil).flat(), builtIn];
      const backgrounds = { [style]: { evening: { image: "/local/a.jpg", veil } } };
      for (const device of ["#ffc05c", "#9c523b", "#ffffff", "#000000"]) {
        const values = read(accentStyle(device, style, mode, backgrounds));
        const of = (name: string): Rgb => parseColor(values[`--fh-${name}`]!)!;
        expect(worst(of("accent"), grounds), device).toBeGreaterThanOrEqual(3);
        expect(worst(of("accent-text"), grounds), device).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  const withWarning = STYLES_AND_MODES.filter(([style]) => style !== "theme");
  it.each(withWarning)("keeps a warning legible and a colour in %s, %s", (style, mode) => {
    const builtIn = style === "sky" ? restingGlass(mode) : [];
    for (const veil of [undefined, 80, 95]) {
      const css = warningStyle(style, mode, { [style]: { image: "/local/a.jpg", veil } });
      const warning = parseColor(read(css)["--fh-warning-text"]!)!;
      const atRest = cardsOver(style, mode, veil).map(([rest]) => rest);
      expect(worst(warning, [...atRest, ...builtIn]), `${veil}`).toBeGreaterThanOrEqual(4.5);
      const [red, green, blue] = warning;
      expect(red - Math.max(green, blue), `${veil}: ${warning}`).toBeGreaterThan(30);
    }
  });
});
