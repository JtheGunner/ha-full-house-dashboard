import {
  BLACK,
  contrast,
  legibleOnAll,
  mix,
  parseColor,
  type Rgb,
  TEXT_RATIO,
  textOn,
  toCss,
  WHITE,
} from "./color";
import { filledValues } from "./filled";

type Mode = "light" | "dark";

interface ThemeColor {
  color: Rgb;
  /** From 0, see-through, to 1. */
  alpha: number;
}

/** The colours a theme is asked for, and what stands in for one it lacks. */
export type Fallback = Record<
  "background" | "surface" | "control" | "text" | "text-soft" | "line" | "accent",
  string
>;

export interface Look {
  mode: Mode;
  values: Record<string, string>;
}

const WARNING_TINT = 14;
const TRACK_TINT = 18;
const CONTROL_TINT = 7;
/** Two surfaces with less contrast than this look the same. */
const VISIBLE_RATIO = 1.03;

const amount = (text: string, whole: number): number =>
  text.endsWith("%") ? (Number(text.slice(0, -1)) / 100) * whole : Number(text);

/** `#rrggbbaa`, `rgb(…)` and `color(srgb …)`, which is how browsers write a mixed colour. */
function parseNotation(text: string): ThemeColor | undefined {
  const short = /^#([\da-f]{3})([\da-f])$/i.exec(text);
  const long = /^#([\da-f]{6})([\da-f]{2})$/i.exec(text);
  const [, hex, alphaHex] = long ?? short ?? [];
  if (hex && alphaHex) {
    const digits = alphaHex.length === 1 ? alphaHex.repeat(2) : alphaHex;
    return { color: parseColor(`#${hex}`)!, alpha: Number.parseInt(digits, 16) / 255 };
  }
  if (text.startsWith("#")) {
    const color = parseColor(text);
    return color && { color, alpha: 1 };
  }
  const [, name, content] = /^(rgba?|color)\((.*)\)$/i.exec(text) ?? [];
  if (!name || content === undefined) return undefined;
  const parts = content.split(/[\s,/]+/).filter(Boolean);
  const isMixed = name.toLowerCase() === "color";
  if (isMixed && parts.shift() !== "srgb") return undefined;
  if (parts.length < 3 || parts.length > 4) return undefined;
  const channels = parts
    .slice(0, 3)
    .map((part) => (isMixed ? amount(part, 1) * 255 : amount(part, 255)))
    .map((channel) => Math.min(255, Math.max(0, Math.round(channel))));
  const alpha = Math.min(1, Math.max(0, amount(parts[3] ?? "1", 1)));
  if (![...channels, alpha].every(Number.isFinite)) return undefined;
  return { color: [channels[0]!, channels[1]!, channels[2]!], alpha };
}

/** Lets the browser work out a colour in any other notation, such as `hsl(…)` or a name. */
function askBrowser(text: string): ThemeColor | undefined {
  const probe = document.createElement("fh-probe");
  probe.style.color = `color-mix(in srgb, ${text}, ${text})`;
  if (!probe.style.color) return undefined;
  document.head.append(probe);
  const { color } = getComputedStyle(probe);
  probe.remove();
  return parseNotation(color);
}

/** Reads a colour of a theme; nothing for what is none. */
export function readThemeColor(value: string): ThemeColor | undefined {
  const text = value.trim();
  return text ? (parseNotation(text) ?? askBrowser(text)) : undefined;
}

/** A control on a card of the same colour: a little closer to the text, unless that is hard to read. */
function besides(surface: Rgb, text: Rgb): Rgb {
  const closer = mix(text, CONTROL_TINT, surface);
  const isLegible = contrast(text, closer) >= TEXT_RATIO;
  return isLegible ? closer : mix(text === WHITE ? BLACK : WHITE, CONTROL_TINT, surface);
}

/**
 * The tokens of the style `theme`. A theme may name any colours, so each is checked: cards on which
 * the text of the page cannot be read are replaced, all other colours are made darker or lighter.
 */
export function themeLook(
  read: (name: string) => ThemeColor | undefined,
  fallback: Record<Mode, Fallback>,
  isDark: boolean,
  warningColor = "#be4a32",
): Look {
  const over = (name: string, ground: Rgb): Rgb | undefined => {
    const found = read(name);
    return found && mix(found.color, found.alpha * 100, ground);
  };
  const usual = fallback[isDark ? "dark" : "light"];
  const background =
    over("primary-background-color", isDark ? BLACK : WHITE) ?? parseColor(usual.background)!;
  // Home Assistant calls a dark theme without modes light, so only its page tells.
  const mode = contrast(BLACK, background) >= contrast(WHITE, background) ? "light" : "dark";
  const target = mode === "light" ? BLACK : WHITE;
  const own = fallback[mode];
  const ground = (color: Rgb | undefined, instead: string): Rgb =>
    color && contrast(target, color) >= TEXT_RATIO ? color : parseColor(instead)!;

  const surface = ground(over("card-background-color", background), own.surface);
  const wanted = ground(over("secondary-background-color", surface), own.control);
  const control = contrast(wanted, surface) < VISIBLE_RATIO ? besides(surface, target) : wanted;
  const grounds = [background, surface, control];

  const warning = legibleOnAll(parseColor(warningColor)!, grounds, TEXT_RATIO, target);
  const textGrounds = [...grounds, mix(warning, WARNING_TINT, surface)];
  const text = (name: string, instead: string): Rgb =>
    legibleOnAll(over(name, surface) ?? parseColor(instead)!, textGrounds, TEXT_RATIO, target);
  const strong = text("primary-text-color", own.text);
  const line = toCss(over("divider-color", surface) ?? parseColor(own.line)!);
  const accent = over("primary-color", surface) ?? parseColor(own.accent)!;

  return {
    mode,
    values: {
      background: toCss(background),
      header: toCss(background),
      popup: toCss(background),
      surface: toCss(surface),
      "surface-solid": toCss(surface),
      control: toCss(control),
      track: toCss(mix(strong, TRACK_TINT, surface)),
      text: toCss(strong),
      "text-soft": toCss(text("secondary-text-color", own["text-soft"])),
      line,
      shadow: `0 0 0 1px ${line}`,
      "shadow-solid": `0 0 0 1px ${line}`,
      warning: toCss(warning),
      "on-warning": toCss(textOn(warning)),
      // The warning is legible as it is.
      "tint-white": "0%",
      ...filledValues(accent, grounds, mode),
    },
  };
}
