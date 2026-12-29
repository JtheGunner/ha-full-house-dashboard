import { describe, expect, it } from "vitest";
import { contrast, mix, parseColor, type Rgb } from "./color";
import { SKY, sceneCss, SCENE_STYLES } from "./scenes";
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

  it("loads nothing from the internet", () => {
    expect(sceneCss().replaceAll("http://www.w3.org/2000/svg", "")).not.toMatch(/https?:/);
  });

  it.each(MODES.flatMap((mode) => TIMES.map((time) => [mode, time] as const)))(
    "keeps text on the %s sky in the %s legible",
    (mode, time) => {
      const { text, tones, hills } = SKY[mode][time];
      const ink = parseColor(text)!;
      const grounds = tones.map((tone) => parseColor(tone)!);
      grounds.push(mix(parseColor(hills)!, 80, grounds.at(-1)!));
      for (const ground of grounds) {
        const soft: Rgb = mix(ink, 88, ground);
        expect(contrast(ink, ground)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(soft, ground)).toBeGreaterThanOrEqual(4.5);
      }
    },
  );
});

it("keeps the light around the sun below the bar at the top, which would cut it off", () => {
  const css = sceneCss();
  const reach = Number(/calc\(var\(--fh-size-sun\) \* ([\d.]+)\)/.exec(css)![1]);
  const places = [
    ...css.matchAll(/--fh-size-sun: (\d+)px; --fh-place-sun: calc\([^)]*\) (\d+)px/g),
  ];
  expect(places).toHaveLength(2);
  for (const [, size, top] of places) expect(Number(size) * reach).toBeLessThanOrEqual(Number(top));
});
