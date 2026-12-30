import { legible, mix, parseColor, type Rgb, toCss } from "./color";
import { type Lamp, lampLight } from "./lamp-light";
import type { StyleName } from "./tokens";

type Mode = "light" | "dark";

interface RoomLook {
  /** The colour of the room. */
  color: string;
  style: StyleName;
  mode: Mode;
  isLit: boolean;
  /** One for each light of the room, nothing for one that is off. */
  lamps: (Lamp | undefined)[];
  /** In `lamplight`, all lamps shine in this colour instead of their own. */
  themeColor?: Rgb;
}

const TEXT_RATIO = 4.5;
const GRAPHIC_RATIO = 3;

/** `rooms`: how many percent of the room's colour are on the tile; a lit one goes from one to the other. */
const TINTS = {
  light: { base: "#ffffff", rest: 13, lit: [30, 42] },
  dark: { base: "#191c20", rest: 20, lit: [46, 36] },
} as const;
const LIT_BASE = { light: "#ffffff", dark: "#23262c" };
const TEXTS = {
  light: { text: "#15181c", soft: "#4b535d" },
  dark: { text: "#f2f4f6", soft: "#c3cad2" },
};

const declarations = (values: Record<string, string>): string =>
  Object.entries(values)
    .map(([name, value]) => `--fh-${name}: ${value};`)
    .join(" ");

/** Legible on each of the backgrounds, which are all lighter or all darker than the colour. */
const onAll = (color: Rgb, grounds: Rgb[], ratio: number): string =>
  toCss(grounds.reduce((result, ground) => legible(result, ground, ratio), color));

function tinted(color: Rgb, mode: Mode, isLit: boolean): string {
  const { text, soft } = TEXTS[mode];
  const { base, rest, lit } = TINTS[mode];
  // A loud colour gives way until the quieter text is legible on it.
  const ground = (percent: number, on: string): Rgb =>
    legible(mix(color, percent, parseColor(on)!), parseColor(soft)!, TEXT_RATIO);
  if (!isLit) {
    const surface = ground(rest, base);
    const values = { surface: toCss(surface), text, "text-soft": soft, "accent-text": text };
    return declarations({ ...values, "icon-rest": onAll(color, [surface], GRAPHIC_RATIO) });
  }
  const [from, to] = lit.map((percent) => ground(percent, LIT_BASE[mode])) as [Rgb, Rgb];
  return declarations({
    "surface-on": `linear-gradient(155deg, ${toCss(from)}, ${toCss(to)})`,
    "text-on": text,
    "text-soft-on": soft,
    "control-on": mode === "light" ? "rgba(255, 255, 255, 0.38)" : "rgba(255, 255, 255, 0.11)",
    "accent-text": text,
    "icon-on": onAll(color, [from, to], GRAPHIC_RATIO),
  });
}

/** Sets the colours of a room tile, in the styles where a room has some. */
export function roomStyle({ color, style, mode, isLit, lamps, themeColor }: RoomLook): string {
  const wanted = parseColor(color);
  if (!wanted) return "";
  if (style === "rooms") return tinted(wanted, mode, isLit);
  if (style !== "lamplight") return "";
  if (!isLit)
    return declarations({
      "icon-rest": onAll(wanted, [parseColor(TINTS[mode].base)!], GRAPHIC_RATIO),
    });
  const { surface, text, soft } = lampLight(lamps, themeColor);
  return declarations({
    "surface-on": surface,
    "text-on": text,
    "text-soft-on": soft,
    "control-on": "rgba(255, 255, 255, 0.34)",
    "accent-text": text,
    "icon-on": text,
  });
}
