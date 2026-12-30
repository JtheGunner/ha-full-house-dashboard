import type { Backgrounds } from "./background";
import { ownGrounds } from "./background-paint";
import {
  GRAPHIC_RATIO,
  INK,
  legible,
  parseColor,
  type Rgb,
  TEXT_RATIO,
  textOn,
  toCss,
  WHITE,
} from "./color";
import type { Room } from "./home-model";
import { domainOf, lookOf } from "./state";
import { isPlain, KINDS, type PlainStyle, type StyleName, WARNING } from "./tokens";
import type { MachineView } from "./topics/machine";
import type { HassEntityState } from "./types";

type Mode = "light" | "dark";

/**
 * The least favourable colour of a card that is on, behind icon, slider and switch. In `sky` the
 * dark card is glass, so it is as light as the lightest part of a sky makes it; in the light, a card
 * at rest in front of the darkest part of a sky is the darkest.
 */
export const GROUNDS: Record<Exclude<StyleName, PlainStyle>, Record<Mode, string>> = {
  lamplight: { light: "#f4eee9", dark: "#2a2f37" },
  rooms: { light: "#f4eee9", dark: "#2a2f37" },
  sky: { light: "#d6ddf2", dark: "#82635f" },
};

/**
 * The same for what is written on a card at rest, which lets less of the dark sky through. A ground
 * as light as that of a card that is on would leave nothing but white of a warning.
 */
export const SKY_AT_REST = "#765450";

const OPEN_LOCK = new Set(["unlocked", "open", "opening", "jammed"]);

/** The colour a lamp reports; Home Assistant also gives one for a colour temperature. */
export function lampColor(state: HassEntityState | undefined): string | undefined {
  const rgb = state?.attributes.rgb_color;
  const isColor =
    Array.isArray(rgb) && rgb.length === 3 && rgb.every((value) => Number.isFinite(value));
  return isColor ? rgb.map((value: number) => Math.round(value)).join(", ") : undefined;
}

/** The colour of a device in the style, as it is before it is made legible; none in `focus` and `theme`. */
export function deviceColor(
  state: HassEntityState | undefined,
  style: StyleName,
  mode: Mode,
  room?: Pick<Room, "color">,
): string | undefined {
  if (isPlain(style)) return undefined;
  if (state && domainOf(state.entity_id) === "lock" && OPEN_LOCK.has(state.state)) return WARNING;
  if (style === "rooms" && room) return room.color;
  const { kind } = lookOf(state);
  return (kind === "light" ? lampColor(state) : undefined) ?? KINDS[kind][mode];
}

/** The colour of a machine: that of its kind, and the warning when it has stopped. */
export const machineColor = (
  { state }: MachineView,
  sensor: HassEntityState | undefined,
  ...look: [style: StyleName, mode: Mode, room?: Pick<Room, "color">]
): string | undefined => (state === "stopped" ? WARNING : deviceColor(sensor, ...look));

function groundsOf(style: StyleName, mode: Mode): string[] {
  // Glass is as dark as the sky behind it, so on a dark card the colour is always the lighter one.
  // The cards of `focus` leave more contrast than those of `lamplight`.
  return [GROUNDS.lamplight, GROUNDS[isPlain(style) ? "lamplight" : style]].map(
    (ground) => ground[mode],
  );
}

const legibleOn = (grounds: string[], color: Rgb, ratio: number): Rgb =>
  grounds.reduce((now, ground) => legible(now, parseColor(ground)!, ratio), color);

/**
 * Sets the colour of a warning that is written on a card at rest, as `--fh-warning-text`. In `theme`
 * the warning is legible already, and only the page of the theme tells whether it is light or dark.
 * `backgrounds` are the own ones, for what is not in a popup.
 */
export function warningStyle(style: StyleName, mode: Mode, backgrounds?: Backgrounds): string {
  if (style === "theme") return "";
  // The glass in front of an own background keeps to `SKY_AT_REST` as well, see `restGlass`.
  const isDarkSky = style === "sky" && mode === "dark";
  const builtIn = isDarkSky ? [GROUNDS.lamplight.dark, SKY_AT_REST] : groundsOf(style, mode);
  // Not on a card that is on: the filled one of `focus` would leave nothing but white.
  const own = ownGrounds(backgrounds, style, mode);
  const grounds = own ? [...builtIn, toCss(own.rest)] : builtIn;
  return `--fh-warning-text: ${toCss(legibleOn(grounds, parseColor(WARNING)!, TEXT_RATIO))};`;
}

/**
 * Sets the accent of a card or popup to the colour, as far as needed darker or lighter.
 * `backgrounds` are the own ones, for what is not in a popup.
 */
export function accentStyle(
  color: string | undefined,
  style: StyleName,
  mode: Mode,
  backgrounds?: Backgrounds,
): string {
  const wanted = color === undefined ? undefined : parseColor(color);
  if (!wanted || isPlain(style)) return "";
  const own = ownGrounds(backgrounds, style, mode);
  const grounds = [...groundsOf(style, mode), ...(own ? [toCss(own.rest), toCss(own.on)] : [])];
  const on = (ratio: number): Rgb => legibleOn(grounds, wanted, ratio);
  const accent = on(GRAPHIC_RATIO);
  const values = {
    accent,
    "accent-text": on(TEXT_RATIO),
    "on-accent": textOn(accent),
    fill: accent,
    "switch-on": accent,
    "switch-knob": mode === "light" ? WHITE : INK,
    "icon-on": accent,
  };
  return Object.entries(values)
    .map(([name, value]) => `--fh-${name}: ${toCss(value)};`)
    .join(" ");
}
