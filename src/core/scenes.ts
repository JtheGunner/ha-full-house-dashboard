import { mix, parseColor, type Rgb, toCss } from "./color";
import { TIMES, type TimeOfDay } from "./time-of-day";
import type { StyleName } from "./tokens";

/**
 * What lies behind the page in the styles that follow the time of day, described in DESIGN.md. Each
 * picture is one value for `background`, made of gradients.
 */

export const SCENE_STYLES = ["lamplight", "rooms", "sky"] as const;

type Mode = "light" | "dark";
type PerTime<T> = Record<Mode, Record<TimeOfDay, T>>;

/** `lamplight`: two tones from the upper edge, which fade into the page. */
export const GLOW: PerTime<readonly [string, string]> = {
  light: {
    morning: ["#ffd9c2", "#fdeee3"],
    day: ["#c3e2f7", "#e6f3fb"],
    evening: ["#d9d0f0", "#fbe6da"],
    night: ["#cdd3f1", "#e9ebf8"],
  },
  dark: {
    morning: ["#4a2f3a", "#251d25"],
    day: ["#173a52", "#14242f"],
    evening: ["#3c2458", "#2a1c30"],
    night: ["#1a2350", "#131829"],
  },
};
/** The plain page of the styles that have no colour of their own there. */
export const PAGE = { light: "#fbfbfc", dark: "#101215" };

/** `rooms`: the page and a large disc on it. */
export const DISC: PerTime<readonly [string, string]> = {
  light: {
    morning: ["#fdf5ef", "#fbe0cd"],
    day: ["#f3f8fb", "#fdf1cb"],
    evening: ["#faf2f4", "#f5d3c4"],
    night: ["#eef0f8", "#d6dcf0"],
  },
  dark: {
    morning: ["#17130f", "#33241c"],
    day: ["#0f1519", "#2a2a1c"],
    evening: ["#161118", "#3a222c"],
    night: ["#0b0e16", "#26304c"],
  },
};
/** The middle of the disc. */
const DISC_PLACE: Record<TimeOfDay, string> = {
  morning: "110px 350px",
  day: "50% -20px",
  evening: "calc(100% - 100px) 320px",
  night: "calc(100% - 190px) 40px",
};

interface Sky {
  text: string;
  /** From the upper edge to the lower one. */
  tones: readonly [string, string, string, string];
  /** The soft light on the air, as "r, g, b". */
  light: string;
  /** How much of the light there is in its middle. */
  strength: number;
}

/** A dark sky takes much less of the light, else soft text on a card that is on is lost. */
const STRENGTH = { light: 0.8, dark: 0.2 };

export const SKY: PerTime<Sky> = {
  light: {
    morning: {
      text: "#2c1a1c",
      tones: ["#f7b48f", "#f9d3b4", "#e7dfe0", "#efd9dc"],
      light: "255, 240, 210",
      strength: STRENGTH.light,
    },
    day: {
      text: "#0f2230",
      tones: ["#7fc0ea", "#b5dcf3", "#dcebf1", "#d6ece6"],
      light: "255, 246, 207",
      strength: STRENGTH.light,
    },
    evening: {
      text: "#2a1636",
      tones: ["#cdbbea", "#f2c8cb", "#fbdfc0", "#f6d3c9"],
      light: "255, 217, 166",
      strength: STRENGTH.light,
    },
    night: {
      text: "#141a38",
      tones: ["#a5b4e3", "#c3ccee", "#dfe2f3", "#d6d5ef"],
      light: "246, 248, 255",
      strength: STRENGTH.light,
    },
  },
  dark: {
    morning: {
      text: "#ffffff",
      tones: ["#2f1c2b", "#553038", "#472d2d", "#3d2733"],
      light: "224, 140, 105",
      strength: STRENGTH.dark,
    },
    day: {
      text: "#ffffff",
      tones: ["#0c2438", "#153c53", "#1d4a5c", "#16384a"],
      light: "120, 190, 205",
      strength: STRENGTH.dark,
    },
    evening: {
      text: "#ffffff",
      tones: ["#15122f", "#372044", "#4e2a37", "#3a2140"],
      light: "226, 132, 105",
      strength: STRENGTH.dark,
    },
    night: {
      text: "#ffffff",
      tones: ["#060a1a", "#0d142e", "#141d3c", "#101935"],
      light: "130, 150, 220",
      strength: STRENGTH.dark,
    },
  },
};
/** Where each tone lies, from the upper edge (0) to the lower one (1). */
const TONE_PLACES = [0, 0.42, 0.74, 1] as const;
/** The middle of the light, across and down the page, in percent: it wanders through the day. */
const LIGHT_PLACE: Record<TimeOfDay, readonly [number, number]> = {
  morning: [0, 78],
  day: [70, 0],
  evening: [100, 70],
  night: [20, 0],
};
/** How far the light reaches, across and down, in percent of the page. */
const LIGHT_REACH = [110, 55] as const;
const STARS_OPACITY: Partial<Record<TimeOfDay, number>> = { evening: 0.25, night: 0.63 };
/** Place and radius of each star, all at the very top, where only the title stands. */
const STARS = [
  ["12% 3%", 1.2],
  ["30% 5%", 0.8],
  ["48% 2.5%", 1.4],
  ["66% 5.5%", 0.8],
  ["84% 3.5%", 1.2],
] as const;

