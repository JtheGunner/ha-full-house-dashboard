import type { FullHouseConfig } from "./config";
import { FONT_CSS } from "./fonts";
import type { HomeAssistant } from "./types";

/**
 * The accent colour of both styles, the only place to change it. `base` carries white text;
 * `bright` is the same hue for text and icons on a dark background.
 */
const ACCENT = { base: "#12707a", bright: "#6cc7d0" };

type Tokens = Record<string, string>;

interface Style {
  shared: Tokens;
  light: Tokens;
  dark: Tokens;
}

/** The colours of the kinds of devices, as "r, g, b". Only `air` shows them, on what is off. */
export const KINDS: Tokens = {
  yellow: "194, 123, 10",
  green: "61, 138, 85",
  blue: "43, 127, 196",
  red: "190, 74, 50",
};

/** The colours of the rooms in turn, as "r, g, b", unless the configuration names one. Only `air` shows them. */
export const ROOM_COLORS = [
  "90, 160, 110",
  "224, 142, 69",
  "126, 107, 196",
  "64, 156, 190",
  "201, 104, 120",
  "150, 140, 90",
  "88, 124, 200",
  "170, 110, 170",
];

const ALIKE: Tokens = {
  accent: "var(--fh-accent-base)",
  "on-accent": "#fff",
  fill: "var(--fh-accent-base)",
  "switch-on": "var(--fh-accent-base)",
  "switch-knob": "#fff",
  ...KINDS,
};

/**
 * Every colour, radius, size and shadow of the dashboard, described in DESIGN.md. Cards and popups
 * read only `--fh-*`. `focus` colours a whole card when it is on, `air` only icon and switch.
 */
export const STYLES = {
  focus: {
    shared: {
      font: '"Full House Figtree", system-ui, sans-serif',
      "weight-title": "700",
      gap: "14px",
      radius: "22px",
      "radius-control": "14px",
      "radius-icon": "50%",
      "radius-small": "50%",
      "radius-popup": "30px",
      "size-bar": "46px",
      "size-scale": "46px",
      "radius-bar": "14px",
      "size-dial": "7px",
      "dial-rest": "var(--fh-track)",
      "size-dial-knob": "27px",
      "opacity-dial-ticks": "1",
    },
    light: {
      background: "#fbfbfc",
      header: "#fbfbfc",
      surface: "#fff",
      "surface-solid": "#fff",
      popup: "#f5f6f8",
      control: "#f1f3f5",
      track: "#d9dde2",
      text: "#15181c",
      "text-soft": "#626a74",
      line: "#eaecef",
      "accent-text": "var(--fh-accent-base)",
      "icon-on": "var(--fh-accent-base)",
      tint: "15%",
      "tint-white": "0%",
      shadow: "0 0 0 1px #e9ebee",
      "shadow-accent":
        "0 10px 22px -8px color-mix(in srgb, var(--fh-accent-base) 65%, transparent)",
      "shadow-popup": "0 20px 60px rgba(10, 20, 30, 0.22)",
      backdrop: "rgba(12, 18, 24, 0.32)",
    },
    dark: {
      background: "#101215",
      header: "#101215",
      surface: "#191c20",
      "surface-solid": "#191c20",
      popup: "#15181b",
      control: "#262a30",
      track: "#3a4048",
      text: "#f2f4f6",
      "text-soft": "#a0a8b2",
      line: "#23272c",
      "accent-text": "var(--fh-accent-bright)",
      "icon-on": "var(--fh-accent-base)",
      tint: "24%",
      "tint-white": "45%",
      shadow: "0 0 0 1px #272b31",
      "shadow-accent":
        "0 10px 22px -8px color-mix(in srgb, var(--fh-accent-base) 65%, transparent)",
      "shadow-popup": "0 0 0 1px rgba(255, 255, 255, 0.1), 0 20px 60px rgba(0, 0, 0, 0.5)",
      backdrop: "rgba(0, 0, 0, 0.55)",
    },
  },
  air: {
    shared: {
      font: '"Full House Outfit", system-ui, sans-serif',
      "weight-title": "600",
      gap: "16px",
      radius: "28px",
      "radius-control": "99px",
      "radius-icon": "16px",
      "radius-small": "12px",
      "radius-popup": "38px",
      "size-bar": "6px",
      "size-scale": "14px",
      "radius-bar": "7px",
      "size-dial": "26px",
      "dial-rest": "var(--fh-control)",
      "size-dial-knob": "26px",
      "opacity-dial-ticks": "0",
    },
    light: {
      background:
        "linear-gradient(160deg, color-mix(in srgb, var(--fh-accent-base) 9%, #f6f8f9), #f7f8fa 45%, color-mix(in srgb, var(--fh-accent-base) 5%, #f3f5f7))",
      header: "color-mix(in srgb, var(--fh-accent-base) 7%, #f6f8f9)",
      surface: "linear-gradient(180deg, #fff, rgba(255, 255, 255, 0.82))",
      "surface-solid": "#fff",
      popup: "#f5f8f9",
      control: "#eef1f3",
      track: "#d8dee2",
      text: "#14191c",
      "text-soft": "#5d676e",
      line: "rgba(20, 40, 50, 0.08)",
      "accent-text": "var(--fh-accent-base)",
      "icon-on":
        "linear-gradient(150deg, color-mix(in srgb, var(--fh-accent-base) 82%, #fff), var(--fh-accent-base))",
      tint: "15%",
      "tint-white": "0%",
      shadow:
        "0 1px 2px rgba(30, 60, 70, 0.04), 0 6px 14px -4px rgba(30, 60, 70, 0.06), 0 22px 44px -16px rgba(30, 60, 70, 0.16)",
      "shadow-accent": "0 8px 20px -6px color-mix(in srgb, var(--fh-accent-base) 55%, transparent)",
      "shadow-popup": "0 20px 60px rgba(10, 20, 30, 0.22)",
      backdrop: "rgba(12, 18, 24, 0.32)",
    },
    dark: {
      background:
        "linear-gradient(160deg, color-mix(in srgb, var(--fh-accent-base) 26%, #0f1316), #101316 50%, color-mix(in srgb, var(--fh-accent-base) 12%, #101316))",
      header: "color-mix(in srgb, var(--fh-accent-base) 21%, #0f1316)",
      surface: "linear-gradient(180deg, rgba(255, 255, 255, 0.095), rgba(255, 255, 255, 0.06))",
      "surface-solid": "#21272a",
      popup: "#161b1e",
      control: "rgba(255, 255, 255, 0.1)",
      track: "rgba(255, 255, 255, 0.2)",
      text: "#f1f5f6",
      "text-soft": "#a5b0b6",
      line: "rgba(255, 255, 255, 0.09)",
      "accent-text": "var(--fh-accent-bright)",
      "icon-on":
        "linear-gradient(150deg, color-mix(in srgb, var(--fh-accent-base) 82%, #fff), var(--fh-accent-base))",
      tint: "24%",
      "tint-white": "45%",
      shadow: "inset 0 1px 0 rgba(255, 255, 255, 0.07), 0 20px 40px -20px rgba(0, 0, 0, 0.5)",
      "shadow-accent": "0 8px 20px -6px color-mix(in srgb, var(--fh-accent-base) 55%, transparent)",
      "shadow-popup": "0 0 0 1px rgba(255, 255, 255, 0.1), 0 20px 60px rgba(0, 0, 0, 0.5)",
      backdrop: "rgba(0, 0, 0, 0.55)",
    },
  },
} satisfies Record<string, Style>;

