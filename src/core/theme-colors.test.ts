import { afterEach, describe, expect, it } from "vitest";
import { contrast, mix, parseColor, type Rgb } from "./color";
import { isOwnColor, readThemeColor, themeLook } from "./theme-colors";

const FALLBACK = {
  light: {
    background: "#fbfbfc",
    popup: "#f5f6f8",
    surface: "#fff",
    control: "#f1f3f5",
    text: "#15181c",
    "text-soft": "#626a74",
    line: "#eaecef",
    accent: "#12707a",
  },
  dark: {
    background: "#101215",
    popup: "#15181b",
    surface: "#191c20",
    control: "#262a30",
    text: "#f2f4f6",
    "text-soft": "#a0a8b2",
    line: "#23272c",
    accent: "#12707a",
  },
};
const LIGHT = {
  "primary-background-color": "#fafafa",
  "card-background-color": "#ffffff",
  "secondary-background-color": "#e5e5e5",
  "primary-text-color": "#212121",
  "secondary-text-color": "#727272",
  "divider-color": "rgba(0, 0, 0, 0.12)",
  "primary-color": "#009ac7",
};
const look = (theme: Record<string, string>, isDark = false) =>
  themeLook((name) => readThemeColor(theme[name] ?? ""), FALLBACK, isDark, {
    warning: "#be4a32",
    caution: "#c27b0a",
  });
const color = (text: string | undefined): Rgb => parseColor(text!)!;

describe("readThemeColor", () => {
  it("reads the usual notations", () => {
    expect(readThemeColor(" #abc ")).toEqual({ color: [170, 187, 204], alpha: 1 });
    expect(readThemeColor("#11223380")!.color).toEqual([17, 34, 51]);
    expect(readThemeColor("#11223380")!.alpha).toBeCloseTo(0.5, 2);
    expect(readThemeColor("rgb(1, 2, 3)")).toEqual({ color: [1, 2, 3], alpha: 1 });
    expect(readThemeColor("rgba(1,2,3,.25)")).toEqual({ color: [1, 2, 3], alpha: 0.25 });
    expect(readThemeColor("rgb(1 2 3 / 50%)")).toEqual({ color: [1, 2, 3], alpha: 0.5 });
    expect(readThemeColor("color(srgb 1 0.5 0 / 0.5)")).toEqual({
      color: [255, 128, 0],
      alpha: 0.5,
    });
  });

  it("has nothing for what is no colour", () => {
    for (const text of ["", "url(x.png)", "none", "rgb(a, b, c)"])
      expect(readThemeColor(text), text).toBeUndefined();
  });
});