/** The air without the light, at a height from 0 to 1. */
function airAt(tones: Sky["tones"], height: number): Rgb {
  const next = TONE_PLACES.findIndex((place, index) => index > 0 && height <= place);
  const [from, to] = [TONE_PLACES[next - 1]!, TONE_PLACES[next]!];
  const share = (100 * (height - from)) / (to - from);
  return mix(parseColor(tones[next]!)!, share, parseColor(tones[next - 1]!)!);
}

/**
 * The page of `sky` at every 0.5 % of its height, without the light and with as much of it as
 * reaches that height, for what has to be legible there. Wider steps miss the worst place.
 */
export function skyColors(mode: Mode, time: TimeOfDay): Rgb[] {
  const { tones, light, strength } = SKY[mode][time];
  const middle = LIGHT_PLACE[time][1];
  return Array.from({ length: 201 }, (_, step) => step / 2).flatMap((percent) => {
    const air = airAt(tones, percent / 100);
    const near = Math.max(0, 1 - Math.abs(percent - middle) / LIGHT_REACH[1]);
    return [air, mix(parseColor(light)!, 100 * strength * near, air)];
  });
}

interface Scene {
  background: string;
  /** The colour at the upper edge, for the bar of Home Assistant where it can show no picture. */
  header: string;
  /** What that bar shows of the background, see page.ts. */
  "header-image": string;
  /** The background runs on below the bar, so nothing may draw a line there. */
  "header-shadow": string;
  text?: string;
}

/** The bar shows the same value. */
export const ALL_IN_BAR = { "header-image": "var(--fh-background)", "header-shadow": "none" };

type SceneStyle = (typeof SCENE_STYLES)[number];

const isScene = (style: StyleName): style is SceneStyle =>
  (SCENE_STYLES as readonly string[]).includes(style);

const COLORS: Record<SceneStyle, (mode: Mode, time: TimeOfDay) => string[]> = {
  lamplight: (mode, time) => [...GLOW[mode][time], PAGE[mode]],
  rooms: (mode, time) => [...DISC[mode][time]],
  sky: (mode, time) => [...SKY[mode][time].tones],
};

type OfLook<T> = (style: StyleName, mode: Mode, time: TimeOfDay) => T;

/** The colours of the built-in background, the one at the upper edge first. */
export const sceneColors: OfLook<string[]> = (style, mode, time) =>
  isScene(style) ? COLORS[style](mode, time) : [PAGE[mode]];

function glow(mode: Mode, time: TimeOfDay): string {
  const [top, next] = GLOW[mode][time];
  return `linear-gradient(180deg, ${top}, ${next} 189px, ${PAGE[mode]} 420px)`;
}

function disc(mode: Mode, time: TimeOfDay): string {
  const [page, color] = DISC[mode][time];
  const ring = (percent: number): string =>
    toCss(mix(parseColor(color)!, percent, parseColor(page)!));
  const circles = `${color} 230px, ${ring(52)} 231px 320px, ${ring(18)} 321px 420px, ${page} 421px`;
  return `radial-gradient(circle at ${DISC_PLACE[time]}, ${circles})`;
}

function sky(mode: Mode, time: TimeOfDay): string {
  const { tones, light, strength } = SKY[mode][time];
  const opacity = STARS_OPACITY[time];
  const stars = opacity
    ? STARS.map(
        ([place, radius]) =>
          `radial-gradient(circle at ${place}, rgba(255, 255, 255, ${opacity}) ${radius / 2}px, transparent ${radius + 0.5}px)`,
      )
    : [];
  const [across, down] = LIGHT_PLACE[time];
  const shine = `radial-gradient(${LIGHT_REACH[0]}% ${LIGHT_REACH[1]}% at ${across}% ${down}%, rgba(${light}, ${strength}), transparent)`;
  const stops = tones.map((tone, index) => {
    const place = TONE_PLACES[index]!;
    return place > 0 && place < 1 ? `${tone} ${place * 100}%` : tone;
  });
  const air = `linear-gradient(180deg, ${stops.join(", ")})`;
  return [...stars, shine, air].join(", ");
}

const PAINT = { lamplight: glow, rooms: disc, sky };

/**
 * The built-in background as a value for `background`. Page and preview both get it through
 * `sceneValues`: the page by `sceneCss`, the preview by `styleTokens`.
 */
export const sceneBackground: OfLook<string> = (style, mode, time) =>
  isScene(style) ? PAINT[style](mode, time) : PAGE[mode];

/** What depends on the time of day. */
export const sceneValues: OfLook<Partial<Scene>> = (style, mode, time) =>
  isScene(style)
    ? {
        background: sceneBackground(style, mode, time),
        header: sceneColors(style, mode, time)[0]!,
        ...ALL_IN_BAR,
        ...(style === "sky" && { text: SKY[mode][time].text }),
      }
    : {};

/** One rule per style, light or dark, and time of day. */
export function sceneCss(): string {
  const rules = SCENE_STYLES.flatMap((style) =>
    (["light", "dark"] as const).flatMap((mode) =>
      TIMES.map((time) => {
        const values = Object.entries(sceneValues(style, mode, time))
          .map(([name, value]) => `--fh-${name}: ${value};`)
          .join(" ");
        return `:root[data-fh-style="${style}"][data-fh-mode="${mode}"][data-fh-time="${time}"] { ${values} }`;
      }),
    ),
  );
  return rules.join("\n");
}
