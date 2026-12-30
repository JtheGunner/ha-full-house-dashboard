/** Keeps text legible in front of an own background, whatever colours the user chose. */
import type { Stop } from "./background";
import { BLACK, contrast, luminance, mix, type Rgb, TEXT_RATIO, WHITE } from "./color";

/** A colour that lets what lies behind it through, unless its alpha is 1. */
export interface Layer {
  color: Rgb;
  alpha: number;
}

/** What text lies on: the plain page of the style, and its cards at rest and on. */
export interface Surfaces {
  page: Rgb;
  text: Rgb;
  textOn: Rgb;
  rest: Layer;
  on: Layer;
}

/** How much of the text colour is in soft text, in percent. */
const SOFT_PERCENT = 88;
const STEP_PERCENT = 2;
/** A little more than text needs, because the contrast can dip between two checked places. */
const SAFE_RATIO = TEXT_RATIO + 0.05;
/** The parts a gradient between two colours is looked at in; wider steps miss the worst place. */
const PARTS = 100;

/** The colours from one stop to the next, both included. */
const colorsBetween = (from: Rgb, to: Rgb): Rgb[] =>
  Array.from({ length: PARTS + 1 }, (_, part) => mix(to, (100 * part) / PARTS, from));

/** Every colour of a gradient; two colours at one place meet in a hard edge, with none between. */
export const colorsOf = (stops: Stop[]): Rgb[] =>
  stops.flatMap(({ color, place }, index) => {
    const next = stops[index + 1];
    return next && next.place !== place ? colorsBetween(color, next.color) : [color];
  });

const over = ({ color, alpha }: Layer, page: Rgb): Rgb => mix(color, alpha * 100, page);

/** Page, card at rest and card that is on, when the page has this colour there. */
export const groundsOver = (page: Rgb, { rest, on }: Surfaces): Rgb[] => [
  page,
  over(rest, page),
  over(on, page),
];

/** The lowest contrast of normal and soft text wherever the page has this colour. */
function lowestContrast(page: Rgb, surfaces: Surfaces, softPercent: number): number {
  const { text, textOn, rest, on } = surfaces;
  const onGround = (ground: Rgb, color: Rgb): number =>
    Math.min(contrast(color, ground), contrast(mix(color, softPercent, ground), ground));
  // A solid card hides the page, so no other colour of the page would help the text on it.
  const onCard = (card: Layer, color: Rgb): number =>
    card.alpha === 1 ? Infinity : onGround(over(card, page), color);
  return Math.min(onGround(page, text), onCard(rest, text), onCard(on, textOn));
}

/** The percentage of soft text: the full colour where a theme leaves no room for a softer one. */
export const softShare = (surfaces: Surfaces): number =>
  lowestContrast(surfaces.page, surfaces, SOFT_PERCENT) >= TEXT_RATIO ? SOFT_PERCENT : 100;

/**
 * What a page has to give for this soft text: the reserve, or less where a theme has less even on
 * its plain page, which no background has to beat.
 */
const wantedContrast = (surfaces: Surfaces, softPercent: number): number =>
  Math.min(SAFE_RATIO, lowestContrast(surfaces.page, surfaces, softPercent));

/**
 * The colours, each mixed with the plain page only as far as the text needs. Between two colours a
 * gradient can be darker or lighter than at both ends, so there both give way together. At the
 * latest, everything ends as the plain page.
 */
export function adaptStops(stops: Stop[], surfaces: Surfaces): Stop[] {
  const softPercent = softShare(surfaces);
  const wanted = wantedContrast(surfaces, softPercent);
  const isLegible = (page: Rgb): boolean => lowestContrast(page, surfaces, softPercent) >= wanted;
  const percents = stops.map(() => 100);
  const adapted = (index: number): Stop => {
    const { color, place } = stops[index]!;
    return { color: mix(color, percents[index]!, surfaces.page), place };
  };
  const giveWay = (index: number): void => {
    percents[index] = Math.max(0, percents[index]! - STEP_PERCENT);
  };
  const isGapLegible = (index: number): boolean =>
    colorsOf([adapted(index), adapted(index + 1)]).every(isLegible);

  stops.forEach((_, index) => {
    while (percents[index]! > 0 && !isLegible(adapted(index).color)) giveWay(index);
  });
  // A colour that gives way for one neighbour changes what lies between it and the other one.
  for (let hasChanged = true; hasChanged;) {
    hasChanged = false;
    for (let index = 0; index < stops.length - 1; index += 1)
      while (percents[index]! + percents[index + 1]! > 0 && !isGapLegible(index)) {
        giveWay(index);
        giveWay(index + 1);
        hasChanged = true;
      }
  }
  return stops.map((_, index) => adapted(index));
}

/** The darkest and the lightest pixel first, because they decide nearly always, then all greys. */
const PIXELS: Rgb[] = [BLACK, WHITE, ...colorsBetween(BLACK, WHITE)];

/**
 * How much of the page colour has to cover a picture, in whole percent, so that text is legible
 * whatever the picture shows. A coloured pixel is never worse than the grey ones.
 */
export function minimumVeil(surfaces: Surfaces): number {
  const softPercent = softShare(surfaces);
  const wanted = wantedContrast(surfaces, softPercent);
  const isLegible = (veil: number): boolean =>
    PIXELS.every(
      (pixel) => lowestContrast(mix(surfaces.page, veil, pixel), surfaces, softPercent) >= wanted,
    );
  let veil = 0;
  while (veil < 100 && !isLegible(veil)) veil += 1;
  return veil;
}

/** The glass with this much of the page colour behind it, as one layer. */
function backed({ color, alpha }: Layer, percent: number, page: Rgb): Layer {
  const together = alpha + (1 - alpha) * (percent / 100);
  return {
    color: mix(color, (100 * alpha) / together, page),
    alpha: Math.round(together * 1000) / 1000,
  };
}

/**
 * The glass at rest in dark `sky`: the usual one, or a denser one in the page colour where a card
 * would outshine `limit`.
 */
export function restGlass(pages: Rgb[], { rest, page }: Surfaces, limit: Rgb): Layer {
  const lightest = luminance(limit);
  for (let percent = 0; percent < 100; percent += STEP_PERCENT) {
    const glass = percent === 0 ? rest : backed(rest, percent, page);
    if (pages.every((behind) => luminance(over(glass, behind)) <= lightest)) return glass;
  }
  return backed(rest, 100, page);
}
