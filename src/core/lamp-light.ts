import { contrast, legible, mix, parseColor, type Rgb, toCss } from "./color";

/** A lamp that is on: its colour, and its brightness in percent. */
export interface Lamp {
  color: string;
  brightness: number;
}

/** What a tile in the light of its lamps looks like; it is bright in the dark, too. */
export interface LampLight {
  /** A `background`. */
  surface: string;
  text: string;
  soft: string;
}

interface Tile {
  /** What the colour of a light is mixed with. */
  base: Rgb;
  /** The tile under the lights, from the top to the bottom. */
  ground: readonly [string, string];
  text: string;
  soft: string;
}

const WHITE: Rgb = [255, 255, 255];
const WARM: Tile = {
  base: [255, 243, 220],
  ground: ["#fff8ea", "#ffeccb"],
  text: "#2a1a08",
  soft: "#3a280c",
};
/** The light of a white lamp gets as much of this as it takes to tell a lit tile from a white one. */
const GLOW: Rgb = [255, 220, 168];
const GLOW_RATIO = 1.25;
const GLOW_STEP = 5;
/** How many percent of the colour of the theme are on the white tile. */
const THEME_GROUND = [8, 17] as const;
const THEME_TEXT = { text: "#15181c", soft: "#262c33" };
/** A theme in white or a pale colour gets as dark as it takes to tell a lit tile from a white one. */
const THEME_RATIO = 1.6;

/** Where the light comes from, in percent of the width. */
const PLACES = [92, 50, 8];
/** How many percent of a light are its own colour. */
const MUTED = 62;
/** More than the 4.5 for text, because lights that meet are darker than each of them. */
const LIGHT_RATIO = 6;
/** How the light fades: the share of its strength that is left, and where. */
const FADE = [
  [0.55, 38],
  [0.16, 72],
] as const;

const round = (value: number): number => Math.round(value * 1000) / 1000;

function glowing(color: Rgb): Rgb {
  for (let percent = 100; percent > 0; percent -= GLOW_STEP) {
    const candidate = mix(color, percent, GLOW);
    if (contrast(candidate, WHITE) >= GLOW_RATIO) return candidate;
  }
  return GLOW;
}

function themed(color: Rgb): Tile {
  const [top, bottom] = THEME_GROUND.map((percent) => toCss(mix(color, percent, WHITE)));
  return { ...THEME_TEXT, base: WHITE, ground: [top!, bottom!] };
}

/**
 * The light of the lamps of a room, from above the upper edge. A lamp keeps its place in the list
 * also while it is off (`undefined`), so that switching one never moves another. With the colour of
 * a theme all of them shine in that one.
 */
export function lampLight(lamps: (Lamp | undefined)[], theme?: Rgb): LampLight {
  const themeColor = theme && legible(theme, WHITE, THEME_RATIO);
  const { base, ground, text, soft } = themeColor ? themed(themeColor) : WARM;
  // The more lamps are on, the less each of them adds: many together stay as soft as a few.
  const share = 1 / Math.max(1, lamps.filter(Boolean).length / 2);
  const lights = lamps.flatMap((lamp, index) => {
    const color = lamp && (themeColor ?? parseColor(lamp.color));
    if (!color) return [];
    const { brightness } = lamp;
    // Deep colours get lighter, because the text of the tile lies on them.
    const muted = mix(color, MUTED, base);
    const light = themeColor ? muted : glowing(muted);
    const channels = legible(light, parseColor(soft)!, LIGHT_RATIO).join(", ");
    const size = `${round(60 + 0.4 * brightness)}% ${round(85 + 0.5 * brightness)}%`;
    const strength = 1 - (1 - (50 + 0.35 * brightness) / 100) ** share;
    const stops = [
      `rgba(${channels}, ${round(strength)})`,
      ...FADE.map(([left, at]) => `rgba(${channels}, ${round(strength * left)}) ${at}%`),
      `rgba(${channels}, 0)`,
    ];
    return `radial-gradient(${size} at ${PLACES[index % PLACES.length]}% -12%, ${stops.join(", ")})`;
  });
  const surface = [...lights, `linear-gradient(200deg, ${ground.join(", ")})`].join(", ");
  return { surface, text, soft };
}
