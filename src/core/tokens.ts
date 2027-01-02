import { type Background, type Backgrounds, isPicture, paintableAt } from "./background";
import { backgroundValues, layerOf, type Picture } from "./background-paint";
import { pictureFor, type PictureHass } from "./background-picture";
import type { FullHouseConfig } from "./config";
import { mix, parseColor, type Rgb, toCss, WHITE } from "./color";
import { filledValues } from "./filled";
import { FONT_CSS } from "./fonts";
import { occupiedValues } from "./occupied";
import { remembered } from "./remembered";
import { sceneCss, sceneValues } from "./scenes";
import { type TimeOfDay, timeOfDay } from "./time-of-day";
import type { KindName } from "./state";
import { type Fallback, isOwnColor, type Look, readThemeColor, themeLook } from "./theme-colors";
import type { HomeAssistant } from "./types";

/**
 * The accent colour of the style `focus` unless the configuration names one, the only place to
 * change it. `base` carries white text;
 * `bright` is the same hue for text and icons on a dark background.
 */
export const ACCENT = { base: "#12707a", bright: "#6cc7d0" };

export type Mode = "light" | "dark";
export type Tokens = Record<string, string>;

interface Style {
  shared: Tokens;
  light: Tokens;
  dark: Tokens;
}

/** The colours of the kinds of devices, for a light and a dark background. */
export const KINDS: Record<KindName, { light: string; dark: string }> = {
  light: { light: "#ffc05c", dark: "#ffc05c" },
  heat: { light: "#9c523b", dark: "#cf9079" },
  cool: { light: "#3b7186", dark: "#86b3c4" },
  media: { light: "#4f6791", dark: "#8fa5c9" },
  cover: { light: "#3f7568", dark: "#86afa4" },
};

const PEOPLE = { light: "#6f5a94", dark: "#b3a3d3" };

/**
 * The disc behind the icon of a chip, by the name of the chip; one that is missing here is neutral.
 * None is red or orange-red, which means a warning.
 */
export const CHIP_COLORS = {
  lights: KINDS.light,
  weather: KINDS.media,
  temperature: KINDS.media,
  humidity: { light: "#237b87", dark: "#7dbdc6" },
  openings: KINDS.cover,
  people: PEOPLE,
  presence: PEOPLE,
  all_good: { light: "#567a38", dark: "#a5c288" },
};

/** Stronger than the colour of heating, so that a warning is not taken for warmth. */
export const WARNING = "#be4a32";

/** The colours of the rooms in turn, as "r, g, b", unless the configuration names one. */
export const ROOM_COLORS = [
  "47, 122, 76",
  "178, 84, 26",
  "106, 86, 184",
  "28, 115, 146",
  "168, 66, 92",
  "122, 108, 40",
  "52, 92, 176",
  "140, 72, 140",
];

const CAUTION = "#c27b0a";

const ALIKE: Tokens = {
  warning: WARNING,
  // For text; a card that writes a warning sets it to what is legible there, see `warningStyle`.
  "warning-text": "var(--fh-warning)",
  caution: CAUTION,
  "on-warning": "#fff",
};

/** Sizes and shapes, the same in every style. */
const SHAPES: Tokens = {
  "icon-rest": "var(--fh-text-soft)",
  // A room in which somebody is without a light; where rooms have colours, `room-look.ts` sets them.
  "surface-occupied": "var(--fh-surface)",
  "text-soft-occupied": "var(--fh-text-soft)",
  "icon-occupied": "var(--fh-icon-rest)",
  "on-icon": "var(--fh-surface-solid)",
  "round-on": "#fff",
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
};

/** Without a device there is no colour: the text colour then serves as the accent. */
const NEUTRAL_ACCENT: Tokens = {
  accent: "var(--fh-text)",
  "accent-text": "var(--fh-text)",
  "on-accent": "var(--fh-surface-solid)",
  fill: "var(--fh-text)",
  "switch-on": "var(--fh-text)",
  "switch-knob": "var(--fh-surface-solid)",
  "icon-on": "var(--fh-text)",
  "shadow-accent": "none",
};

