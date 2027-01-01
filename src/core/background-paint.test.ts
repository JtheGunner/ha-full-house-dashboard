import { describe, expect, it } from "vitest";
import {
  expectLegible,
  NASTY,
  pagesOf,
  randomColors,
  STYLES_AND_MODES,
} from "../../test/backgrounds";
import { DOT_OPACITY } from "../components/moment-head";
import type { Background, Backgrounds, ColorsBackground, PictureBackground } from "./background";
import { SKY_AT_REST } from "./accent";
import { groundsOver, minimumVeil } from "./background-legible";
import { backgroundValues, ownGrounds, type Picture, surfacesOf } from "./background-paint";
import {
  BLACK,
  contrast,
  GRAPHIC_RATIO,
  luminance,
  mix,
  parseColor,
  type Rgb,
  toCss,
  WHITE,
} from "./color";
import { readThemeColor } from "./theme-colors";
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
});

describe("backgroundValues for a picture", () => {
  const PICTURE: Picture = { url: "/local/a.jpg", ratio: 1.5 };
  const paintPicture = (
    own: PictureBackground,
    picture: Picture = PICTURE,
    style: StyleName = "lamplight",
    mode: "light" | "dark" = "light",
    values: Values = {},
  ): Values => backgroundValues(own, style, mode, values, picture)!;
  const veilOf = (background: string): number =>
    Math.round(
      100 * Number(/^linear-gradient\(rgba\(\d+, \d+, \d+, ([\d.]+)\)/.exec(background)![1]),
    );

  it("covers the page from the upper edge under a legible veil", () => {
    const { background, "background-size": size } = paintPicture(
      { image: "/local/a.jpg", veil: 10 },
      { url: "/x?a='b'", ratio: 1.5 },
    );
    expect(background).toMatch(
      /^linear-gradient\(rgba\(251, 251, 252, 0\.5\d\), .*\), url\("\/x\?a='b'"\)/,
    );
    expect(size).toBe("max(100%, 100dvh * 1.5) auto");
  });

  it("gives the page place and size, and the bar the images alone", () => {
    const values = paintPicture({ image: "/local/a.jpg", veil: 70 });
    const veil = "linear-gradient(rgba(251, 251, 252, 0.7), rgba(251, 251, 252, 0.7))";
    expect(values["header-image"]).toBe(`${veil}, url("/local/a.jpg")`);
    expect(values.background).toBe(
      `${veil}, url("/local/a.jpg") center top / max(100%, 100dvh * 1.5) auto no-repeat, #fbfbfc`,
    );
    expect([values.header, values["header-shadow"]]).toEqual(["#fbfbfc", "none"]);
  });

  it("takes a stronger veil as it is, and the minimum in place of a weaker one or none", () => {
    const at = (veil?: number): number =>
      veilOf(paintPicture({ image: "/local/a.jpg", veil }).background!);
    const minimum = minimumVeil(surfacesOf("lamplight", "light", {}, true));
    expect([at(), at(0), at(80), at(100)]).toEqual([minimum, minimum, 80, 100]);
  });

  it("lets no address leave its quotes", () => {
    const url = '/local/a "b" (c)\\d\n\r\f), red.jpg';
    const written = /url\("(.*)"\) center/s.exec(
      paintPicture({ image: "/a" }, { url, ratio: 1 }).background!,
    )![1]!;
    expect(written).not.toMatch(/["()\s](?<!\\[\da-f]+ )/);
    const read = written.replace(/\\([\da-f]+) /g, (_, code: string) =>
      String.fromCodePoint(Number.parseInt(code, 16)),
    );
    expect(read).toBe(url);
  });

  it("has nothing while the picture is not there yet", () => {
    const own = { image: "/local/a.jpg" };
    expect(backgroundValues(own, "sky", "light", {})).toBeUndefined();
  });

  it.each(STYLES_AND_MODES)(
    "keeps text legible on black and white pixels in %s, %s",
    (style, mode) => {
      const values = paintPicture({ image: "/local/a.jpg" }, PICTURE, style, mode);
      const usual = surfacesOf(style, mode, {}, true);
      const surfaces = {
        ...usual,
        rest: values.surface ? readThemeColor(values.surface)! : usual.rest,
        on: values["surface-on"] ? readThemeColor(values["surface-on"])! : usual.on,
        text: parseColor(values.text!)!,
      };
      for (const pixel of [BLACK, WHITE])
        expectLegible(mix(surfaces.page, veilOf(values.background!), pixel), surfaces);
    },
  );

  // `theme` has the values of `focus` here; with a theme its colours decide.
  it.each([
    ["lamplight", "light", 56],
    ["lamplight", "dark", 66],
    ["rooms", "light", 56],
    ["rooms", "dark", 66],
    ["sky", "light", 56],
    ["sky", "dark", 63],
    ["focus", "light", 56],
    ["focus", "dark", 66],
  ] as const)("needs in %s, %s a veil of %i %%, as the documents say", (style, mode, veil) => {
    expect(minimumVeil(surfacesOf(style, mode, {}, true))).toBe(veil);
  });

  it("takes the page colour for the glass of sky, and a solid card for one that is on", () => {
    const [light, dark] = (["light", "dark"] as const).map((mode) =>
      paintPicture({ image: "/local/a.jpg" }, PICTURE, "sky", mode),
    );
    expect(light).toMatchObject({ surface: "rgba(251, 251, 252, 0.54)", "surface-on": "#ffffff" });
    expect(dark!["surface-on"]).toBe("#2a2f37");
    expect(dark!.surface).toMatch(/^rgba\(16, 18, 21, 0\.\d+\)$/);
    for (const [style, mode] of STYLES_AND_MODES)
      if (style !== "sky") {
        const values = paintPicture({ image: "/local/a.jpg" }, PICTURE, style, mode);
        expect(values, `${style} ${mode}`).not.toHaveProperty("surface");
        expect(values, `${style} ${mode}`).not.toHaveProperty("surface-on");
      }
  });

  it("makes the glass of the dark sky as dense as a warning needs, not the veil", () => {
    const { background, surface } = paintPicture({ image: "/a.jpg" }, PICTURE, "sky", "dark");
    const surfaces = surfacesOf("sky", "dark", {}, true);
    expect(veilOf(background!)).toBe(minimumVeil(surfaces));
    const page = mix(surfaces.page, veilOf(background!), WHITE);
    const [, rest] = groundsOver(page, { ...surfaces, rest: readThemeColor(surface!)! });
    expect(luminance(rest!)).toBeLessThanOrEqual(luminance(parseColor(SKY_AT_REST)!));
  });

  it("makes an own accent legible in front of the picture", () => {
    const values = paintPicture({ image: "/a.jpg" }, PICTURE, "focus", "light", {
      "accent-base": "#ff8800",
    });
    const page = parseColor("#fbfbfc")!;
    for (const pixel of [BLACK, WHITE]) {
      const ground = mix(page, veilOf(values.background!), pixel);
      expect(contrast(parseColor(values["accent-text"]!)!, ground)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(parseColor(values.accent!)!, ground)).toBeGreaterThanOrEqual(3);
    }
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
  });

  it("has none where the block has a mistake", () => {
    const backgrounds = { sky: { image: "media-source://camera/camera.door" } };
    expect(ownGrounds(backgrounds, "sky", "dark")).toBeUndefined();
  });

  it("knows a picture before it is loaded, and a stronger veil", () => {
    const at = (veil: number) =>
      ownGrounds({ rooms: { image: "/local/a.jpg", veil } }, "rooms", "light")!;
    expect(luminance(at(90).rest)).toBeGreaterThan(luminance(at(0).rest));
    expect(at(0).on).toEqual(WHITE);
  });

  it("takes the least favourable time, so that no accent changes with the hour", () => {
    const evening = { colors: ["#999"] };
    const grounds = (sky: Backgrounds["sky"]) => ownGrounds({ sky }, "sky", "light");
    expect(grounds({ morning: { colors: ["#fff"] }, evening })).toEqual(grounds(evening));
  });
});

describe("the dots of the moment area", () => {
  /** They have the soft colour of text, let some of the page through and lie on no card. */
  const expectVisible = (values: Values, pages: Rgb[]): void => {
    const text = parseColor(values.text!)!;
    const percent = Number(/ (\d+)%/.exec(values["text-soft"]!)?.[1] ?? 100);
    for (const page of pages)
      expect(
        contrast(mix(text, percent * DOT_OPACITY, page), page),
        `${values["text-soft"]} on ${toCss(page)}`,
      ).toBeGreaterThanOrEqual(GRAPHIC_RATIO);
  };

  it.each(STYLES_AND_MODES)("stay visible on any own colours in %s, %s", (style, mode) => {
    for (const colors of [...NASTY, ...randomColors(200)]) {
      const values = backgroundValues({ colors }, style, mode, {})!;
      expectVisible(values, pagesOf(values.background!));
    }
  });

  it.each(STYLES_AND_MODES)("stay visible on any own picture in %s, %s", (style, mode) => {
    const picture: Picture = { url: "/local/a.jpg", ratio: 1.5 };
    const values = backgroundValues({ image: picture.url }, style, mode, {}, picture)!;
    const surfaces = surfacesOf(style, mode, {}, true);
    const veil = minimumVeil(surfaces);
    expectVisible(
      values,
      [BLACK, WHITE].map((pixel) => mix(surfaces.page, veil, pixel)),
    );
  });
});
