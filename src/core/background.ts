/**
 * The own backgrounds of `backgrounds` in the configuration: one per style, for the whole day or
 * per time of day.
 */
import { parseColor, toCss, type Rgb } from "./color";
import { isRecord } from "./config";
import type { LocaleKey } from "./i18n";
import { en } from "./locales/en";
import { TIMES, type TimeOfDay } from "./time-of-day";
import { STYLE_NAMES, type StyleName } from "./tokens";

export interface ColorsBackground {
  /** Each a colour, optionally followed by its place in percent. */
  colors: string[];
  shape?: "linear" | "radial";
  /** CSS degrees; counts for `linear` only. */
  angle?: number;
}

export interface PictureBackground {
  image: string;
  /** In percent. */
  veil?: number;
}

export type Background = ColorsBackground | PictureBackground;
export type StyleBackground = Background | Partial<Record<TimeOfDay, Background>>;
export type Backgrounds = Partial<Record<StyleName, StyleBackground | null>>;

export interface Stop {
  color: Rgb;
  /** From 0 to 100. */
  place: number;
}

export const MAX_COLORS = 8;

// A key with the value `undefined` counts as absent, here and wherever a configuration is read.
export const isPicture = (background: Background): background is PictureBackground =>
  (background as Partial<PictureBackground>).image !== undefined;

export const isWholeDay = (own: StyleBackground): own is Background => {
  const { colors, image } = own as Partial<ColorsBackground & PictureBackground>;
  return colors !== undefined || image !== undefined;
};

/** A colour without a place. `parseColor` cuts a channel above 255 off; here it is a mistake. */
export function readPlainColor(text: string): Rgb | undefined {
  const channels = text.trim().startsWith("#") ? [] : text.split(",");
  return channels.some((channel) => Number(channel) > 255) ? undefined : parseColor(text);
}

/**
 * A colour and, after its last space, maybe a place. A number after a comma is a channel of
 * `r, g, b`, not a place.
 */
const PLACED = /^(.*[^,\s])\s+(\d+(?:\.\d+)?)$/;

function readColor(text: string): { color: Rgb; place?: number } | undefined {
  const [, written = text, place] = PLACED.exec(text.trim()) ?? [];
  const color = readPlainColor(written);
  if (!color) return undefined;
  if (place === undefined) return { color };
  return Number(place) <= 100 ? { color, place: Number(place) } : undefined;
}

/** Sorted by place, equal places in the written order. */
export function readStops(colors: string[]): Stop[] {
  const last = Math.max(1, colors.length - 1);
  return colors
    .flatMap((text, index) => {
      const read = readColor(text);
      return read ? [{ color: read.color, place: read.place ?? (index * 100) / last }] : [];
    })
    .sort((a, b) => a.place - b.place);
}

export const writeStop = ({ color, place }: Stop): string => `${toCss(color)} ${place}`;

export function backgroundAt(
  backgrounds: Backgrounds | undefined,
  style: StyleName,
  time: TimeOfDay,
): Background | undefined {
  const own = backgrounds?.[style];
  if (!own) return undefined;
  return isWholeDay(own) ? own : own[time];
}

/** The blocks with a mistake that were reported, by content, because every card can have a copy. */
const reported = new Set<string>();

function report(backgrounds: unknown, { path, message }: Problem): void {
  const content = JSON.stringify(backgrounds);
  if (reported.has(content)) return;
  reported.add(content);
  const where = ["backgrounds", path].filter(Boolean).join(".");
  console.warn(`Full House: no own background is shown. ${where} ${en[message] as string}`);
}

/**
 * The same, but nothing where there is a mistake anywhere: a block written by hand is not checked
 * before. The reason is in the console.
 */
export function paintableAt(
  backgrounds: Backgrounds | undefined,
  style: StyleName,
  time: TimeOfDay,
): Background | undefined {
  const problem = backgroundProblem(backgrounds);
  if (!problem) return backgroundAt(backgrounds, style, time);
  report(backgrounds, problem);
  return undefined;
}