describe("themeLook", () => {
  it("takes page, cards, controls and text from the theme", () => {
    const { mode, values } = look(LIGHT);
    expect(mode).toBe("light");
    expect(values).toMatchObject({
      background: "#fafafa",
      header: "#fafafa",
      popup: "#fafafa",
      surface: "#ffffff",
      "surface-solid": "#ffffff",
      control: "#e5e5e5",
      text: "#212121",
      line: "#e0e0e0",
      "accent-base": "#009ac7",
    });
  });

  it("is dark on a dark page, also when Home Assistant calls the theme light", () => {
    const dark = {
      "primary-background-color": "#1a1b26",
      "card-background-color": "#24283b",
      "secondary-background-color": "#2f3549",
      "primary-text-color": "#c0caf5",
    };
    const { mode, values } = look(dark);
    expect(mode).toBe("dark");
    expect(values).toMatchObject({ background: "#1a1b26", surface: "#24283b", text: "#c0caf5" });
  });

  it("makes see-through cards solid on the page", () => {
    const glass = {
      ...LIGHT,
      "primary-background-color": "#000",
      "card-background-color": "rgba(255, 255, 255, 0.1)",
    };
    expect(look(glass).values.surface).toBe("#1a1a1a");
  });

  it("falls back to its own colours for what the theme lacks", () => {
    expect(look({}).values).toMatchObject({
      background: "#fbfbfc",
      popup: "#f5f6f8",
      surface: "#ffffff",
      control: "#f1f3f5",
      text: "#15181c",
      "accent-base": "#12707a",
    });
    expect(look({}, true)).toMatchObject({ mode: "dark", values: { background: "#101215" } });
    expect(look({ "primary-background-color": "#000" }).values.surface).toBe("#191c20");
  });

  it("replaces cards that no text could be legible on together with the page", () => {
    const { mode, values } = look({ ...LIGHT, "primary-background-color": "#000000" });
    expect(mode).toBe("dark");
    expect(values.surface).toBe("#191c20");
    expect(values.control).toBe("#262a30");
  });

  it("keeps controls visible where the theme gives them the colour of the card", () => {
    const { control, surface } = look({ ...LIGHT, "secondary-background-color": "#ffffff" }).values;
    expect(control).not.toBe(surface);
  });

  const page = ["#ffffff", "#000000", "#777777", "#ffff00", "#1a237e", "#c62828"];
  it.each(page)("keeps everything legible on a page in %s", (background) => {
    for (const other of ["#ffffff", "#000000", "#777777", "#7f7f7f", "#00ff00", "#e91e63"]) {
      const { values } = look({
        "primary-background-color": background,
        "card-background-color": other,
        "secondary-background-color": other,
        "primary-text-color": other,
        "secondary-text-color": background,
        "primary-color": other,
      });
      // The notes in a popup and in the settings: a tint of the warning on the card.
      const note = mix(color(values.warning), 14, color(values.surface));
      expect(contrast(color(values.text), note), `note, ${other}`).toBeGreaterThanOrEqual(4.5);
      for (const ground of ["background", "surface", "control", "popup"]) {
        const on = (name: string) => contrast(color(values[name]), color(values[ground]));
        for (const name of ["text", "text-soft", "accent-text", "warning"])
          expect(on(name), `${name} on ${ground}, ${other}`).toBeGreaterThanOrEqual(4.5);
        for (const name of ["accent", "switch-on", "icon-on", "fill", "caution"])
          expect(on(name), `${name} on ${ground}, ${other}`).toBeGreaterThanOrEqual(3);
      }
      expect(contrast(color(values["on-warning"]), color(values.warning))).toBeGreaterThanOrEqual(
        4.5,
      );
    }
  });
});

describe("isOwnColor", () => {
  const themes = {
    theme: "Forest",
    themes: {
      Forest: {
        "primary-background-color": "#eee",
        modes: { dark: { "card-background-color": "#111" } },
      },
      Palette: { "ha-color-primary-40": "#123456", "ha-color-text-primary": "#222" },
    },
  };

  it("tells what a theme names, also in the present mode only", () => {
    expect(isOwnColor({ themes }, "primary-background-color")).toBe(true);
    expect(isOwnColor({ themes }, "card-background-color")).toBe(false);
    const dark = { ...themes, darkMode: true };
    expect(isOwnColor({ themes: dark }, "card-background-color")).toBe(true);
    expect(isOwnColor({ themes }, "secondary-background-color")).toBe(false);
  });

  it("knows the newer names behind a variable", () => {
    const palette = { ...themes, theme: "Palette" };
    expect(isOwnColor({ themes: palette }, "primary-color")).toBe(true);
    expect(isOwnColor({ themes: palette }, "primary-text-color")).toBe(true);
    expect(isOwnColor({ themes: palette }, "secondary-text-color")).toBe(false);
  });

  it("counts the primary colour chosen in the user profile", () => {
    expect(isOwnColor({ themes }, "primary-color")).toBe(false);
    const selectedTheme = { primaryColor: "#ff0000" };
    expect(isOwnColor({ themes, selectedTheme }, "primary-color")).toBe(true);
  });

  it("takes all colours of Home Assistant's own theme", () => {
    expect(isOwnColor({ themes: { ...themes, theme: "default" } }, "divider-color")).toBe(true);
    expect(isOwnColor({}, "divider-color")).toBe(true);
  });
});

describe("readThemeColor in the browser", () => {
  afterEach(() => document.head.querySelectorAll("fh-probe").forEach((probe) => probe.remove()));

  it("leaves nothing behind on the page", () => {
    const before = document.head.children.length;
    readThemeColor("hsl(200, 50%, 50%)");
    expect(document.head.children.length).toBe(before);
  });
});
