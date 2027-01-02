import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NASTY, pagesOf, randomColors, STYLES_AND_MODES } from "../../test/backgrounds";
import { FakeImages } from "../../test/images";
import { warningStyle } from "./accent";
import type { Backgrounds } from "./background";
import { forgetPictures } from "./background-picture";
import { contrast, mix, parseColor, type Rgb } from "./color";
import { occupiedValues } from "./occupied";
import { DISC, GLOW, SKY } from "./scenes";
import { readThemeColor } from "./theme-colors";
import {
  ACCENT,
  applyLook,
  CHIP_COLORS,
  installTokens,
  isPlain,
  KINDS,
  ROOM_COLORS,
  STYLES,
  STYLE_NAMES,
  type StyleName,
  styleOf,
  tokensCss,
  WARNING,
} from "./tokens";

const files = import.meta.glob<string>(["../**/*.ts", "!../**/*.test.ts"], {
  query: "?raw",
  import: "default",
  eager: true,
});
const design = readFileSync("DESIGN.md", "utf8");

describe("tokens", () => {
  it("gives every light value a dark one, in the same names for every style", () => {
    // The other styles take these two from the time of day, see scenes.ts.
    const perTime = ["background", "header"];
    const namesOf = ({ shared, light }: (typeof STYLES)[StyleName]): string[] =>
      Object.keys({ ...shared, ...light }).sort();
    const names = namesOf(STYLES.focus);
    for (const name of STYLE_NAMES) {
      const { light, dark } = STYLES[name];
      expect(Object.keys(dark).sort()).toEqual(Object.keys(light).sort());
      expect(namesOf(STYLES[name])).toEqual(
        isPlain(name) ? names : names.filter((key) => !perTime.includes(key)),
      );
    }
  });

  it("keeps the accent of focus legible as text and icon in light and dark", () => {
    const bases = { base: "accent-base", bright: "accent-bright" };
    const css = tokensCss();
    for (const [mode, card] of [
      ["light", "#ffffff"],
      ["dark", "#191c20"],
    ] as const) {
      const { shared } = STYLES.focus;
      const value = { ...shared, ...STYLES.focus[mode] }["accent-text"];
      const name = Object.values(bases).find((base) => value === `var(--fh-${base})`)!;
      const color = new RegExp(`--fh-${name}: (#[0-9a-f]+)`).exec(css)![1]!;
      expect(contrast(parseColor(color)!, parseColor(card)!)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("defines every variable the code reads", () => {
    const used = Object.values(files).flatMap((text) =>
      [...text.matchAll(/var\((--fh-[a-z0-9-]+)[),]/g)].map((match) => match[1]!),
    );
    expect(used.length).toBeGreaterThan(50);
    const css = tokensCss();
    expect([...new Set(used)].filter((name) => !css.includes(`${name}:`))).toEqual([]);
  });

  it("is put on the page once", () => {
    installTokens();
    installTokens();
    expect(document.querySelectorAll("#full-house-tokens")).toHaveLength(1);
  });

  it("follows Home Assistant's dark mode and the style of the dashboard", () => {
    const { dataset } = document.documentElement;
    applyLook({ themes: { darkMode: true }, states: {} }, { style: "sky" });
    expect([dataset.fhMode, dataset.fhStyle]).toEqual(["dark", "sky"]);
    applyLook({ states: {} }, {});
    expect([dataset.fhMode, dataset.fhStyle]).toEqual(["light", styleOf({})]);
  });

  describe("own colours", () => {
    const root = document.documentElement;
    const inline = (name: string): string => root.style.getPropertyValue(`--fh-${name}`);
    const setTheme = (colors: Record<string, string>): { darkMode: boolean } => {
      for (const [name, value] of Object.entries(colors))
        root.style.setProperty(`--${name}`, value);
      // Home Assistant hands out a new object with every change of the theme.
      return { darkMode: false };
    };
    afterEach(() => {
      applyLook({ states: {} }, {});
      root.removeAttribute("style");
    });

    it("fills focus with the colour of the configuration", () => {
      applyLook({ states: {} }, { style: "focus", accent_color: "255, 212, 0" });
      expect([inline("accent-base"), inline("text-on")]).toEqual(["#ffd400", "#15181c"]);
    });

    it("changes nothing without one", () => {
      applyLook({ states: {} }, { style: "focus" });
      expect(root.style.length).toBe(0);
    });

    it("keeps the colour out of the other styles and takes it away again", () => {
      const accent_color = "255, 212, 0";
      applyLook({ states: {} }, { style: "focus", accent_color });
      for (const style of ["lamplight", "rooms", "sky"] as const) {
        applyLook({ states: {} }, { style, accent_color });
        expect(root.style.length).toBe(0);
      }
      const themes = setTheme({ "primary-color": "#aa0000" });
      applyLook({ states: {}, themes }, { style: "theme", accent_color });
      expect(inline("accent-base")).toBe("#aa0000");
    });

    it("ignores what Home Assistant fills in for a theme that lacks it", () => {
      const filledIn = setTheme({
        "primary-background-color": "#eef5e9",
        "secondary-background-color": "#e5e5e5",
      });
      const Forest = { "primary-background-color": "#eef5e9" };
      const themes = { ...filledIn, theme: "Forest", themes: { Forest } };
      applyLook({ states: {}, themes }, { style: "theme" });
      expect([inline("background"), inline("control")]).toEqual(["#eef5e9", "#f1f3f5"]);
    });

    it("follows the primary colour of the user profile, also with the same themes", () => {
      const themes = setTheme({ "primary-color": "#aa0000" });
      const applied = (primaryColor: string): string => {
        document.documentElement.style.setProperty("--primary-color", primaryColor);
        applyLook({ states: {}, themes, selectedTheme: { primaryColor } }, { style: "theme" });
        return inline("accent-base");
      };
      expect([applied("#aa0000"), applied("#00aa00")]).toEqual(["#aa0000", "#00aa00"]);
    });

    it("follows the theme when it changes", () => {
      let themes = setTheme({ "primary-background-color": "#fafafa", "primary-color": "#aa0000" });
      applyLook({ states: {}, themes }, { style: "theme" });
      expect([inline("background"), root.dataset.fhMode]).toEqual(["#fafafa", "light"]);
      themes = setTheme({ "primary-background-color": "#1a1b26", "primary-color": "#7aa2f7" });
      applyLook({ states: {}, themes }, { style: "theme" });
      expect([inline("background"), root.dataset.fhMode]).toEqual(["#1a1b26", "dark"]);
      expect(inline("accent-base")).toBe("#7aa2f7");
    });
  });

  describe("own backgrounds", () => {
    const root = document.documentElement;
    const inline = (name: string): string => root.style.getPropertyValue(`--fh-${name}`);
    const at = (elevation: number) => ({
      "sun.sun": { entity_id: "sun.sun", state: "x", attributes: { elevation, rising: false } },
    });
    const [DAY, EVENING] = [at(40), at(0)];
    afterEach(() => {
      applyLook({ states: {} }, {});
      root.removeAttribute("style");
    });

    it("paints an own evening of the sky, and only that", () => {
      const backgrounds: Backgrounds = { sky: { evening: { colors: ["#dfe8e4"] } } };
      applyLook({ states: EVENING }, { style: "sky", backgrounds });
      expect(inline("background")).toBe("linear-gradient(180deg, #dfe8e4 0%, #dfe8e4 100%)");
      applyLook({ states: DAY }, { style: "sky", backgrounds });
      expect(root.style.length).toBe(0);
      applyLook({ states: EVENING }, { style: "sky", backgrounds });
      applyLook({ states: EVENING }, { style: "rooms", backgrounds });
      expect(root.style.length).toBe(0);
    });

    it.each(["focus", "theme"] as const)("takes the shadow of the bar in %s only then", (style) => {
      const backgrounds: Backgrounds = { [style]: { evening: { colors: ["#dfe8e4"] } } };
      applyLook({ states: EVENING }, { style, backgrounds });
      expect(inline("background")).toContain("#dfe8e4");
      expect([inline("header-image"), inline("header-shadow")]).toEqual([
        "var(--fh-background)",
        "none",
      ]);
      applyLook({ states: DAY }, { style, backgrounds });
      expect(inline("background")).not.toContain("gradient");
      expect([inline("header-image"), inline("header-shadow")]).toEqual(["", ""]);
      applyLook({ states: EVENING }, { style: "rooms", backgrounds });
      expect(root.style.length).toBe(0);
    });

    it("keeps the built-in background where a block written by hand has a mistake", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
      for (const sky of [{ colors: "red" }, { colors: [] }, { colors: ["#eee"], angle: "x" }, 7]) {
        const backgrounds = { sky } as unknown as Backgrounds;
        applyLook({ states: DAY }, { style: "sky", backgrounds });
        expect(root.style.length, JSON.stringify(sky)).toBe(0);
        expect(warningStyle("sky", "light", backgrounds)).toBe(warningStyle("sky", "light"));
      }
      expect(warn).toHaveBeenCalledTimes(4);
      warn.mockRestore();
    });

    it("follows a change of the colours", () => {
      for (const color of ["#dfe8e4", "#eef2ff"]) {
        applyLook({ states: DAY }, { style: "sky", backgrounds: { sky: { colors: [color] } } });
        expect(inline("header")).toBe(color);
      }
    });

    it("does not work the colours out again with every state", () => {
      const colors = ["#ffff00", "#0000ff"];
      let reads = 0;
      const own = {
        get colors() {
          reads += 1;
          return colors;
        },
      };
      const config = { style: "sky", backgrounds: { sky: own } } as const;
      applyLook({ states: DAY }, config);
      const once = reads;
      applyLook({ states: { ...DAY } }, config);
      expect(once).toBeGreaterThan(0);
      expect(reads).toBe(once);
    });

    it("works the colours out once for all cards, each with its own copy of the settings", () => {
      const backgrounds: Backgrounds = { sky: { colors: ["#ffff00", "#0000ff"] } };
      const copies = [backgrounds, structuredClone(backgrounds)];
      for (const own of copies) applyLook({ states: DAY }, { style: "sky", backgrounds: own });
      const write = vi.spyOn(root.style, "setProperty");
      for (const own of [...copies, ...copies])
        applyLook({ states: DAY }, { style: "sky", backgrounds: own });
      expect(write).not.toHaveBeenCalled();
      write.mockRestore();
    });

    describe("with a picture", () => {
      const images = new FakeImages();
      const settle = (): Promise<void> => new Promise((resolve) => setTimeout(resolve));
      beforeEach(() => images.install());
      afterEach(() => {
        forgetPictures();
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
      });
      const evening = (image: string): Backgrounds => ({ sky: { evening: { image } } });

      it("keeps the built-in background until the picture is there, then shows it by itself", async () => {
        const config = { style: "sky", backgrounds: evening("/local/a.jpg") } as const;
        applyLook({ states: EVENING }, config);
        expect(root.style.length).toBe(0);
        images.last().finish(1500, 1000);
        await settle();
        expect(inline("background")).toContain('url("/local/a.jpg")');
        expect(inline("background-size")).toBe("max(100%, 100dvh * 1.5) auto");
        applyLook({ states: DAY }, config);
        expect(root.style.length).toBe(0);
      });

      it("shows what is wanted now, not the picture that is ready last", async () => {
        const show = (image: string): void =>
          applyLook({ states: EVENING }, { style: "sky", backgrounds: evening(image) });
        show("/local/a.jpg");
        show("/local/b.jpg");
        const [first, second] = images.all;
        second!.finish();
        await settle();
        first!.finish();
        await settle();
        expect(inline("background")).toContain("/local/b.jpg");
        applyLook({ states: EVENING }, { style: "sky" });
        expect(root.style.length).toBe(0);
      });

      it("keeps the built-in background after a failure", async () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
        const config = { style: "sky", backgrounds: evening("/local/a.jpg") } as const;
        applyLook({ states: EVENING }, config);
        images.last().fail();
        await settle();
        applyLook({ states: { ...EVENING } }, config);
        expect(root.style.length).toBe(0);
        expect([images.all.length, warn.mock.calls.length]).toEqual([1, 1]);
      });

      it("does not touch the page with every state", async () => {
        const config = { style: "sky", backgrounds: evening("/local/a.jpg") } as const;
        applyLook({ states: EVENING }, config);
        images.last().finish();
        await settle();
        const write = vi.spyOn(root.style, "setProperty");
        applyLook({ states: { ...EVENING } }, config);
        expect(write).not.toHaveBeenCalled();
      });
    });

    const [, builtInAccent] = /--fh-accent-base: (#\w+)/.exec(tokensCss())!;
    /** What the browser makes of a token on this ground. */
    function shown(name: string, ground: Rgb): Rgb {
      const { fhStyle, fhMode } = root.dataset as { fhStyle: StyleName; fhMode: "light" | "dark" };
      const { shared } = STYLES[fhStyle];
      const all: Record<string, string> = {
        "accent-base": builtInAccent!,
        "accent-bright": ACCENT.bright,
        ...shared,
        ...STYLES[fhStyle][fhMode],
      };
      const css = inline(name) || all[name]!;
      const other = /^var\(--fh-([a-z-]+)\)$/.exec(css)?.[1];
      if (other) return shown(other, ground);
      const share = /^color-mix\(in srgb, var\(--fh-text\) (\d+)%, transparent\)$/.exec(css)?.[1];
      if (share) return mix(shown("text", ground), Number(share), ground);
      const { color, alpha } = readThemeColor(css)!;
      return mix(color, alpha * 100, ground);
    }

    function expectAllLegible(label: string): void {
      const pages = pagesOf(inline("background"));
      for (const [name, card] of [
        ["text", undefined],
        ["text-soft", undefined],
        ["text", "surface-rest"],
        ["text-soft", "surface-rest"],
        ["text-on", "surface-on"],
        ["text-soft-on", "surface-on"],
      ] as const) {
        const grounds = pages.map((page) => (card ? shown(card, page) : page));
        const worst = Math.min(...grounds.map((ground) => contrast(shown(name, ground), ground)));
        expect(worst, `${name} on ${card ?? "page"}, ${label}`).toBeGreaterThanOrEqual(4.5);
      }
      if (root.dataset.fhStyle === "focus" || root.dataset.fhStyle === "theme")
        expectOccupiedLegible(label);
    }

    /** A room tile of `focus` and `theme` while somebody is there without a light; it is solid. */
    function expectOccupiedLegible(label: string): void {
      const black: Rgb = [0, 0, 0];
      const tile = shown("surface-occupied", black);
      const disc = shown("icon-occupied", tile);
      for (const [name, ground, ratio] of [
        ["text", tile, 4.5],
        ["text-soft-occupied", tile, 4.5],
        ["accent-text", tile, 3],
        ["icon-occupied", tile, 3],
        ["on-icon", disc, 3],
        ["text-soft-occupied", shown("control", black), 3],
      ] as const)
        expect(
          contrast(shown(name, ground), ground),
          `${name} of an occupied room, ${label}`,
        ).toBeGreaterThanOrEqual(ratio);
      expect(tile, `tint of an occupied room, ${label}`).not.toEqual(shown("surface", black));
    }

    it.each(["light", "dark"] as const)(
      "keeps an occupied room legible in focus with any accent, %s",
      (mode) => {
        const themes = { darkMode: mode === "dark" };
        applyLook({ states: DAY, themes }, { style: "focus" });
        expectOccupiedLegible("the built-in accent");
        for (const accent_color of ["#ffffff", "#000000", "#ffd400", "#0000ff", "#777777"])
          for (const backgrounds of [undefined, { focus: { colors: NASTY[0]! } }]) {
            applyLook({ states: DAY, themes }, { style: "focus", accent_color, backgrounds });
            expectOccupiedLegible(accent_color);
          }
      },
    );

    it("has the built-in values of an occupied room as they are worked out for other accents", () => {
      for (const [mode, accent] of [
        ["light", ACCENT.base],
        ["dark", ACCENT.bright],
      ] as const) {
        applyLook({ states: DAY, themes: { darkMode: mode === "dark" } }, { style: "focus" });
        const [surface, text, soft] = ["surface", "text", "text-soft"].map((name) =>
          shown(name, [0, 0, 0]),
        ) as [Rgb, Rgb, Rgb];
        expect(STYLES.focus[mode]).toMatchObject(
          occupiedValues({ accent: parseColor(accent)!, surface, text, soft, mode }),
        );
      }
    });

    it("gives an occupied room in dark focus the lighter accent", () => {
      applyLook({ states: DAY, themes: { darkMode: true } }, { style: "focus" });
      const tile = shown("surface-occupied", [0, 0, 0]);
      expect(contrast(shown("icon-occupied", tile), tile)).toBeGreaterThanOrEqual(4.5);
    });

    it.each(STYLES_AND_MODES)("shows only legible text in %s, %s", (style, mode) => {
      const themes = { darkMode: mode === "dark" };
      for (const colors of [...NASTY, ...randomColors(40)]) {
        applyLook({ states: DAY, themes }, { style, backgrounds: { [style]: { colors } } });
        expectAllLegible(`${colors}`);
      }
    });

    const THEMES = {
      light: { page: "#fafafa", card: "#ffffff", control: "#e5e5e5", text: "#212121" },
      "dark, in light mode": {
        page: "#1a1b26",
        card: "#24283b",
        control: "#2f3549",
        text: "#c0caf5",
      },
      pale: { page: "#777777", card: "#808080", control: "#7a7a7a", text: "#888888" },
      "pale on dark": { page: "#22242b", card: "#4a4d57", control: "#55585f", text: "#8d9099" },
    };
    it.each(Object.entries(THEMES))(
      "shows only legible text with a theme that is %s",
      (_name, { page, card, control, text }) => {
        const colorsOfTheme = {
          "primary-background-color": page,
          "card-background-color": card,
          "secondary-background-color": control,
          "primary-text-color": text,
          "secondary-text-color": text,
          "primary-color": "#009ac7",
        };
        for (const [name, value] of Object.entries(colorsOfTheme))
          root.style.setProperty(`--${name}`, value);
        const themes = { darkMode: false };
        applyLook({ states: DAY, themes }, { style: "theme" });
        expect(inline("background")).not.toContain("gradient");
        expectOccupiedLegible("without an own background");
        for (const colors of [...NASTY, ...randomColors(40)]) {
          const backgrounds = { theme: { colors } };
          applyLook({ states: DAY, themes }, { style: "theme", backgrounds });
          expectAllLegible(`${colors}`);
          for (const name of ["surface", "popup", "control"]) {
            const ground = shown(name, [0, 0, 0]);
            for (const written of ["text", "text-soft", "accent-text"])
              expect(
                contrast(shown(written, ground), ground),
                `${written} on ${name}, ${colors}`,
              ).toBeGreaterThanOrEqual(4.5);
          }
        }
      },
    );
  });

  it("follows the time of day", () => {
    const sun = { entity_id: "sun.sun", state: "below_horizon", attributes: { elevation: -20 } };
    applyLook({ states: { "sun.sun": sun } }, { style: "sky" });
    expect(document.documentElement.dataset.fhTime).toBe("night");
  });

  it("shows lamplight by default and for the former style air", () => {
    expect(styleOf({})).toBe("lamplight");
    expect(styleOf({ style: "air" })).toBe("lamplight");
  });
});

describe("DESIGN.md", () => {
  it("describes theme by the values of focus, which it falls back to", () => {
    expect(STYLES.theme).toBe(STYLES.focus);
    expect(design).toContain("### Values of `theme`");
  });

  it.each(STYLE_NAMES.filter((name) => name !== "theme"))(
    "lists the values of %s as the code has them",
    (name) => {
      const { shared, light, dark } = STYLES[name];
      const row = (cells: string[]): string => `| ${cells.join(" | ")} |`;
      const rows = [
        ...Object.entries(shared).map(([key, value]) => row([`\`${key}\``, `\`${value}\``])),
        ...Object.entries(light).map(([key, value]) =>
          row([`\`${key}\``, `\`${value}\``, `\`${(dark as Record<string, string>)[key]}\``]),
        ),
      ];
      const start = design.indexOf(`### Values of \`${name}\``);
      const section = design.slice(start, design.indexOf("\n### ", start + 1));
      expect(rows.filter((line) => !section.replace(/ {2,}/g, " ").includes(line))).toEqual([]);
    },
  );

  it("lists the colours of the times of day as the code has them", () => {
    const pictures = [GLOW, DISC].flatMap((all) => Object.values(all).flatMap(Object.values));
    const skies = Object.values(SKY).flatMap((times) => Object.values(times));
    for (const colors of [...pictures, ...skies.map(({ tones, light }) => [...tones, light])])
      expect(design).toContain((colors as string[]).map((color) => `\`${color}\``).join(" "));
  });

  it("lists the colours of the kinds of devices as the code has them", () => {
    for (const [name, { light, dark }] of Object.entries(KINDS))
      expect(design).toContain(`\`${name}\` (\`${light}\` / \`${dark}\`)`);
    expect(design).toContain(`\`${WARNING}\``);
  });

  it("lists the colours of the chips as the code has them", () => {
    const kinds = Object.entries(KINDS);
    for (const colors of Object.values(CHIP_COLORS)) {
      const kind = kinds.find(([, value]) => value === colors)?.[0];
      expect(design).toContain(kind ? `\`${kind}\`` : `(\`${colors.light}\` / \`${colors.dark}\`)`);
    }
  });

  it("lists the colours of the rooms as the code has them", () => {
    expect(design).toContain(ROOM_COLORS.map((color) => `\`${color}\``).join(", "));
  });

  it("names the accent colour", () => {
    for (const value of tokensCss().match(/--fh-accent-(base|bright): #\w+/g)!)
      expect(design).toContain(value.split(": ")[1]);
  });

  it("is followed by icons and sizes in the code", () => {
    const code = Object.values(files).join("\n");
    expect(code).not.toMatch(/mdi:(home|eye|eye-off|pencil|map-marker)"/);
    expect(code).not.toMatch(/font-size: (\d|1[0-2])px/);
  });
});
