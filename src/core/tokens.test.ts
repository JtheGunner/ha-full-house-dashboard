import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { contrast, parseColor } from "./color";
import { DISC, GLOW, SKY } from "./scenes";
import {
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
    for (const colors of [...pictures, ...skies.map(({ tones, hills }) => [...tones, hills])])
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
