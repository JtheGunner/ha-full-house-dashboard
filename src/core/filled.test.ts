import { describe, expect, it } from "vitest";
import { contrast, parseColor, type Rgb } from "./color";
import { filledValues } from "./filled";

const LOUD = ["#ffffff", "#000000", "#ffff00", "#0000ff", "#ff0000", "#808080", "#12707a"];
const GROUNDS = {
  light: ["#fbfbfc", "#ffffff", "#f5f6f8", "#f1f3f5"],
  dark: ["#101215", "#191c20", "#15181b", "#262a30"],
} as const;
const color = (text: string | undefined): Rgb => parseColor(text!)!;

describe("filledValues", () => {
  it("fills a card with exactly the chosen colour", () => {
    expect(filledValues(color("#ffd400"), [color("#ffffff")], "light")["accent-base"]).toBe(
      "#ffd400",
    );
  });

  it("writes white where it is legible, and dark otherwise", () => {
    const textOn = (text: string) => filledValues(color(text), [color("#fff")], "light")["text-on"];
    expect(textOn("#12707a")).toBe("#ffffff");
    expect(textOn("#ffd400")).toBe("#15181c");
  });

  it.each(["light", "dark"] as const)("keeps every colour legible in %s", (mode) => {
    const grounds = GROUNDS[mode].map(color);
    for (const wanted of LOUD) {
      const values = filledValues(color(wanted), grounds, mode);
      const pair = (a: string, b: string) => contrast(color(values[a]), color(values[b]));
      expect(pair("text-on", "accent-base"), wanted).toBeGreaterThanOrEqual(4.5);
      expect(pair("text-soft-on", "accent-base"), wanted).toBeGreaterThanOrEqual(4.5);
      expect(pair("text-soft-on", "control-on"), wanted).toBeGreaterThanOrEqual(4.5);
      expect(pair("on-accent", "accent"), wanted).toBeGreaterThanOrEqual(4.5);
      expect(pair("switch-knob", "switch-on"), wanted).toBeGreaterThanOrEqual(3);
      for (const ground of grounds) {
        expect(contrast(color(values["accent-text"]), ground), wanted).toBeGreaterThanOrEqual(4.5);
        for (const name of ["accent", "fill", "switch-on", "icon-on"])
          expect(contrast(color(values[name]), ground), wanted).toBeGreaterThanOrEqual(3);
      }
    }
  });
});
