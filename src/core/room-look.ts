import { GROUNDS, LIGHT_GROUNDS } from "./accent";
import type { Backgrounds } from "./background";
import { ownGrounds } from "./background-paint";
import {
  contrast,
  INK,
  legible,
  legibleOnAll,
  luminance,
  mix,
  parseColor,
  type Rgb,
  textOn,
  toCss,
  WHITE,
} from "./color";
import { type Lamp, lampLight } from "./lamp-light";
import { declarations, type Mode, type StyleName } from "./tokens";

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
  /** The own ones, in front of which a tile of `sky` has to be legible, too. */
  backgrounds?: Backgrounds;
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

/** Legible on each of the backgrounds, which are all lighter or all darker than the colour. */
const onAll = (color: Rgb, grounds: Rgb[], ratio: number): string =>
  toCss(grounds.reduce((result, ground) => legible(result, ground, ratio), color));

/** The colour of the icon, and of what lies on a disc filled with it. */
const iconValues = (name: "icon-rest" | "icon-on", color: string): Record<string, string> => ({
  [name]: color,
  "on-icon": toCss(textOn(parseColor(color)!)),
});

function tinted(color: Rgb, mode: Mode, isLit: boolean): string {
  const { text, soft } = TEXTS[mode];
  const { base, rest, lit } = TINTS[mode];
  // A loud colour gives way until the quieter text is legible on it.
  const ground = (percent: number, on: string): Rgb =>
    legible(mix(color, percent, parseColor(on)!), parseColor(soft)!, TEXT_RATIO);
  if (!isLit) {
    const surface = ground(rest, base);
    const values = { surface: toCss(surface), text, "text-soft": soft, "accent-text": text };
    return declarations({
      ...values,
      ...iconValues("icon-rest", onAll(color, [surface], GRAPHIC_RATIO)),
    });
  }
  const [from, to] = lit.map((percent) => ground(percent, LIT_BASE[mode])) as [Rgb, Rgb];
  return declarations({
    "surface-on": `linear-gradient(155deg, ${toCss(from)}, ${toCss(to)})`,
    "text-on": text,
    "text-soft-on": soft,
    "control-on": mode === "light" ? "rgba(255, 255, 255, 0.38)" : "rgba(255, 255, 255, 0.11)",
    "accent-text": text,
    ...iconValues("icon-on", onAll(color, [from, to], GRAPHIC_RATIO)),
  });
}

/** `sky`: how many percent of the room's colour are in the middle of the glow, at most. */
const GLOW_PERCENT = { light: 26, dark: 58 };
/** How much of that is left at 62 % of the way to the edge, so that it fades softly. */
const GLOW_FADE = 0.35;
/** What is written on the glow, and how much of it is in soft text, in percent. */
const ON_GLOW = { light: { text: INK, soft: 82 }, dark: { text: WHITE, soft: 92 } };

/** A little more than text needs: the worst card alone does not always make the worst mixture. */
const SAFE_RATIO = TEXT_RATIO + 0.05;

/** As much of the colour as leaves soft text legible on the way there, because contrast can dip. */
function glowPercent(color: Rgb, grounds: Rgb[], mode: Mode): number {
  const { text, soft } = ON_GLOW[mode];
  const isLegible = (percent: number): boolean =>
    grounds.every((ground) => {
      const tile = mix(color, percent, ground);
      return contrast(mix(text, soft, tile), tile) >= SAFE_RATIO;
    });
  let percent = 0;
  while (percent < GLOW_PERCENT[mode] && isLegible(percent + 1)) percent += 1;
  return percent;
}

/** The glow lies on the surface of the style, which an own background may have changed. */
function glowing(color: Rgb, mode: Mode, backgrounds: Backgrounds | undefined): string {
  const own = ownGrounds(backgrounds, "sky", mode);
  const grounds = [parseColor(LIGHT_GROUNDS[mode].on)!, ...(own ? [own.on] : [])];
  const percent = glowPercent(color, grounds, mode);
  const { text, soft } = ON_GLOW[mode];
  // The darkest place of a light tile decides, the lightest one of a dark tile.
  const sign = mode === "light" ? 1 : -1;
  const worst = grounds
    .flatMap((ground) => Array.from({ length: percent + 1 }, (_, part) => mix(color, part, ground)))
    .reduce((a, b) => (sign * (luminance(a) - luminance(b)) <= 0 ? a : b));
  // On dark glass the icon is always the lighter one, see `groundsOf` in accent.ts.
  const tiles = mode === "light" ? [worst] : [worst, parseColor(GROUNDS.lamplight.dark)!];
  const icon = legibleOnAll(color, tiles, GRAPHIC_RATIO, text);
  const at = (share: number): string =>
    `rgba(${color.join(", ")}, ${Number(((percent * share) / 100).toFixed(3))})`;
  return declarations({
    glow: `${at(1)}, ${at(GLOW_FADE)} 62%, ${at(0)}`,
    "text-soft-on": `rgba(${text.join(", ")}, ${soft / 100})`,
    ...iconValues("icon-on", toCss(icon)),
  });
}

/** Sets the colours of a room tile, in the styles where a room has some. */
export function roomStyle(look: RoomLook): string {
  const { color, style, mode, isLit, lamps, themeColor, backgrounds } = look;
  const wanted = parseColor(color);
  if (!wanted) return "";
  if (style === "rooms") return tinted(wanted, mode, isLit);
  if (style === "sky") return isLit ? glowing(wanted, mode, backgrounds) : "";
  if (style !== "lamplight") return "";
  if (!isLit)
    return declarations(
      iconValues("icon-rest", onAll(wanted, [parseColor(TINTS[mode].base)!], GRAPHIC_RATIO)),
    );
  const { surface, text, soft } = lampLight(lamps, themeColor);
  return declarations({
    "surface-on": surface,
    "text-on": text,
    "text-soft-on": soft,
    "control-on": "rgba(255, 255, 255, 0.34)",
    "accent-text": text,
    ...iconValues("icon-on", text),
  });
}
