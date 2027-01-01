import { describe, expect, it } from "vitest";
import { DOT_OPACITY } from "../components/moment-head";
import { BLACK, contrast, GRAPHIC_RATIO, mix, parseColor, toCss, WHITE, type Rgb } from "./color";
import { DISC, GLOW, HILLS_COVER, SKY, sceneCss, SCENE_STYLES } from "./scenes";
import { STYLES } from "./tokens";
import { TIMES } from "./time-of-day";

const MODES = ["light", "dark"] as const;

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

  it.each(SCENE_STYLES)("gives the bar all of %s but the ground", (style) => {
    for (const mode of MODES)
      for (const time of TIMES) {
        const values = rule(style, mode, time);
        const background = values["--fh-background"]!;
        const picture = values["--fh-header-image"]!.replace("var(--fh-background)", background);
        expect(background.endsWith(picture), `${mode} ${time}`).toBe(true);
        // One size counts for all layers there, so none may have a place or a size of its own.
        expect(picture).not.toMatch(/url\(|no-repeat/);
      }
  });

  it("loads nothing from the internet", () => {
    expect(sceneCss().replaceAll("http://www.w3.org/2000/svg", "")).not.toMatch(/https?:/);
  });

  it.each(MODES.flatMap((mode) => TIMES.map((time) => [mode, time] as const)))(
    "keeps text on the %s sky in the %s legible",
    (mode, time) => {
      const { text, tones, hills } = SKY[mode][time];
      const ink = parseColor(text)!;
      const grounds = tones.map((tone) => parseColor(tone)!);
      grounds.push(mix(parseColor(hills)!, HILLS_COVER, grounds.at(-1)!));
      for (const ground of grounds) {
        const soft: Rgb = mix(ink, 88, ground);
        expect(contrast(ink, ground)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(soft, ground)).toBeGreaterThanOrEqual(4.5);
      }
    },
  );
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