export type StyleName = keyof typeof STYLES;
export const STYLE_NAMES = Object.keys(STYLES) as StyleName[];
const DEFAULT_STYLE: StyleName = "focus";

export const styleOf = (config: Pick<FullHouseConfig, "style">): StyleName =>
  config.style ?? DEFAULT_STYLE;

const ELEMENT_ID = "full-house-tokens";

const declarations = (values: Tokens): string =>
  Object.entries(values)
    .map(([name, value]) => `--fh-${name}: ${value};`)
    .join(" ");

export function tokensCss(): string {
  const common = { "accent-base": ACCENT.base, "accent-bright": ACCENT.bright, ...ALIKE };
  return [
    `:root { ${declarations(common)} }`,
    ...STYLE_NAMES.flatMap((name) => {
      const { shared, light, dark } = STYLES[name];
      const root = `:root[data-fh-style="${name}"]`;
      return [
        `${root} { ${declarations({ ...shared, ...light })} }`,
        `${root}[data-fh-mode="dark"] { ${declarations(dark)} }`,
      ];
    }),
  ].join("\n");
}

/** Puts fonts and variables on the page once; custom properties reach into every shadow root. */
export function installTokens(): void {
  if (document.getElementById(ELEMENT_ID)) return;
  const style = document.createElement("style");
  style.id = ELEMENT_ID;
  style.textContent = `${FONT_CSS}\n${tokensCss()}`;
  document.head.append(style);
}

/** Light or dark follows Home Assistant, the style follows the dashboard that is shown. */
export function applyLook(
  hass: Pick<HomeAssistant, "themes">,
  config: Pick<FullHouseConfig, "style">,
): void {
  const { dataset } = document.documentElement;
  const mode = hass.themes?.darkMode ? "dark" : "light";
  const style = styleOf(config);
  if (dataset.fhMode !== mode) dataset.fhMode = mode;
  if (dataset.fhStyle !== style) dataset.fhStyle = style;
}
