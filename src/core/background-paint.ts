/** Turns an own background into the values that `applyLook` puts on the page. */
import { SKY_AT_REST } from "./accent";
import {
  type Background,
  type Backgrounds,
  type ColorsBackground,
  isPicture,
  paintableAt,
  readStops,
  type Stop,
} from "./background";
import {
  adaptStops,
  colorsOf,
  groundsOver,
  type Layer,
  restGlass,
  softShare,
  type Surfaces,
} from "./background-legible";
import {
  BLACK,
  contrast,
  legibleOnAll,
  luminance,
  mix,
  parseColor,
  type Rgb,
  TEXT_RATIO,
  toCss,
  WHITE,
} from "./color";
import { filledValues } from "./filled";
import { ALL_IN_BAR, PAGE } from "./scenes";
import { readThemeColor } from "./theme-colors";
import { TIMES } from "./time-of-day";
import { ACCENT, isPlain, type StyleName, STYLES, type Tokens } from "./tokens";

type Mode = "light" | "dark";

/** A picture that is loaded. */
export interface Picture {
  url: string;
  /** Width by height. */
  ratio: number;
}

/** A token of the look, or else of the style; what refers to another token is followed. */
function layerOf(name: string, style: StyleName, mode: Mode, values: Tokens): Layer {
  const { shared, [mode]: ofMode } = STYLES[style];
  const all: Tokens = { "accent-base": ACCENT.base, ...shared, ...ofMode, ...values };
  const value = all[name]!;
  const other = /^var\(--fh-([a-z-]+)\)$/.exec(value)?.[1];
  return other ? layerOf(other, style, mode, values) : readThemeColor(value)!;
}

type SurfacesOf = (style: StyleName, mode: Mode, values: Tokens, isPicture: boolean) => Surfaces;

/**
 * What the text of a style lies on. `values` are those the look has already; they come before the
 * values of the style.
 */
export const surfacesOf: SurfacesOf = (style, mode, values) => {
  const layer = (name: string): Layer => layerOf(name, style, mode, values);
  const page = parseColor(values.background ?? PAGE[mode])!;
  const rest = layer("surface-rest");
  const target = contrast(BLACK, page) >= contrast(WHITE, page) ? BLACK : WHITE;
  const grounds = [page, mix(rest.color, rest.alpha * 100, page)];
  return {
    page,
    // The text of a theme gives way where it is hard to read even on its plain page.
    text: legibleOnAll(layer("text").color, grounds, TEXT_RATIO, target),
    textOn: layer("text-on").color,
    rest,
    on: layer("surface-on"),
  };
};

interface Adapted {
  stops: Stop[];
  pages: Rgb[];
  /** With the glass that is needed in front of these colours. */
  surfaces: Surfaces;
  isDenser: boolean;
}

function adapt(own: ColorsBackground, style: StyleName, mode: Mode, values: Tokens): Adapted {
  const usual = surfacesOf(style, mode, values, false);
  const stops = adaptStops(readStops(own.colors), usual);
  const pages = colorsOf(stops);
  const isDarkSky = style === "sky" && mode === "dark";
  const rest = isDarkSky ? restGlass(pages, usual, parseColor(SKY_AT_REST)!) : usual.rest;
  return { stops, pages, surfaces: { ...usual, rest }, isDenser: rest !== usual.rest };
}

function gradient({ shape, angle = 180 }: ColorsBackground, stops: Stop[]): string {
  const [first] = stops;
  const both = stops.length > 1 ? stops : [0, 100].map((place) => ({ ...first!, place }));
  const list = both
    .map(({ color, place }) => `${toCss(color)} ${Number(place.toFixed(2))}%`)
    .join(", ");
  return shape === "radial"
    ? `radial-gradient(circle at center, ${list})`
    : `linear-gradient(${angle}deg, ${list})`;
}

