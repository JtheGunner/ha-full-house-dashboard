import { describe, expect, it } from "vitest";
import { contrast, parseColor } from "./color";
import { roomStyle } from "./room-look";
import { RoomCard } from "../cards/room-card";
import { backgroundValues } from "./background-paint";
import { ROOM_COLORS, STYLES } from "./tokens";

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

  it("leaves sky and focus as they are", () => {
    for (const style of ["sky", "focus"] as const)
      expect(roomStyle({ color: "1, 2, 3", style, mode: "dark", isLit: true, lamps: [] })).toBe("");
  });
});
