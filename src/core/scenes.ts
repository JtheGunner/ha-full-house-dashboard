import { mix, parseColor, toCss } from "./color";
import { TIMES, type TimeOfDay } from "./time-of-day";

/**
 * What lies behind the page in the styles that follow the time of day, described in DESIGN.md. Each
 * picture is one value for `background`, made of gradients and small drawings.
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
const PAGE = { light: "#fbfbfc", dark: "#101215" };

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
  tones: readonly [string, string, string];
  hills: string;
}

export const SKY: PerTime<Sky> = {
  light: {
    morning: { text: "#2c1a1c", tones: ["#f7b48f", "#f9d3b4", "#e7dfe0"], hills: "#b98f8c" },
    day: { text: "#0f2230", tones: ["#7fc0ea", "#b5dcf3", "#dcebf1"], hills: "#7fae9e" },
    evening: { text: "#2a1636", tones: ["#cdbbea", "#f2c8cb", "#fbdfc0"], hills: "#a97d9c" },
    night: { text: "#141a38", tones: ["#a5b4e3", "#c3ccee", "#dfe2f3"], hills: "#7f8cbf" },
  },
  dark: {
    morning: { text: "#ffffff", tones: ["#2f1c2b", "#553038", "#5b3a3a"], hills: "#1c1219" },
    day: { text: "#ffffff", tones: ["#0c2438", "#153c53", "#1d4a5c"], hills: "#0b1f28" },
    evening: { text: "#ffffff", tones: ["#15122f", "#372044", "#5a3040"], hills: "#170d1e" },
    night: { text: "#ffffff", tones: ["#060a1a", "#0d142e", "#141d3c"], hills: "#04070f" },
  },
};
/** The sun, at night the moon. */
const SUN: Record<TimeOfDay, string> = {
  morning: "#fff0d2",
  day: "#fff6cf",
  evening: "#ffd9a6",
  night: "#f6f8ff",
};
const STARS_OPACITY: Partial<Record<TimeOfDay, number>> = { evening: 0.35, night: 0.9 };
/** Place and radius of each star. */
const STARS = [
  ["12% 13%", 1.5],
  ["28% 29%", 1],
  ["41% 8%", 2],
  ["57% 20%", 1],
  ["69% 11%", 1.5],
  ["83% 31%", 1],
  ["93% 18%", 2],
] as const;

const HILLS = [
  [0.35, "M0 150C180 40 330 60 520 140S900 40 1200 120V400H0Z"],
  [0.5, "M0 240C220 150 420 250 640 200S1010 130 1200 220V400H0Z"],
  [0.8, "M0 320C260 250 520 340 760 290S1080 270 1200 310V400H0Z"],
] as const;

interface Scene {
  background: string;
  header: string;
  text?: string;
}

function glow(mode: Mode, time: TimeOfDay): Scene {
  const [top, next] = GLOW[mode][time];
  const background = `linear-gradient(180deg, ${top}, ${next} 189px, ${PAGE[mode]} 420px)`;
  return { background, header: top };
}

function disc(mode: Mode, time: TimeOfDay): Scene {
  const [page, color] = DISC[mode][time];
  const ring = (percent: number): string =>
    toCss(mix(parseColor(color)!, percent, parseColor(page)!));
  const circles = `${color} 230px, ${ring(52)} 231px 320px, ${ring(18)} 321px 420px, ${page} 421px`;
  return { background: `radial-gradient(circle at ${DISC_PLACE[time]}, ${circles})`, header: page };
}

function hills(color: string): string {
  const paths = HILLS.map(([opacity, path]) => `<path opacity='${opacity}' d='${path}'/>`).join("");
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 400' preserveAspectRatio='none' fill='${color}'>${paths}</svg>`;
  return `url("data:image/svg+xml,${svg.replaceAll("#", "%23").replaceAll("<", "%3C").replaceAll(">", "%3E")}")`;
}

function sky(mode: Mode, time: TimeOfDay): Scene {
  const { text, tones, hills: ground } = SKY[mode][time];
  const channels = parseColor(SUN[time])!.join(", ");
  const size = "var(--fh-size-sun)";
  const sun =
    `radial-gradient(circle at var(--fh-place-sun), ${SUN[time]} ${size}, ` +
    `rgba(${channels}, 0.42) calc(${size} + 1px), rgba(${channels}, 0) calc(${size} * 1.9))`;
  const opacity = STARS_OPACITY[time];
  const stars = opacity
    ? STARS.map(
        ([place, radius]) =>
          `radial-gradient(circle at ${place}, rgba(255, 255, 255, ${opacity}) ${radius / 2}px, transparent ${radius + 0.5}px)`,
      )
    : [];
  const background = [
    `${hills(ground)} bottom / 100% min(46%, 50vh) no-repeat`,
    sun,
    ...stars,
    `linear-gradient(180deg, ${tones[0]}, ${tones[1]} 46%, ${tones[2]})`,
  ].join(", ");
  return { background, header: tones[0], text };
}

const PAINT = { lamplight: glow, rooms: disc, sky };

/** One rule per style, light or dark, and time of day. */
export function sceneCss(): string {
  const rules = SCENE_STYLES.flatMap((style) =>
    (["light", "dark"] as const).flatMap((mode) =>
      TIMES.map((time) => {
        const values = Object.entries(PAINT[style](mode, time))
          .map(([name, value]) => `--fh-${name}: ${value};`)
          .join(" ");
        return `:root[data-fh-style="${style}"][data-fh-mode="${mode}"][data-fh-time="${time}"] { ${values} }`;
      }),
    ),
  );
  return [
    // At the right edge, above the cards: text in front of the sun could not be read.
    ":root { --fh-size-sun: 24px; --fh-place-sun: calc(100% - 56px) 46px; }",
    // On a phone it stands beside the title, which leaves room for it, see header-card.ts.
    "@media (max-width: 600px) { :root { --fh-size-sun: 19px; --fh-place-sun: calc(100% - 43px) 44px; } }",
    ...rules,
  ].join("\n");
}