/** Popup, cards and controls of a style whose cards are solid. */
const solidGrounds = (style: StyleName, mode: Mode, values: Tokens): Rgb[] =>
  isPlain(style)
    ? ["popup", "surface", "control"].map((name) => layerOf(name, style, mode, values).color)
    : [];

/** Soft text is also in popups and on controls, where a theme may leave less room than on its page. */
function softText({ surfaces }: Adapted, solid: Rgb[]): string {
  const { text } = surfaces;
  const percent = softShare(surfaces);
  const isLegible = solid.every(
    (ground) => contrast(mix(text, percent, ground), ground) >= TEXT_RATIO,
  );
  return percent < 100 && isLegible
    ? `color-mix(in srgb, var(--fh-text) ${percent}%, transparent)`
    : "var(--fh-text)";
}

const glassCss = ({ color, alpha }: Layer): string => `rgba(${color.join(", ")}, ${alpha})`;

type BackgroundValues = (
  own: Background,
  style: StyleName,
  mode: Mode,
  values: Tokens,
  picture?: Picture,
) => Tokens | undefined;

/**
 * The values for an own background, to be put over `values`, those the look has already. Nothing
 * for a picture that is not there yet.
 */
export const backgroundValues: BackgroundValues = (own, style, mode, values) => {
  if (isPicture(own)) return undefined;
  const adapted = adapt(own, style, mode, values);
  const { stops, pages, surfaces, isDenser } = adapted;
  const solid = solidGrounds(style, mode, values);
  // Only an accent of the user is made legible; the built-in one stays what it is.
  const accent = isPlain(style) ? parseColor(values["accent-base"] ?? "") : undefined;
  return {
    ...(accent && filledValues(accent, [...solid, ...pages], mode)),
    background: gradient(own, stops),
    header: toCss(stops[0]!.color),
    ...ALL_IN_BAR,
    text: toCss(surfaces.text),
    "text-soft": softText(adapted, solid),
    ...(isDenser && { surface: glassCss(surfaces.rest) }),
  };
};

/** The least favourable card at rest and card that is on. */
export interface OwnGrounds {
  rest: Rgb;
  on: Rgb;
}

/** In the light the darkest ground leaves the least contrast, in the dark the lightest. */
const worstOf = (grounds: Rgb[], mode: Mode): Rgb =>
  grounds.reduce((worst, ground) =>
    luminance(ground) < luminance(worst) === (mode === "light") ? ground : worst,
  );

function findGrounds(
  backgrounds: Backgrounds,
  style: StyleName,
  mode: Mode,
): OwnGrounds | undefined {
  const all = new Set(TIMES.map((time) => paintableAt(backgrounds, style, time)));
  const cards = [...all].flatMap((own) => {
    if (!own || isPicture(own)) return [];
    const { pages, surfaces } = adapt(own, style, mode, {});
    return pages.map((page) => groundsOver(page, surfaces));
  });
  if (cards.length === 0) return undefined;
  const worst = (index: number): Rgb =>
    worstOf(
      cards.map((grounds) => grounds[index]!),
      mode,
    );
  return { rest: worst(1), on: worst(2) };
}

const knownGrounds = new WeakMap<Backgrounds, Map<string, OwnGrounds | undefined>>();

/**
 * The least favourable cards in front of the own colours of a style, at any time of day, so that no
 * accent changes with the hour. Every device asks each time it is drawn, so the answer is kept.
 */
export function ownGrounds(
  backgrounds: Backgrounds | undefined,
  style: StyleName,
  mode: Mode,
): OwnGrounds | undefined {
  if (!backgrounds?.[style]) return undefined;
  const known = knownGrounds.get(backgrounds) ?? new Map<string, OwnGrounds | undefined>();
  knownGrounds.set(backgrounds, known);
  const key = `${style} ${mode}`;
  if (!known.has(key)) known.set(key, findGrounds(backgrounds, style, mode));
  return known.get(key);
}
