export type Rgb = readonly [number, number, number];

export const BLACK: Rgb = [0, 0, 0];
export const WHITE: Rgb = [255, 255, 255];
export const INK: Rgb = [21, 24, 28];
/** The contrast that text needs, and that of icons, sliders and switches, see DESIGN.md. */
export const TEXT_RATIO = 4.5;
export const GRAPHIC_RATIO = 3;
const STEP_PERCENT = 2;

/** Reads `#rgb`, `#rrggbb` and `r, g, b`; nothing for anything else. */
export function parseColor(text: string): Rgb | undefined {
  const hex = /^#(?:([\da-f]{3})|([\da-f]{6}))$/i.exec(text.trim());
  const digits = hex?.[2] ?? hex?.[1]?.replace(/./g, "$&$&");
  const channels = digits
    ? [0, 2, 4].map((start) => Number.parseInt(digits.slice(start, start + 2), 16))
    : /^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*$/.exec(text)?.slice(1).map(Number);
  if (!channels) return undefined;
  const [red, green, blue] = channels.map((channel) => Math.min(255, channel));
  return [red!, green!, blue!];
}

export const toCss = (color: Rgb): string =>
  `#${color.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;

/** `percent` of `color`, the rest `other`, like `color-mix(in srgb, …)`. */
export function mix(color: Rgb, percent: number, other: Rgb): Rgb {
  const part = (index: 0 | 1 | 2): number =>
    Math.round((color[index] * percent + other[index] * (100 - percent)) / 100);
  return [part(0), part(1), part(2)];
}

/** How light a colour is as WCAG 2 defines it, from 0 to 1. */
export function luminance(color: Rgb): number {
  const [red, green, blue] = color.map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red! + 0.7152 * green! + 0.0722 * blue!;
}

/** The contrast of two colours as WCAG 2 defines it, from 1 to 21. */
export function contrast(a: Rgb, b: Rgb): number {
  const [darker, lighter] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (lighter! + 0.05) / (darker! + 0.05);
}

/** The colour, made darker or lighter only as far as it takes to stand out from the background. */
export function legible(color: Rgb, background: Rgb, ratio: number): Rgb {
  const target = contrast(BLACK, background) > contrast(WHITE, background) ? BLACK : WHITE;
  for (let percent = 100; percent > 0; percent -= STEP_PERCENT) {
    const candidate = mix(color, percent, target);
    if (contrast(candidate, background) >= ratio) return candidate;
  }
  return target;
}

/** The colour, moved towards `target` until it stands out from every one of the backgrounds. */
export function legibleOnAll(color: Rgb, grounds: Rgb[], ratio: number, target: Rgb): Rgb {
  for (let percent = 100; percent > 0; percent -= STEP_PERCENT) {
    const candidate = mix(color, percent, target);
    if (grounds.every((ground) => contrast(candidate, ground) >= ratio)) return candidate;
  }
  return target;
}

/** White text where it is legible on the colour, else dark text. */
export const textOn = (color: Rgb): Rgb =>
  contrast(WHITE, color) >= TEXT_RATIO ? WHITE : legible(INK, color, TEXT_RATIO);