/**
 * Whether the address is a path of this Home Assistant. Browsers read a backslash as a slash and
 * drop tabs and line breaks, so both could turn an address that begins with one slash into the
 * address of another host.
 */
export const isOwnAddress = (address: string): boolean => /^\/(?![/\\])[^\t\n\r]*$/.test(address);

/** An address of this Home Assistant, or a picture of one of its media sources. */
const isImage = (image: string): boolean =>
  isOwnAddress(image) || /^media-source:\/\/.[^\t\n\r]*$/.test(image);

type Check = (value: unknown) => LocaleKey | undefined;

const checkColors: Check = (colors) =>
  Array.isArray(colors) &&
  colors.length >= 1 &&
  colors.length <= MAX_COLORS &&
  colors.every((color) => typeof color === "string" && readColor(color))
    ? undefined
    : "config_background_colors";

const checkImage: Check = (image) => {
  if (typeof image !== "string") return "config_background_image";
  // A camera is a stream, which never finishes loading.
  if (image.startsWith("media-source://camera/")) return "config_background_camera";
  return isImage(image) ? undefined : "config_background_image";
};

const COLORS_CHECKS: Record<string, Check> = {
  colors: checkColors,
  shape: (shape) =>
    shape === "linear" || shape === "radial" ? undefined : "config_background_shape",
  angle: (angle) => (Number.isFinite(angle) ? undefined : "config_background_angle"),
};

const PICTURE_CHECKS: Record<string, Check> = {
  image: checkImage,
  veil: (veil) =>
    typeof veil === "number" && veil >= 0 && veil <= 100 ? undefined : "config_background_veil",
};

/** Settings that belong to the other kind of background; their own text says which. */
const MISPLACED: Record<string, LocaleKey> = {
  shape: "config_background_shape",
  angle: "config_background_angle",
  veil: "config_background_veil",
};

interface Problem {
  path: string;
  message: LocaleKey;
}

const entriesOf = (record: Record<string, unknown>): [string, unknown][] =>
  Object.entries(record).filter(([, value]) => value !== undefined);

/** One background: either colours or a picture, with what belongs to it. */
function problemOfOne(background: unknown, path: string): Problem | undefined {
  const mistake: Problem = { path, message: "config_background" };
  if (!isRecord(background)) return mistake;
  const isColors = background.colors !== undefined;
  if (isColors === (background.image !== undefined)) return mistake;
  const checks = isColors ? COLORS_CHECKS : PICTURE_CHECKS;
  for (const [key, value] of entriesOf(background)) {
    // `hasOwn`, so that a key such as `toString` is not found in the prototype.
    const message = Object.hasOwn(checks, key)
      ? checks[key]!(value)
      : Object.hasOwn(MISPLACED, key)
        ? MISPLACED[key]
        : mistake.message;
    if (message) return { path: message === mistake.message ? path : `${path}.${key}`, message };
  }
  return undefined;
}

const isTime = (key: string): boolean => (TIMES as readonly string[]).includes(key);

/** A style has one background for the whole day, or one for each of some times of day. */
function problemOfStyle(own: unknown, style: string): Problem | undefined {
  if (own === null) return undefined;
  if (!isRecord(own)) return { path: style, message: "config_background" };
  const entries = entriesOf(own);
  if (!entries.every(([key]) => isTime(key))) return problemOfOne(own, style);
  for (const [time, background] of entries) {
    const problem = problemOfOne(background, `${style}.${time}`);
    if (problem) return problem;
  }
  return undefined;
}

/** The first mistake, as path below `backgrounds` and text. */
export function backgroundProblem(backgrounds: unknown): Problem | undefined {
  if (backgrounds === undefined) return undefined;
  if (!isRecord(backgrounds)) return { path: "", message: "config_background_style" };
  for (const [style, own] of entriesOf(backgrounds)) {
    if (!(STYLE_NAMES as string[]).includes(style))
      return { path: style, message: "config_background_style" };
    const problem = problemOfStyle(own, style);
    if (problem) return problem;
  }
  return undefined;
}
