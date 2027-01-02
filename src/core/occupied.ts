/** The look of a room tile while somebody is there and no light is on. */
import {
  BLACK,
  contrast,
  GRAPHIC_RATIO,
  legibleOnAll,
  mix,
  type Rgb,
  TEXT_RATIO,
  toCss,
  WHITE,
} from "./color";

type Mode = "light" | "dark";

/** How many percent of the colour are on the tile, at most. */
const MOST_PERCENT = 15;

interface Tile {
  /** The colour of the room, or the accent. */
  color: Rgb;
  /** What the tile can look like at rest. */
  grounds: Rgb[];
  /** All that is written on the tile, by what it then looks like. */
  texts: ((tile: Rgb) => Rgb)[];
  /** More contrast than needed, where not every ground is known. */
  reserve?: number;
  mode: Mode;
}

interface Tint {
  /** The colour that is mixed with the tile. */
  color: Rgb;
  percent: number;
  /** The same colour, as far as needed darker or lighter to stand out from the tinted tile. */
  icon: Rgb;
}

/** A soft tint, which gives way until all text on it is legible. */
export function occupiedTint({ color, grounds, texts, reserve = 0, mode }: Tile): Tint {
  const target = mode === "light" ? BLACK : WHITE;
  const tint = legibleOnAll(color, grounds, GRAPHIC_RATIO, target);
  const tilesWith = (percent: number): Rgb[] => grounds.map((ground) => mix(tint, percent, ground));
  const isLegible = (percent: number): boolean =>
    tilesWith(percent).every((tile) =>
      texts.every((text) => contrast(text(tile), tile) >= TEXT_RATIO + reserve),
    );
  let percent = MOST_PERCENT;
  while (percent > 0 && !isLegible(percent)) percent -= 1;
  return {
    color: tint,
    percent,
    icon: legibleOnAll(tint, tilesWith(percent), GRAPHIC_RATIO + reserve, target),
  };
}

interface Plain {
  accent: Rgb;
  surface: Rgb;
  text: Rgb;
  /** The quiet text as it is on the tile at rest. */
  soft: Rgb;
  mode: Mode;
}

/**
 * The tokens of a style with a single colour. The quiet text of a theme can have no contrast to
 * spare, so there it gives way before the tint does.
 */
export function occupiedValues({ accent, surface, text, soft, mode }: Plain) {
  const { color, percent, icon } = occupiedTint({
    color: accent,
    grounds: [surface],
    texts: [() => text],
    mode,
  });
  const tile = mix(color, percent, surface);
  return {
    "surface-occupied": toCss(tile),
    "text-soft-occupied": toCss(legibleOnAll(soft, [tile], TEXT_RATIO, text)),
    "icon-occupied": toCss(icon),
  };
}
