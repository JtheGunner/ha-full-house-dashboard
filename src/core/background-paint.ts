/** Turns an own background into the values that `applyLook` puts on the page. */
import { SKY_AT_REST } from "./accent";
import {
  type Background,
  type Backgrounds,
  type ColorsBackground,
  isPicture,
  paintableAt,
  type PictureBackground,
  readStops,
  type Stop,
} from "./background";
import {
  adaptStops,
  colorsOf,
  groundsOver,
  type Layer,
  minimumVeil,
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
import { ACCENT, isPlain, type Mode, type StyleName, STYLES, type Tokens } from "./tokens";

/** A picture that is loaded. */
export interface Picture {
  url: string;
  /** Width by height. */
  ratio: number;
}

/** A token of the look, or else of the style; what refers to another token is followed. */
export function layerOf(name: string, style: StyleName, mode: Mode, values: Tokens): Layer {
  const { shared, [mode]: ofMode } = STYLES[style];
  const accents: Tokens = { "accent-base": ACCENT.base, "accent-bright": ACCENT.bright };
  const all: Tokens = { ...accents, ...shared, ...ofMode, ...values };
  const value = all[name]!;
  const other = /^var\(--fh-([a-z-]+)\)$/.exec(value)?.[1];
  if (other) return layerOf(other, style, mode, values);
  // The way `softText` writes a softer one.
  const [, mixed, percent] =
    /^color-mix\(in srgb, var\(--fh-([a-z-]+)\) (\d+)%, transparent\)$/.exec(value) ?? [];
  if (!mixed) return readThemeColor(value)!;
  const { color, alpha } = layerOf(mixed, style, mode, values);
  return { color, alpha: (alpha * Number(percent)) / 100 };
}

/** The style whose card that is on `sky` borrows in front of a picture. */
const SOLID_WHEN_ON: StyleName = "lamplight";

type SurfacesOf = (
  style: StyleName,
  mode: Mode,
  values: Tokens,
  isInFrontOfPicture: boolean,
) => Surfaces;

/**
 * What the text of a style lies on. `values` are those the look has already; they come before the
 * values of the style. White glass would need a much stronger veil in front of a picture, so there
 * `sky` has glass in the colour of the page, and a solid card for one that is on.
 */
export const surfacesOf: SurfacesOf = (style, mode, values, isInFrontOfPicture) => {
  const layer = (name: string): Layer => layerOf(name, style, mode, values);
  const page = parseColor(values.background ?? PAGE[mode])!;
  const isTinted = isInFrontOfPicture && style === "sky";
  const glass = layer("surface-rest");
  const rest = isTinted ? { ...glass, color: page } : glass;
  const target = contrast(BLACK, page) >= contrast(WHITE, page) ? BLACK : WHITE;
  const grounds = [page, mix(rest.color, rest.alpha * 100, page)];
  return {
    page,
    // The text of a theme gives way where it is hard to read even on its plain page.
    text: legibleOnAll(layer("text").color, grounds, TEXT_RATIO, target),
    textOn: layer("text-on").color,
    rest,
    on: isTinted ? layerOf("surface-on", SOLID_WHEN_ON, mode, {}) : layer("surface-on"),
  };
};

/** An own background as it is painted. */
interface InFront {
  /** The colours the page has with it, or the darkest and the lightest one it can have. */
  pages: Rgb[];
  /** With the glass that is needed in front of them. */
  surfaces: Surfaces;
}

/** In the dark `sky`, no card at rest may outshine the built-in one, for the sake of a warning. */
function withDenserGlass(pages: Rgb[], surfaces: Surfaces, style: StyleName, mode: Mode): InFront {
  if (style !== "sky" || mode === "light") return { pages, surfaces };
  return {
    pages,
    surfaces: { ...surfaces, rest: restGlass(pages, surfaces, parseColor(SKY_AT_REST)!) },
  };
}

interface AdaptedColors extends InFront {
  stops: Stop[];
  isDenser: boolean;
}

function adaptColors(
  own: ColorsBackground,
  style: StyleName,
  mode: Mode,
  values: Tokens,
): AdaptedColors {
  const usual = surfacesOf(style, mode, values, false);
  const stops = adaptStops(readStops(own.colors), usual);
  const inFront = withDenserGlass(colorsOf(stops), usual, style, mode);
  return { ...inFront, stops, isDenser: inFront.surfaces.rest !== usual.rest };
}

interface VeiledPicture extends InFront {
  /** In percent; never less than text needs. */
  veil: number;
}

function veilPicture(
  own: PictureBackground,
  style: StyleName,
  mode: Mode,
  values: Tokens,
): VeiledPicture {
  const usual = surfacesOf(style, mode, values, true);
  const veil = Math.max(minimumVeil(usual), own.veil ?? 0);
  const pages = [BLACK, WHITE].map((pixel) => mix(usual.page, veil, pixel));
  return { ...withDenserGlass(pages, usual, style, mode), veil };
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
function softText(surfaces: Surfaces, solid: Rgb[]): string {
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

/** Accent and text in front of an own background. */
function legibleValues(
  { pages, surfaces }: InFront,
  style: StyleName,
  mode: Mode,
  values: Tokens,
): Tokens {
  const solid = solidGrounds(style, mode, values);
  // Only an accent of the user is made legible; the built-in one stays what it is.
  const accent = isPlain(style) ? parseColor(values["accent-base"] ?? "") : undefined;
  return {
    ...(accent && filledValues(accent, [...solid, ...pages], mode)),
    text: toCss(surfaces.text),
    "text-soft": softText(surfaces, solid),
  };
}

type ColorsValues = (own: ColorsBackground, style: StyleName, mode: Mode, values: Tokens) => Tokens;

const colorsValues: ColorsValues = (own, style, mode, values) => {
  const adapted = adaptColors(own, style, mode, values);
  const { stops, surfaces, isDenser } = adapted;
  return {
    ...legibleValues(adapted, style, mode, values),
    background: gradient(own, stops),
    header: toCss(stops[0]!.color),
    ...ALL_IN_BAR,
    ...(isDenser && { surface: glassCss(surfaces.rest) }),
  };
};

/** The address as CSS, in which nothing can end the quotes or the line. */
const urlCss = (address: string): string => {
  const escaped = address.replace(
    /["\\()\s]/g,
    (character) => `\\${character.codePointAt(0)!.toString(16)} `,
  );
  return `url("${escaped}")`;
};

type PictureValues = (
  own: PictureBackground,
  style: StyleName,
  mode: Mode,
  values: Tokens,
  picture: Picture,
) => Tokens;

const pictureValues: PictureValues = (own, style, mode, values, { url, ratio }) => {
  const veiled = veilPicture(own, style, mode, values);
  const { page, rest, on } = veiled.surfaces;
  const tint = glassCss({ color: page, alpha: Number((veiled.veil / 100).toFixed(4)) });
  const veil = `linear-gradient(${tint}, ${tint})`;
  // `cover`, written out: the bar is not as high as the page and would get another piece with it.
  const size = `max(100%, 100dvh * ${Number(ratio.toFixed(4))}) auto`;
  return {
    ...legibleValues(veiled, style, mode, values),
    background: `${veil}, ${urlCss(url)} center top / ${size} no-repeat, ${toCss(page)}`,
    header: toCss(page),
    ...ALL_IN_BAR,
    // The bar takes images only; page.ts gives it the place, and this the size.
    "header-image": `${veil}, ${urlCss(url)}`,
    "background-size": size,
    ...(style === "sky" && { surface: glassCss(rest), "surface-on": toCss(on.color) }),
  };
};

/**
 * The values for an own background, to be put over `values`, those the look has already. Nothing
 * for a picture that is not there yet.
 */
export const backgroundValues: BackgroundValues = (own, style, mode, values, picture) => {
  if (!isPicture(own)) return colorsValues(own, style, mode, values);
  return picture && pictureValues(own, style, mode, values, picture);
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
    if (!own) return [];
    const { pages, surfaces } = isPicture(own)
      ? veilPicture(own, style, mode, {})
      : adaptColors(own, style, mode, {});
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
 * The least favourable cards in front of the own backgrounds of a style, at any time of day, so that
 * no accent changes with the hour. A picture counts before it is there. Every device asks each time
 * it is drawn, so the answer is kept.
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
