import { describe, expect, it } from "vitest";
import { MODES, NASTY, pagesOf, randomColors } from "../../test/backgrounds";
import type { Backgrounds } from "./background";
import { groundsOver, type Layer, type Surfaces } from "./background-legible";
import { BLACK, contrast, mix, parseColor, type Rgb, WHITE } from "./color";
import { MARK_PERCENT, roomStyle } from "./room-look";
import { RoomCard } from "../cards/room-card";
import { backgroundValues, surfacesOf } from "./background-paint";
import { skyColors } from "./scenes";
import { readThemeColor } from "./theme-colors";
import { TIMES } from "./time-of-day";
import { type Mode, ROOM_COLORS, type StyleName, STYLES } from "./tokens";

const value = (css: string, name: string): string =>
  new RegExp(`--fh-${name}: ([^;]+);`).exec(css)?.[1] ?? "";
const colorsIn = (css: string) => (css.match(/#[\da-f]{6}/g) ?? []).map((hex) => parseColor(hex)!);

describe("roomStyle", () => {
  const extremes = ["255, 255, 255", "0, 0, 0", "255, 255, 0", "0, 0, 255"];
  const cases = (["light", "dark"] as const).flatMap((mode) =>
    [false, true].map((isLit) => [mode, isLit] as const),
  );

  it.each(cases)("keeps text and icon legible on every colour, %s, lit: %s", (mode, isLit) => {
    for (const color of [...ROOM_COLORS, ...extremes]) {
      const css = roomStyle({ color, style: "rooms", mode, isLit, lamps: [] });
      const suffix = isLit ? "-on" : "";
      const grounds = colorsIn(value(css, `surface${suffix}`));
      expect(grounds.length).toBe(isLit ? 2 : 1);
      for (const ground of grounds) {
        for (const text of ["text", "text-soft"])
          expect(
            contrast(parseColor(value(css, text + suffix))!, ground),
            `${text} ${color}`,
          ).toBeGreaterThanOrEqual(4.5);
        expect(
          contrast(parseColor(value(css, isLit ? "icon-on" : "icon-rest"))!, ground),
          color,
        ).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it.each(
    (["lamplight", "rooms"] as const).flatMap((style) =>
      cases.map(([mode, isLit]) => [style, mode, isLit] as const),
    ),
  )("keeps an icon legible on a disc in its colour, %s, %s, lit: %s", (style, mode, isLit) => {
    for (const color of [...ROOM_COLORS, ...extremes]) {
      const lamps = isLit ? [{ color, brightness: 100 }] : [];
      const css = roomStyle({ color, style, mode, isLit, lamps });
      const [icon, disc] = ["on-icon", isLit ? "icon-on" : "icon-rest"].map((name) =>
        parseColor(value(css, name)),
      );
      expect(contrast(icon!, disc!), color).toBeGreaterThanOrEqual(3);
    }
  });

  it("colours only the icon of a dark room in lamplight, and lights the others", () => {
    const common = { color: ROOM_COLORS[0]!, style: "lamplight", mode: "light" } as const;
    const dark = roomStyle({ ...common, isLit: false, lamps: [undefined] });
    expect(value(dark, "icon-rest")).toMatch(/^#/);
    expect(dark).not.toContain("--fh-surface");
    const lamps = [{ color: "#ffc05c", brightness: 50 }];
    expect(value(roomStyle({ ...common, isLit: true, lamps }), "surface-on")).toContain("radial");
  });

  it("keeps the icon of a dark room legible on its tile, which hides any own background", () => {
    // The tile has the solid surface; only cards of devices step back to the see-through one.
    expect(String(RoomCard.styles)).toContain("background: var(--fh-surface);");
    expect(String(RoomCard.styles)).not.toContain("surface-rest");
    for (const mode of ["light", "dark"] as const) {
      const own = backgroundValues({ colors: ["#ff0000", "#777777"] }, "lamplight", mode, {})!;
      expect(own).not.toHaveProperty("surface");
      const tile = parseColor((STYLES.lamplight[mode] as Record<string, string>).surface!)!;
      for (const color of [...ROOM_COLORS, "#ffc05c"]) {
        const css = roomStyle({ color, style: "lamplight", mode, isLit: false, lamps: [] });
        const icon = parseColor(value(css, "icon-rest"))!;
        expect(contrast(icon, tile), `${color}, ${mode}`).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("lights a room in the colour of the theme, but only in lamplight", () => {
    const lamps = [{ color: "#ffc05c", brightness: 50 }];
    const common = { color: ROOM_COLORS[0]!, mode: "dark", isLit: true, lamps } as const;
    const themeColor = [0, 154, 199] as const;
    const [byLamps, byTheme] = [undefined, themeColor].map((themeColor) =>
      roomStyle({ ...common, style: "lamplight", themeColor }),
    );
    expect(value(byTheme!, "surface-on")).not.toBe(value(byLamps!, "surface-on"));
    expect(value(byTheme!, "text-on")).toBe("#15181c");
    for (const style of ["rooms", "sky", "focus"] as const)
      expect(roomStyle({ ...common, style, themeColor })).toBe(roomStyle({ ...common, style }));
  });

  describe("while somebody is there without a light", () => {
    const occupied = (
      style: StyleName,
      mode: Mode,
      color: string,
      backgrounds?: Backgrounds,
    ): string =>
      roomStyle({ color, style, mode, isLit: false, isOccupied: true, lamps: [], backgrounds });
    /** The tile on each of these surfaces, which shine through only in `sky`. */
    const tilesOf = (css: string, surfaces: Rgb[]): Rgb[] => {
      const surface = value(css, "surface-occupied");
      const [, tint, percent] = /^color-mix\(in srgb, (#\w{6}) (\d+)%, var\(--fh-surface\)\)$/.exec(
        surface,
      ) ?? [undefined, surface, "100"];
      return surfaces.map((ground) => mix(parseColor(tint!)!, Number(percent), ground));
    };
    const tokenOf = (style: StyleName, mode: Mode, name: string): string =>
      (STYLES[style][mode] as Record<string, string>)[name]!;

    function expectLegible(css: string, tiles: Rgb[], style: StyleName, mode: Mode, name: string) {
      const token = (key: string): string => value(css, key) || tokenOf(style, mode, key);
      const isGlass = style === "sky";
      const text = parseColor(token("text").replace(/^#fff$/, "#ffffff"))!;
      const icon = parseColor(value(css, "icon-rest"))!;
      const disc = parseColor(value(css, "on-icon"))!;
      for (const tile of tiles) {
        const soft = isGlass ? mix(text, 88, tile) : parseColor(token("text-soft"))!;
        const control = isGlass ? mix(text, 14, tile) : parseColor(token("control"))!;
        const quiet = isGlass ? mix(text, 88, control) : soft;
        if (style === "rooms") {
          const mark = mix(icon, MARK_PERCENT, tile);
          expect(contrast(text, mark), `text on the mark, ${name}`).toBeGreaterThanOrEqual(4.5);
          expect(contrast(soft, mark), `soft text on the mark, ${name}`).toBeGreaterThanOrEqual(
            4.5,
          );
        }
        expect(contrast(text, tile), `text, ${name}`).toBeGreaterThanOrEqual(4.5);
        expect(contrast(soft, tile), `soft text, ${name}`).toBeGreaterThanOrEqual(4.5);
        expect(contrast(icon, tile), `icon, ${name}`).toBeGreaterThanOrEqual(3);
        expect(contrast(quiet, control), `button, ${name}`).toBeGreaterThanOrEqual(3);
      }
      expect(contrast(disc, icon), `icon on its disc, ${name}`).toBeGreaterThanOrEqual(3);
    }

    it.each(MODES)("keeps lamplight and rooms legible on every colour, %s", (mode) => {
      for (const style of ["lamplight", "rooms"] as const)
        for (const color of [...ROOM_COLORS, ...extremes]) {
          const css = occupied(style, mode, color);
          const surface = parseColor(tokenOf(style, mode, "surface").replace("#fff", "#ffffff"))!;
          expectLegible(css, tilesOf(css, [surface]), style, mode, `${style}, ${color}`);
        }
    });

    it.each(MODES)("keeps sky legible at every time of day, %s", (mode) => {
      const surfaces = surfacesOf("sky", mode, {}, false);
      const cards = TIMES.flatMap((time) => skyColors(mode, time)).map(
        (page) => groundsOver(page, surfaces)[1]!,
      );
      for (const color of [...ROOM_COLORS, ...extremes]) {
        const css = occupied("sky", mode, color);
        expectLegible(css, tilesOf(css, cards), "sky", mode, color);
      }
    });

    it.each(MODES)("keeps sky legible in front of own colours, %s", (mode) => {
      for (const colors of [...NASTY, ...randomColors(20)]) {
        const values = backgroundValues({ colors }, "sky", mode, {})!;
        const usual = surfacesOf("sky", mode, {}, false);
        const glass = values.surface ? readThemeColor(values.surface)! : usual.rest;
        const cards = pagesOf(values.background!).map(
          (page) => groundsOver(page, { ...usual, rest: glass })[1]!,
        );
        for (const color of [...ROOM_COLORS, ...extremes]) {
          const css = occupied("sky", mode, color, { sky: { colors } });
          expectLegible(css, tilesOf(css, cards), "sky", mode, `${color} on ${colors.join(" ")}`);
        }
      }
    });

    it.each(MODES)("keeps sky legible in front of a picture, %s", (mode) => {
      const own = { image: "/local/beach.jpg" };
      const values = backgroundValues(own, "sky", mode, {}, { url: own.image, ratio: 1 })!;
      const veil = Number(/rgba\(\d+, \d+, \d+, ([\d.]+)\)/.exec(values.background!)![1]);
      const surfaces = surfacesOf("sky", mode, {}, true);
      const rest = readThemeColor(values.surface!)!;
      const cards = [BLACK, WHITE].map(
        (pixel) => groundsOver(mix(surfaces.page, veil * 100, pixel), { ...surfaces, rest })[1]!,
      );
      for (const color of [...ROOM_COLORS, ...extremes]) {
        const css = occupied("sky", mode, color, { sky: own });
        expectLegible(css, tilesOf(css, cards), "sky", mode, color);
      }
    });

    it.each(MODES)("is stronger than at rest and weaker than with a light in rooms, %s", (mode) => {
      const base = parseColor(mode === "light" ? "#ffffff" : "#191c20")!;
      const distance = (color: Rgb): number =>
        Math.hypot(...color.map((channel, index) => channel - base[index]!));
      for (const color of ROOM_COLORS) {
        const common = { color, style: "rooms" as const, mode, lamps: [] };
        const rest = roomStyle({ ...common, isLit: false });
        const lit = roomStyle({ ...common, isLit: true });
        const [atRest] = colorsIn(value(rest, "surface")).map(distance);
        const [there] = colorsIn(value(occupied("rooms", mode, color), "surface-occupied")).map(
          distance,
        );
        expect(there!, color).toBeGreaterThan(atRest! * 1.2);
        for (const on of colorsIn(value(lit, "surface-on")).map(distance))
          expect(there!, color).toBeLessThan(on * 0.9);
      }
    });

    it("has the colour of the room, in every style that has one", () => {
      for (const style of ["lamplight", "rooms", "sky"] as const)
        for (const mode of MODES) {
          const all = ROOM_COLORS.map((color) => occupied(style, mode, color));
          for (const name of ["surface-occupied", "icon-rest"])
            expect(new Set(all.map((css) => value(css, name))).size).toBe(ROOM_COLORS.length);
        }
    });

    it("counts the mark of the tile as strong as it is", () => {
      const css = String(RoomCard.styles).replace(/\s+/g, " ");
      expect(css).toContain(`.surface.occupied .mark { opacity: ${MARK_PERCENT / 100}; }`);
    });

    it("looks as always with a light", () => {
      for (const style of ["lamplight", "rooms", "sky"] as const) {
        const lamps = [{ color: "#ffc05c", brightness: 50 }];
        const common = {
          color: ROOM_COLORS[0]!,
          style,
          mode: "light",
          isLit: true,
          lamps,
        } as const;
        expect(roomStyle({ ...common, isOccupied: true })).toBe(roomStyle(common));
      }
    });
  });

  it("leaves focus and theme as they are", () => {
    for (const style of ["focus", "theme"] as const)
      expect(roomStyle({ color: "1, 2, 3", style, mode: "dark", isLit: true, lamps: [] })).toBe("");
  });

  describe("in sky", () => {
    const lit = (mode: Mode, color: string, backgrounds?: Backgrounds): string =>
      roomStyle({ color, style: "sky", mode, isLit: true, lamps: [], backgrounds });
    /** The stops of the glow, from its middle to its edge. */
    const stopsOf = (css: string): Layer[] =>
      [...value(css, "glow").matchAll(/rgba\((\d+, \d+, \d+), ([\d.]+)\)/g)].map((match) => ({
        color: parseColor(match[1]!)!,
        alpha: Number(match[2]),
      }));
    /** Every colour the tile has on this page, from the middle of the glow to its edge. */
    const groundsOn = (page: Rgb, css: string, surfaces: Surfaces): Rgb[] => {
      const card = groundsOver(page, surfaces)[2]!;
      const [{ color, alpha }] = stopsOf(css) as [Layer];
      return Array.from({ length: 11 }, (_, step) => mix(color, 10 * alpha * step, card));
    };
    function expectLegibleTile(css: string, grounds: Rgb[], mode: Mode, name: string): void {
      const text = surfacesOf("sky", mode, {}, false).textOn;
      const [, soft, share] = /rgba\((\d+, \d+, \d+), ([\d.]+)\)/.exec(value(css, "text-soft-on"))!;
      const icon = parseColor(value(css, "icon-on"))!;
      const quiet = (ground: Rgb): Rgb => mix(parseColor(soft!)!, 100 * Number(share), ground);
      const lowest = (colorOn: (ground: Rgb) => Rgb): number =>
        Math.min(...grounds.map((ground) => contrast(colorOn(ground), ground)));
      expect(
        lowest(() => text),
        `text, ${name}`,
      ).toBeGreaterThanOrEqual(4.5);
      expect(lowest(quiet), `soft text, ${name}`).toBeGreaterThanOrEqual(4.5);
      expect(
        lowest(() => icon),
        `icon, ${name}`,
      ).toBeGreaterThanOrEqual(3);
      const onIcon = parseColor(value(css, "on-icon"))!;
      expect(contrast(onIcon, icon), `icon on its disc, ${name}`).toBeGreaterThanOrEqual(3);
    }

    it.each(MODES)("keeps a lit room legible at every time of day, %s", (mode) => {
      const surfaces = surfacesOf("sky", mode, {}, false);
      for (const color of [...ROOM_COLORS, ...extremes]) {
        const css = lit(mode, color);
        for (const time of TIMES) {
          const grounds = skyColors(mode, time).flatMap((page) => groundsOn(page, css, surfaces));
          expectLegibleTile(css, grounds, mode, `${color}, ${time}`);
        }
      }
    });

    it.each(MODES)("keeps a lit room legible in front of own colours, %s", (mode) => {
      for (const colors of [...NASTY, ...randomColors(20)]) {
        const own = { colors };
        const values = backgroundValues(own, "sky", mode, {})!;
        const surfaces = surfacesOf("sky", mode, {}, false);
        for (const color of [...ROOM_COLORS, ...extremes]) {
          const css = lit(mode, color, { sky: own });
          const grounds = pagesOf(values.background!).flatMap((page) =>
            groundsOn(page, css, surfaces),
          );
          expectLegibleTile(css, grounds, mode, `${color} on ${colors.join(" ")}`);
        }
      }
    });

    it.each(MODES)("keeps a lit room legible in front of a picture, %s", (mode) => {
      const surfaces = surfacesOf("sky", mode, {}, true);
      for (const color of [...ROOM_COLORS, ...extremes]) {
        const css = lit(mode, color, { sky: { image: "/local/beach.jpg" } });
        expectLegibleTile(css, groundsOn(BLACK, css, surfaces), mode, color);
      }
    });

    it.each(MODES)("glows in the colour of the room, %s", (mode) => {
      const shown = ROOM_COLORS.map((color) => {
        const css = lit(mode, color);
        const [middle, , edge] = stopsOf(css);
        expect(middle!.color).toEqual(parseColor(color));
        expect(middle!.alpha, color).toBeGreaterThanOrEqual(mode === "light" ? 0.2 : 0.4);
        expect(edge!.alpha).toBe(0);
        // The surface is that of the page, so that an own background can still change it.
        expect(css).not.toContain("--fh-surface");
        return value(css, "icon-on");
      });
      expect(new Set(shown).size).toBe(ROOM_COLORS.length);
    });

    it("gives a room at rest no colour", () => {
      for (const mode of MODES)
        expect(
          roomStyle({ color: ROOM_COLORS[0]!, style: "sky", mode, isLit: false, lamps: [] }),
        ).toBe("");
    });
  });
});
