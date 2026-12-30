import {
  BLACK,
  contrast,
  GRAPHIC_RATIO,
  legibleOnAll,
  mix,
  type Rgb,
  TEXT_RATIO,
  textOn,
  toCss,
  WHITE,
} from "./color";

/** How much of the text colour is in what lies on a filled card, in percent. */
const SOFT_TEXT = 86;
const CONTROL = 18;
const TRACK = 34;

/**
 * The tokens of a style with a single colour: a card that is on is filled with exactly this colour.
 * On the page, on cards and in popups it is made darker or lighter as far as the contrast needs.
 */
export function filledValues(
  color: Rgb,
  grounds: Rgb[],
  mode: "light" | "dark",
): Record<string, string> {
  const target = mode === "light" ? BLACK : WHITE;
  const graphic = legibleOnAll(color, grounds, GRAPHIC_RATIO, target);
  const text = textOn(color);
  const soft = legibleOnAll(mix(text, SOFT_TEXT, color), [color], TEXT_RATIO, text);
  // A control is a little closer to the text, unless the text on it then becomes hard to read.
  const lifted = mix(text, CONTROL, color);
  const isLiftedLegible = contrast(soft, lifted) >= TEXT_RATIO;
  const control = isLiftedLegible ? lifted : mix(text === WHITE ? BLACK : WHITE, CONTROL, color);
  const values = {
    "accent-base": color,
    accent: graphic,
    "accent-text": legibleOnAll(color, grounds, TEXT_RATIO, target),
    "on-accent": textOn(graphic),
    fill: graphic,
    "switch-on": graphic,
    "switch-knob": contrast(WHITE, graphic) >= GRAPHIC_RATIO ? WHITE : textOn(graphic),
    "icon-on": graphic,
    "text-on": text,
    "text-soft-on": soft,
    "control-on": control,
    "track-on": mix(text, TRACK, color),
  };
  return Object.fromEntries(Object.entries(values).map(([name, value]) => [name, toCss(value)]));
}
