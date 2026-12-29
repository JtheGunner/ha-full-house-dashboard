import { legible, parseColor } from "./color";

/** A lamp that is on: its colour, and its brightness in percent. */
export interface Lamp {
  color: string;
  brightness: number;
}

/** The text on a lit tile, which is bright in the dark, too. */
export const LIT_TEXT = "#2a1a08";
export const LIT_TEXT_SOFT = "#3a280c";

const GROUND = "linear-gradient(200deg, #fff3dc, #ffdca8 70%)";
/** Where the light comes from, in percent of the width. */
const PLACES = [92, 50, 8];
/** More than the 4.5 for text, because lights that meet are darker than each of them. */
const LIGHT_RATIO = 6;

const round = (value: number): number => Math.round(value * 100) / 100;

/**
 * The light of the lamps of a room as a `background`, from above the upper edge. A lamp keeps its
 * place in the list also while it is off (`undefined`), so that switching one never moves another.
 */
export function lampLight(lamps: (Lamp | undefined)[]): string {
  const lights = lamps.flatMap((lamp, index) => {
    const color = lamp && parseColor(lamp.color);
    if (!color) return [];
    const { brightness } = lamp;
    // Deep colours get lighter, because the text of the tile lies on them.
    const channels = legible(color, parseColor(LIT_TEXT_SOFT)!, LIGHT_RATIO).join(", ");
    const size = `${round(60 + 0.5 * brightness)}% ${round(110 + 0.7 * brightness)}%`;
    const strength = round((55 + 0.4 * brightness) / 100);
    return `radial-gradient(${size} at ${PLACES[index % PLACES.length]}% -12%, rgba(${channels}, ${strength}), rgba(${channels}, 0))`;
  });
  return [...lights, GROUND].join(", ");
}