/** What all styles have in common in light and in dark. */
const LIGHT: Tokens = {
  surface: "#fff",
  "surface-solid": "#fff",
  popup: "#f5f6f8",
  control: "#f1f3f5",
  track: "#d9dde2",
  text: "#15181c",
  "text-soft": "#626a74",
  line: "#eaecef",
  "tint-white": "0%",
  shadow: "0 0 0 1px #e9ebee",
  "shadow-solid": "0 0 0 1px #e9ebee",
  "shadow-popup": "0 20px 60px rgba(10, 20, 30, 0.22)",
  backdrop: "rgba(12, 18, 24, 0.32)",
  "accent-foreign": KINDS.media.light,
};
/** The date stands on the page itself, which is tinted in these styles. */
const SOFT_ON_TINT: Tokens = { "text-soft": "#535b65" };

const DARK: Tokens = {
  surface: "#191c20",
  "surface-solid": "#191c20",
  popup: "#15181b",
  control: "#262a30",
  track: "#3a4048",
  text: "#f2f4f6",
  "text-soft": "#a0a8b2",
  line: "#23272c",
  "tint-white": "45%",
  shadow: "0 0 0 1px #272b31",
  "shadow-solid": "0 0 0 1px #272b31",
  "shadow-popup": "0 0 0 1px rgba(255, 255, 255, 0.1), 0 20px 60px rgba(0, 0, 0, 0.5)",
  backdrop: "rgba(0, 0, 0, 0.55)",
  "accent-foreign": KINDS.media.dark,
};

/** A card in `lamplight` and `rooms`: at rest it steps back, on it is solid and raised. */
const RAISED_LIGHT: Tokens = {
  "surface-rest": "rgba(255, 255, 255, 0.58)",
  "shadow-rest": "0 0 0 1px color-mix(in srgb, var(--fh-text) 7%, transparent)",
  "surface-on": "#fff",
  "text-on": "#15181c",
  "text-soft-on": "#5b636d",
  "control-on": "#eef1f4",
  "track-on": "#d5dae0",
  "shadow-on": "0 0 0 1px rgba(20, 32, 44, 0.05), 0 14px 30px -16px rgba(20, 32, 44, 0.35)",
};
const RAISED_DARK: Tokens = {
  "surface-rest": "rgba(26, 29, 34, 0.7)",
  "shadow-rest": "0 0 0 1px color-mix(in srgb, var(--fh-text) 7%, transparent)",
  "surface-on": "#2a2f37",
  "text-on": "#f2f4f6",
  "text-soft-on": "#b0b8c2",
  "control-on": "rgba(255, 255, 255, 0.1)",
  "track-on": "rgba(255, 255, 255, 0.2)",
  "shadow-on":
    "inset 0 1px 0 rgba(255, 255, 255, 0.12), inset 0 0 0 1px rgba(255, 255, 255, 0.08), 0 16px 30px -18px #000",
};

/** In `focus` a card that is on is filled with the accent, and what sits on it turns white. */
const FILLED: Tokens = {
  "surface-rest": "var(--fh-surface)",
  "shadow-rest": "var(--fh-shadow)",
  "surface-on": "var(--fh-accent-base)",
  "text-on": "#fff",
  "text-soft-on": "rgba(255, 255, 255, 0.86)",
  "control-on": "rgba(255, 255, 255, 0.18)",
  "track-on": "rgba(255, 255, 255, 0.34)",
  "accent-foreign": "var(--fh-accent-text)",
  "shadow-on": "0 10px 22px -8px color-mix(in srgb, var(--fh-accent-base) 65%, transparent)",
};

const GLASS: Tokens = {
  control: "color-mix(in srgb, var(--fh-text) 14%, transparent)",
  track: "color-mix(in srgb, var(--fh-text) 28%, transparent)",
  "text-soft": "color-mix(in srgb, var(--fh-text) 88%, transparent)",
  line: "color-mix(in srgb, var(--fh-text) 14%, transparent)",
  shadow: "inset 0 1px 0 rgba(255, 255, 255, 0.18), inset 0 0 0 1px rgba(255, 255, 255, 0.09)",
  "surface-rest": "var(--fh-surface)",
  "shadow-rest": "var(--fh-shadow)",
};

