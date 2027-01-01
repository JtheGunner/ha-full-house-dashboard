import { describe, expect, it } from "vitest";
import { DOT_OPACITY } from "../components/moment-head";
import { BLACK, contrast, GRAPHIC_RATIO, mix, parseColor, toCss, WHITE, type Rgb } from "./color";
import {
  DISC,
  GLOW,
  PAGE,
  sceneBackground,
  sceneColors,
  SKY,
  sceneCss,
  SCENE_STYLES,
  skyColors,
} from "./scenes";
import { STYLES } from "./tokens";
import { TIMES } from "./time-of-day";

const MODES = ["light", "dark"] as const;
const LOOKS = MODES.flatMap((mode) => TIMES.map((time) => [mode, time] as const));

/** A see-through white of the style, on top of the ground. */
function over(css: string, ground: Rgb): Rgb {
  const alpha = Number(/^rgba\(255, 255, 255, ([\d.]+)\)$/.exec(css)![1]);
  return mix([255, 255, 255], alpha * 100, ground);
}

/** The declarations of one look, as the browser would find them. */
function rule(style: string, mode: string, time: string): Record<string, string> {
  const selector = `:root[data-fh-style="${style}"][data-fh-mode="${mode}"][data-fh-time="${time}"]`;
  const line = sceneCss()
    .split("\n")
    .find((text) => text.startsWith(`${selector} {`))!;
  return Object.fromEntries(
    [...line.matchAll(/(--fh-[a-z-]+): ((?:[^;"]|"[^"]*")*);/g)].map((match) => [
      match[1]!,
      match[2]!,
    ]),
  );
}

describe("the background of the page", () => {
  it.each(SCENE_STYLES)("has a picture of %s for every mode and time", (style) => {
    const all = MODES.flatMap((mode) =>
      TIMES.map((time) => {
        const values = rule(style, mode, time);
        expect(values["--fh-background"], `${mode} ${time}`).toContain("gradient(");
        // The bar of Home Assistant sits on the upper edge without a seam.
        expect(values["--fh-background"]).toContain(values["--fh-header"]);
        return values["--fh-background"];
      }),
    );
    expect(new Set(all).size).toBe(8);
  });

  it.each(SCENE_STYLES)("gives the bar the background of %s", (style) => {
    for (const mode of MODES)
      for (const time of TIMES) {
        const values = rule(style, mode, time);
        const picture = values["--fh-header-image"];
        expect(picture, `${mode} ${time}`).toBe("var(--fh-background)");
      }
  });

  it.each(SCENE_STYLES)("is the same for a preview of %s", (style) => {
    for (const [mode, time] of LOOKS)
      expect(sceneBackground(style, mode, time)).toBe(rule(style, mode, time)["--fh-background"]);
  });

  it.each(["focus", "theme"] as const)("is the plain page in %s", (style) => {
    expect(sceneBackground(style, "dark", "evening")).toBe(PAGE.dark);
    expect(sceneColors(style, "light", "day")).toEqual([PAGE.light]);
  });

  it.each(SCENE_STYLES)("tells the colours of %s, from the upper edge on", (style) => {
    for (const [mode, time] of LOOKS) {
      const values = rule(style, mode, time);
      const colors = sceneColors(style, mode, time);
      expect(colors[0]).toBe(values["--fh-header"]);
      for (const color of colors) expect(values["--fh-background"]).toContain(color);
    }
  });

  it("loads nothing from the internet", () => {
    expect(sceneCss()).not.toMatch(/https?:/);
  });

  it.each(LOOKS)("keeps text legible everywhere in the %s sky in the %s", (mode, time) => {
    const values: Record<string, string> = STYLES.sky[mode];
    const ink = parseColor(SKY[mode][time].text)!;
    const inkOn = parseColor(values["text-on"]!)!;
    for (const page of skyColors(mode, time))
      for (const [ground, text] of [
        [page, ink],
        [over(values.surface!, page), ink],
        [over(values["surface-on"]!, page), inkOn],
      ] as const) {
        expect(contrast(text, ground)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(mix(text, 88, ground), ground)).toBeGreaterThanOrEqual(4.5);
      }
  });

  it("draws neither sun nor waves", () => {
    expect(sceneCss()).not.toMatch(/--fh-sun|svg|url\(/);
  });

  it("has stars only at the very top and only in the evening and at night", () => {
    for (const [mode, time] of LOOKS) {
      const background = rule("sky", mode, time)["--fh-background"]!;
      const places = [...background.matchAll(/circle at \S+ ([\d.]+)%/g)];
      expect(places.length > 0).toBe(time === "evening" || time === "night");
      for (const [, top] of places) expect(Number(top)).toBeLessThanOrEqual(6);
    }
  });
});

it("keeps text on the page legible on every tone of lamplight and rooms", () => {
  for (const [style, scenes] of [
    ["lamplight", GLOW],
    ["rooms", DISC],
  ] as const)
    for (const mode of MODES) {
      const values: Record<string, string> = { ...STYLES[style].shared, ...STYLES[style][mode] };
      for (const name of ["text", "text-soft"])
        for (const tone of Object.values(scenes[mode]).flat())
          expect(
            contrast(parseColor(values[name]!)!, parseColor(tone)!),
            `${name} on ${tone} in ${style}`,
          ).toBeGreaterThanOrEqual(4.5);
    }
});

it("keeps the dots of the moment area visible on every page", () => {
  for (const mode of MODES) {
    const softOf = (style: "lamplight" | "rooms" | "focus"): Rgb => {
      const values: Record<string, string> = { ...STYLES[style].shared, ...STYLES[style][mode] };
      return parseColor(values["text-soft"]!)!;
    };
    const onTones = (["lamplight", "rooms"] as const).flatMap((style) =>
      Object.values((style === "rooms" ? DISC : GLOW)[mode])
        .flat()
        .map((tone) => [softOf(style), parseColor(tone)!] as const),
    );
    const onSky = TIMES.flatMap((time) => {
      const { text, tones } = SKY[mode][time];
      const grounds = tones.map((tone) => parseColor(tone)!);
      return grounds.map((ground) => [mix(parseColor(text)!, 88, ground), ground] as const);
    });
    const plain = [softOf("focus"), mode === "light" ? WHITE : BLACK] as const;
    for (const [soft, ground] of [...onTones, ...onSky, plain])
      expect(
        contrast(mix(soft, 100 * DOT_OPACITY, ground), ground),
        `${toCss(soft)} on ${toCss(ground)}, ${mode}`,
      ).toBeGreaterThanOrEqual(GRAPHIC_RATIO);
  }
});
