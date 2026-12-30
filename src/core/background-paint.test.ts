import { describe, expect, it } from "vitest";
import { STYLES_AND_MODES } from "../../test/backgrounds";
import type { Background, Backgrounds, ColorsBackground } from "./background";
import { backgroundValues, ownGrounds, surfacesOf } from "./background-paint";
import { contrast, luminance, parseColor } from "./color";
import type { StyleName } from "./tokens";

type Values = Record<string, string>;

const paint = (own: Background, style: StyleName = "lamplight", values: Values = {}): Values =>
  backgroundValues(own, style, "light", values)!;

describe("backgroundValues", () => {
  it("writes a gradient, a circle and a plain area", () => {
    const at = (own: ColorsBackground): string => paint(own).background!;
    expect(at({ colors: ["#fff", "#eee"], angle: 90 })).toMatch(
      /^linear-gradient\(90deg, #\w{6} 0%, #\w{6} 100%\)$/,
    );
    expect(at({ colors: ["#fff", "#eee"] })).toMatch(/^linear-gradient\(180deg/);
    expect(at({ colors: ["#fff", "#eee"], shape: "radial" })).toMatch(
      /^radial-gradient\(circle at center/,
    );
    expect(at({ colors: ["#fff"] })).toMatch(/^linear-gradient\(180deg, (#\w{6}) 0%, \1 100%\)$/);
  });

  it("ignores the angle of a circle, and the place of a single colour", () => {
    const circle: ColorsBackground = { colors: ["#fff", "#eee"], shape: "radial" };
    expect(paint({ ...circle, angle: 90 })).toEqual(paint(circle));
    expect(paint({ colors: ["#eee 40"] })).toEqual(paint({ colors: ["#eee"] }));
  });

  it("puts every colour at its place", () => {
    expect(paint({ colors: ["#fff 20", "#eee", "#ddd 70.5"] }).background).toBe(
      "linear-gradient(180deg, #ffffff 20%, #eeeeee 50%, #dddddd 70.5%)",
    );
  });

  it.each(STYLES_AND_MODES)("runs on behind the bar without a shadow in %s, %s", (style, mode) => {
    const values = backgroundValues({ colors: ["#dfe8e4"] }, style, mode, {})!;
    expect(values["header-image"]).toBe("var(--fh-background)");
    expect(values["header-shadow"]).toBe("none");
    expect(values.background).toContain(values.header);
  });

  it("writes in the neutral colour of the mode, also in sky", () => {
    const own = { colors: ["#eee"] };
    expect(paint(own, "sky").text).toBe("#15181c");
    expect(backgroundValues(own, "sky", "dark", {})!.text).toBe("#ffffff");
    expect(paint(own, "sky")["text-soft"]).toBe(
      "color-mix(in srgb, var(--fh-text) 88%, transparent)",
    );
  });

  it("makes the glass at rest denser only in the dark sky", () => {
    const loud = { colors: ["#ff0000", "#00ff00"] };
    expect(backgroundValues(loud, "sky", "dark", {})!.surface).toMatch(
      /^rgba\(\d+, \d+, \d+, 0\.\d+\)$/,
    );
    for (const [style, mode] of STYLES_AND_MODES)
      if (style !== "sky" || mode === "light")
        expect(backgroundValues(loud, style, mode, {}), `${style} ${mode}`).not.toHaveProperty(
          "surface",
        );
    expect(backgroundValues({ colors: ["#0d142e"] }, "sky", "dark", {})).not.toHaveProperty(
      "surface",
    );
  });

  it("leaves the built-in accent alone and makes an own one legible on the page", () => {
    const own = { colors: ["#999999"] };
    expect(paint(own, "focus")).not.toHaveProperty("accent-text");
    const values = paint(own, "focus", { "accent-base": "#ff8800" });
    const page = parseColor(values.header!)!;
    expect(contrast(parseColor(values["accent-text"]!)!, page)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(parseColor(values["switch-on"]!)!, page)).toBeGreaterThanOrEqual(3);
    expect(values["accent-base"]).toBe("#ff8800");
  });

  it("has nothing for a picture that is not there yet", () => {
    expect(backgroundValues({ image: "/local/a.jpg" }, "sky", "light", {})).toBeUndefined();
  });
});

describe("surfacesOf", () => {
  it("takes page, text and cards of a theme before those of the style", () => {
    const values = {
      background: "#1a1b26",
      text: "#c0caf5",
      surface: "#24283b",
      "accent-base": "#7aa2f7",
      "text-on": "#15181c",
    };
    expect(surfacesOf("theme", "dark", values, false)).toEqual({
      page: parseColor("#1a1b26"),
      text: parseColor("#c0caf5"),
      textOn: parseColor("#15181c"),
      rest: { color: parseColor("#24283b"), alpha: 1 },
      on: { color: parseColor("#7aa2f7"), alpha: 1 },
    });
  });

  it("moves a text that is not legible on its plain page towards black or white", () => {
    const { text } = surfacesOf(
      "theme",
      "light",
      { background: "#777777", surface: "#777777", text: "#888888" },
      false,
    );
    expect(contrast(text, parseColor("#777777")!)).toBeGreaterThanOrEqual(4.5);
    expect(luminance(text)).toBeLessThan(luminance(parseColor("#777777")!));
  });
});

describe("ownGrounds", () => {
  it("has none without own colours in the style", () => {
    expect(ownGrounds(undefined, "sky", "dark")).toBeUndefined();
    expect(ownGrounds({ rooms: { colors: ["#eee"] } }, "sky", "dark")).toBeUndefined();
    expect(ownGrounds({ sky: { image: "/local/a.jpg" } }, "sky", "dark")).toBeUndefined();
  });

  it("takes the least favourable time, so that no accent changes with the hour", () => {
    const evening = { colors: ["#999"] };
    const grounds = (sky: Backgrounds["sky"]) => ownGrounds({ sky }, "sky", "light");
    expect(grounds({ morning: { colors: ["#fff"] }, evening })).toEqual(grounds(evening));
  });
});
