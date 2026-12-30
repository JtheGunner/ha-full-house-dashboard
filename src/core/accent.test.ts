import { describe, expect, it } from "vitest";
import {
  accentStyle,
  calendarColor,
  deviceColor,
  GROUNDS,
  SKY_AT_REST,
  warningStyle,
} from "./accent";
import { contrast, mix, parseColor, type Rgb } from "./color";
import type { Room } from "./home-model";
import { HILLS_COVER, SKY } from "./scenes";
import { KINDS, ROOM_COLORS, STYLE_NAMES, STYLES, type StyleName, WARNING } from "./tokens";
import type { HassEntityState } from "./types";

const entity = (id: string, state: string, attributes: object = {}): HassEntityState => ({
  entity_id: id,
  state,
  attributes: attributes as Record<string, unknown>,
});
const lamp = (rgb: unknown): HassEntityState => entity("light.a", "on", { rgb_color: rgb });
const heating = entity("climate.a", "heat");
const room = { color: "47, 122, 76" } as Room;

/** What lies behind a card at rest in `sky`: every tone and the hills, seen through its glass. */
const restingGlass = (mode: "light" | "dark"): Rgb[] => {
  const white = Number(/([\d.]+)\)$/.exec(STYLES.sky[mode].surface)![1]) * 100;
  return Object.values(SKY[mode]).flatMap(({ tones, hills }) => {
    const behind = tones.map((tone) => parseColor(tone)!);
    behind.push(mix(parseColor(hills)!, HILLS_COVER, behind.at(-1)!));
    return behind.map((tone) => mix([255, 255, 255], white, tone));
  });
};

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

  it("keeps icon and switch legible on resting glass in front of the hills", () => {
    for (const mode of ["light", "dark"] as const)
      for (const color of colors) {
        const accent = parseColor(read(accentStyle(color, "sky", mode))["--fh-accent"]!)!;
        for (const ground of restingGlass(mode))
          expect(contrast(accent, ground), `${color} on ${ground}`).toBeGreaterThanOrEqual(3);
      }
  });

  it("sets nothing for something that is no colour", () => {
    expect(accentStyle("red; background: url(x)", "sky", "light")).toBe("");
  });
});

describe("calendarColor", () => {
  it("is one for each calendar in turn, legible on a card at rest", () => {
    for (const style of ["lamplight", "rooms", "sky"] as const)
      for (const mode of ["light", "dark"] as const) {
        const colors = ROOM_COLORS.map((_, index) => calendarColor(index, style, mode)!);
        expect(new Set(colors).size, `${style} ${mode}`).toBe(ROOM_COLORS.length);
        expect(calendarColor(ROOM_COLORS.length, style, mode)).toBe(colors[0]);
        const values: Record<string, string> = STYLES[style][mode];
        const grounds = [parseColor(values["surface-solid"]!)!];
        if (style === "sky") grounds.push(...restingGlass(mode));
        for (const color of colors)
          for (const ground of grounds)
            expect(contrast(parseColor(color)!, ground), `${style} ${mode}`).toBeGreaterThanOrEqual(
              3,
            );
      }
  });

  it("is missing where a colour means that something is on", () => {
    expect(calendarColor(0, "focus", "light")).toBeUndefined();
    expect(calendarColor(0, "theme", "dark")).toBeUndefined();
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