const SOFT_SHADOW =
  "0 0 0 1px color-mix(in srgb, var(--fh-text) 7%, transparent), 0 8px 20px -14px rgba(0, 0, 0, 0.2)";

/**
 * A style with one colour for whatever is on. Where the configuration or the theme names colours,
 * `applyLook` puts them on the page in place of these.
 */
const PLAIN: Style = {
  shared: {
    ...SHAPES,
    accent: "var(--fh-accent-base)",
    "on-accent": "#fff",
    fill: "var(--fh-accent-base)",
    "switch-on": "var(--fh-accent-base)",
    "switch-knob": "#fff",
    "icon-on": "var(--fh-accent-base)",
    "shadow-accent": "0 10px 22px -8px color-mix(in srgb, var(--fh-accent-base) 65%, transparent)",
  },
  light: {
    "accent-text": "var(--fh-accent-base)",
    background: "#fbfbfc",
    header: "#fbfbfc",
    ...LIGHT,
    ...FILLED,
    "surface-occupied": "#dbeaeb",
    "text-soft-occupied": "#606872",
    "icon-occupied": "#12707a",
  },
  dark: {
    "accent-text": "var(--fh-accent-bright)",
    background: "#101215",
    header: "#101215",
    ...DARK,
    ...FILLED,
    "surface-occupied": "#25363a",
    "text-soft-occupied": "#a0a8b2",
    "icon-occupied": "#6cc7d0",
  },
};

/**
 * Every colour, radius, size and shadow of the dashboard, described in DESIGN.md. Cards and popups
 * read only `--fh-*`. Names ending in `-on` apply to a card that is on, `-rest` to a device that is
 * off. The background of the new styles depends on the time of day, see scenes.ts.
 */
export const STYLES = {
  lamplight: {
    shared: { ...SHAPES, ...NEUTRAL_ACCENT },
    light: { ...LIGHT, ...SOFT_ON_TINT, ...RAISED_LIGHT, shadow: SOFT_SHADOW },
    dark: { ...DARK, ...RAISED_DARK, shadow: SOFT_SHADOW },
  },
  rooms: {
    shared: { ...SHAPES, ...NEUTRAL_ACCENT },
    light: { ...LIGHT, ...SOFT_ON_TINT, ...RAISED_LIGHT },
    dark: { ...DARK, ...RAISED_DARK },
  },
  sky: {
    shared: { ...SHAPES, ...NEUTRAL_ACCENT },
    light: {
      ...LIGHT,
      ...RAISED_LIGHT,
      ...GLASS,
      surface: "rgba(255, 255, 255, 0.54)",
      "surface-on": "rgba(255, 255, 255, 0.95)",
      "shadow-on": "0 16px 34px -14px rgba(0, 0, 0, 0.4)",
    },
    dark: {
      ...DARK,
      ...RAISED_DARK,
      ...GLASS,
      text: "#fff",
      surface: "rgba(255, 255, 255, 0.11)",
      "surface-on": "rgba(255, 255, 255, 0.19)",
      "text-on": "#fff",
      "text-soft-on": "rgba(255, 255, 255, 0.88)",
      "control-on": "rgba(255, 255, 255, 0.14)",
      "track-on": "rgba(255, 255, 255, 0.25)",
      "shadow-on":
        "inset 0 1px 0 rgba(255, 255, 255, 0.31), inset 0 0 0 1px rgba(255, 255, 255, 0.18), 0 16px 34px -18px #000",
    },
  },
  focus: PLAIN,
  theme: PLAIN,
} satisfies Record<string, Style>;

export type StyleName = keyof typeof STYLES;
export const STYLE_NAMES = Object.keys(STYLES) as StyleName[];
/** The styles in which a card that is on is filled, and devices and rooms have no colour. */
export type PlainStyle = "focus" | "theme";
export const isPlain = (style: StyleName): style is PlainStyle =>
  style === "focus" || style === "theme";
