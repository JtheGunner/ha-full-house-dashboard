/** The points of a gradient while it is edited, see `fh-gradient-editor`. */
import { type ColorsBackground, readStops, type Stop, writeStop } from "./background";
import { mix, type Rgb, toCss, WHITE } from "./color";

/** A stop with an identity: points can pass each other and lie at the same place. */
export interface Point extends Stop {
  id: number;
}

/** A gradient with nothing left out. */
export interface Gradient {
  /** Sorted by place. Of two at the same place, the first one is on the side of the start. */
  points: Point[];
  shape: "linear" | "radial";
  /** Is kept for `radial`, which has none, so that it is there again for `linear`. */
  angle: number;
}

/** As many as `backgroundProblem` allows. */
export const MAX_COLORS = 8;
const DEFAULT_ANGLE = 180;

/** Two decimals: a third of the way is 33.33, not 33.333333333333336. */
const rounded = (place: number): number => Number(place.toFixed(2));

export const withinBar = (place: number): number => Math.min(100, Math.max(0, place));

export function readGradient(
  { colors, shape = "linear", angle = DEFAULT_ANGLE }: ColorsBackground,
  newId: () => number,
): Gradient {
  const points = readStops(colors).map(({ color, place }) => ({
    id: newId(),
    color,
    place: rounded(place),
  }));
  return { points, shape, angle };
}

/** As it is stored: every colour with its place, defaults left out. */
export function writeGradient({ points, shape, angle }: Gradient): ColorsBackground {
  const colors = points.map(writeStop);
  if (shape === "radial") return { colors, shape };
  return angle === DEFAULT_ANGLE ? { colors } : { colors, angle };
}

/** The colour that the gradient has at a place. */
export function colorAt(points: Point[], place: number): Rgb {
  const next = points.findIndex((point) => point.place > place);
  const before = next === -1 ? points.at(-1) : points[next - 1];
  const after = points[next];
  if (!before || !after) return (before ?? after)?.color ?? WHITE;
  const share = (100 * (place - before.place)) / (after.place - before.place);
  return mix(after.color, share, before.color);
}

/** The place that is farthest from every point, for a colour added without pointing at the bar. */
export function freestPlace(points: Point[]): number {
  const places = points.map(({ place }) => place);
  const middles = places.slice(1).map((place, index) => Math.round((place + places[index]!) / 2));
  const distance = (place: number): number =>
    Math.min(...places.map((other) => Math.abs(place - other)));
  return [100, ...middles, 0].reduce((best, place) =>
    distance(place) > distance(best) ? place : best,
  );
}

/** Sorting keeps the order of equal places, so a point stays on the side from which it came. */
const byPlace = (points: Point[]): Point[] => [...points].sort((a, b) => a.place - b.place);

export const withPoint = (points: Point[], point: Point): Point[] => byPlace([...points, point]);

export const changePoint = (points: Point[], id: number, change: Partial<Stop>): Point[] =>
  byPlace(points.map((point) => (point.id === id ? { ...point, ...change } : point)));

const listOf = (points: Stop[], placeOf: (place: number) => string): string => {
  // A gradient needs two colours; the same one twice is a plain area.
  const both = points.length === 1 ? [...points, ...points] : points;
  return both.map(({ color, place }) => `${toCss(color)} ${placeOf(place)}`).join(", ");
};

/** The points as a bar whose ends reach `inset` pixels beyond the places 0 and 100. */
export const barCss = (points: Stop[], inset: number, isRightToLeft: boolean): string =>
  `linear-gradient(to ${isRightToLeft ? "left" : "right"}, ${listOf(
    points,
    (place) => `calc(${inset}px + (100% - ${2 * inset}px) * ${place / 100})`,
  )})`;

/** A small picture of the colours, from top to bottom. */
export const swatchCss = (colors: string[]): string =>
  `linear-gradient(${listOf(readStops(colors), (place) => `${place}%`)})`;