const DEFAULT_STYLE: StyleName = "lamplight";

/** The former style `air` is shown as the one closest to it. */
export const styleOf = ({ style = DEFAULT_STYLE }: Pick<FullHouseConfig, "style">): StyleName =>
  style === "air" ? "lamplight" : style;

const ELEMENT_ID = "full-house-tokens";

export const declarations = (values: Tokens): string =>
  Object.entries(values)
    .map(([name, value]) => `--fh-${name}: ${value};`)
    .join(" ");

const COMMON: Tokens = {
  "accent-base": ACCENT.base,
  "accent-bright": ACCENT.bright,
  ...ALIKE,
  // Of the background in the bar; a picture has another one.
  "background-size": "100% 100dvh",
  // The stops of the light behind the icon of a lit room in `sky`, see `room-look.ts`.
  glow: "transparent, transparent",
};

type StyleTokens = (style: StyleName, mode: Mode, time: TimeOfDay) => Tokens;

/** All values of a style as the page has them, for a part that shows another look than the page. */
export const styleTokens: StyleTokens = (style, mode, time) => ({
  ...COMMON,
  ...STYLES[style].shared,
  ...STYLES[style][mode],
  ...sceneValues(style, mode, time),
});

export function tokensCss(): string {
  return [
    `:root { ${declarations(COMMON)} }`,
    ...STYLE_NAMES.flatMap((name) => {
      const { shared, light, dark } = STYLES[name];
      const root = `:root[data-fh-style="${name}"]`;
      return [
        `${root} { ${declarations({ ...shared, ...light })} }`,
        `${root}[data-fh-mode="dark"] { ${declarations(dark)} }`,
      ];
    }),
    sceneCss(),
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

export const modeOf = (hass: Pick<HomeAssistant, "themes">): Mode =>
  hass.themes?.darkMode ? "dark" : "light";

export type LookConfig = Pick<FullHouseConfig, "style" | "accent_color" | "backgrounds">;
export type LookHass = Pick<HomeAssistant, "themes" | "selectedTheme"> & PictureHass;

const fallbackOf = ({
  background,
  popup,
  surface,
  control,
  text,
  line,
  ...others
}: Tokens): Fallback => ({
  background: background!,
  popup: popup!,
  surface: surface!,
  control: control!,
  text: text!,
  "text-soft": others["text-soft"]!,
  line: line!,
  accent: ACCENT.base,
});
const FALLBACK = { light: fallbackOf(PLAIN.light), dark: fallbackOf(PLAIN.dark) };

/** Home Assistant puts the theme of the user on the root; further inside the dashboard has its own. */
function lookOfTheme(hass: LookHass, isDark: boolean): Look {
  const styles = getComputedStyle(document.documentElement);
  const read = (name: string): ReturnType<typeof readThemeColor> =>
    isOwnColor(hass, name) ? readThemeColor(styles.getPropertyValue(`--${name}`)) : undefined;
  return themeLook(read, FALLBACK, isDark, { warning: WARNING, caution: CAUTION });
}

/**
 * The look with the background that is built in. In `theme` only the present mode can be asked for:
 * Home Assistant tells the colours of a theme for that one only.
 */
export function usualLook(hass: LookHass, config: LookConfig, mode = modeOf(hass)): Look {
  const style = styleOf(config);
  if (style === "theme") return lookOfTheme(hass, mode === "dark");
  const own = style === "focus" ? parseColor(String(config.accent_color ?? "")) : undefined;
  if (!own || toCss(own) === ACCENT.base) return { mode, values: {} };
  const { background, surface, popup, control } = PLAIN[mode];
  const grounds = [background, surface, popup, control].map((color) => parseColor(color!)!);
  return { mode, values: filledValues(own, grounds, mode) };
}

interface Own {
  background: Background | undefined;
  /** Nothing while it is not there; the built-in background stays then. */
  picture: Picture | undefined;
}

/** In `focus` and `theme`, for the colours of the user; those of the style are in `PLAIN`. */
function withOccupied({ mode, values }: Look, style: StyleName): Look {
  if (!isPlain(style) || Object.keys(values).length === 0) return { mode, values };
  const colorOf = (name: string, ground: Rgb): Rgb => {
    const { color, alpha } = layerOf(name, style, mode, values);
    return mix(color, alpha * 100, ground);
  };
  const surface = colorOf("surface", WHITE);
  const occupied = occupiedValues({
    // On a dark tile the accent that fills a card can be hard to see.
    accent: colorOf(mode === "dark" ? "accent-text" : "accent", surface),
    surface,
    text: colorOf("text", surface),
    soft: colorOf("text-soft", surface),
    mode,
  });
  return { mode, values: { ...values, ...occupied } };
}

/** Light or dark, and the values that differ from those of the style. */
export function lookFor(
  hass: LookHass,
  config: LookConfig,
  { background, picture }: Own,
  mode?: Mode,
): Look {
  const look = usualLook(hass, config, mode);
  const values =
    background && backgroundValues(background, styleOf(config), look.mode, look.values, picture);
  return withOccupied({ ...look, values: { ...look.values, ...values } }, styleOf(config));
}

interface Painted {
  background: Background | undefined;
  /** The same for equal backgrounds of different copies. */
  content: string | undefined;
}

type RememberPainted = ReturnType<typeof remembered<Painted>>;
const rememberedPainted = new WeakMap<Backgrounds, RememberPainted>();

/** Kept for each `backgrounds`, because every card can carry a copy of the settings. */
function paintedAt(
  backgrounds: Backgrounds | undefined,
  style: StyleName,
  time: TimeOfDay,
): Painted {
  const read = (): Painted => {
    const background = paintableAt(backgrounds, style, time);
    return { background, content: JSON.stringify(background) };
  };
  // Written by hand, it can be anything.
  if (typeof backgrounds !== "object" || backgrounds === null) return read();
  const remember = rememberedPainted.get(backgrounds) ?? remembered<Painted>();
  rememberedPainted.set(backgrounds, remember);
  return remember([style, time], read);
}

const rememberedLook = remembered<Look>();

/**
 * Every card asks with every change of a state; Home Assistant has new `themes` for a new theme. The
 * background counts by its content: with its identity, each copy would be worked out and painted.
 */
function cachedLook(hass: LookHass, config: LookConfig, time: TimeOfDay): Look {
  const { accent_color, backgrounds } = config;
  const style = styleOf(config);
  const { background, content } = paintedAt(backgrounds, style, time);
  const picture =
    background && isPicture(background)
      ? pictureFor(hass, background.image, applyAgain)
      : undefined;
  const primaryColor = hass.selectedTheme?.primaryColor;
  const key = [hass.themes, primaryColor, style, accent_color, content, picture];
  return rememberedLook(key, () => lookFor(hass, config, { background, picture }));
}

let shown: Tokens = {};

/** Puts the values on the page, before those of the style, and takes the previous ones away. */
function show(values: Tokens): void {
  if (values === shown) return;
  const { style } = document.documentElement;
  for (const name of Object.keys(shown))
    if (!(name in values)) style.removeProperty(`--fh-${name}`);
  for (const [name, value] of Object.entries(values)) style.setProperty(`--fh-${name}`, value);
  shown = values;
}

/** What the page shows, for a picture that is there only later. */
let latest: { hass: LookHass; config: LookConfig } | undefined;

function applyAgain(): void {
  if (latest) applyLook(latest.hass, latest.config);
}

/**
 * Light or dark follows Home Assistant, in `theme` the page of the theme; the style the dashboard
 * that is shown, and the background the time of day.
 */
export function applyLook(hass: LookHass, config: LookConfig): void {
  latest = { hass, config };
  const { dataset } = document.documentElement;
  const time = timeOfDay(hass.states, new Date());
  const { mode, values } = cachedLook(hass, config, time);
  const style = styleOf(config);
  show(values);
  if (dataset.fhMode !== mode) dataset.fhMode = mode;
  if (dataset.fhStyle !== style) dataset.fhStyle = style;
  if (dataset.fhTime !== time) dataset.fhTime = time;
}
