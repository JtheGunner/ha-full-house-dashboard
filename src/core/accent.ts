import type { Backgrounds } from "./background";
import { ownGrounds } from "./background-paint";
import {
  GRAPHIC_RATIO,
  INK,
  isWarm,
  legible,
  legibleWarm,
  luminance,
  parseColor,
  type Rgb,
  TEXT_RATIO,
  textOn,
  toCss,
  WHITE,
} from "./color";
import type { Room } from "./home-model";
import { domainOf, lookOf } from "./state";
import {
  isPlain,
  KINDS,
  type PlainStyle,
  ROOM_COLORS,
  type StyleName,
  STYLES,
  WARNING,
} from "./tokens";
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

/** A style whose cards are as solid as a popup. */
export const SOLID_STYLE = "lamplight";

/** What the coloured parts of a device lie on: its card, on or at rest, or the popup. */
export type Ground = "on" | "rest" | "popup";

/**
 * What the colour of a light has to stand out from in `sky`. In the light, a card that is on is
 * almost white, whatever the sky behind it, so a light needs to be darkened far less.
 */
export const LIGHT_GROUNDS: Record<Mode, Record<Exclude<Ground, "popup">, string>> = {
  light: { on: "#fbfbfe", rest: GROUNDS.sky.light },
  dark: { on: GROUNDS.sky.dark, rest: GROUNDS.sky.dark },
};

const OPEN_LOCK = new Set(["unlocked", "open", "opening", "jammed"]);

/** The colour a lamp reports; Home Assistant also gives one for a colour temperature. */
export function lampColor(state: HassEntityState | undefined): string | undefined {
  const rgb = state?.attributes.rgb_color;
  const isColor =
    Array.isArray(rgb) && rgb.length === 3 && rgb.every((value) => Number.isFinite(value));
  return isColor ? rgb.map((value: number) => Math.round(value)).join(", ") : undefined;
}

export const isLight = (state: HassEntityState | undefined): boolean =>
  lookOf(state).kind === "light";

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

/** Without a card that is on: the filled one of `focus` would leave nothing but white of a warning. */
export function groundsAtRest(style: StyleName, mode: Mode, backgrounds?: Backgrounds): string[] {
  // The glass in front of an own background keeps to `SKY_AT_REST` as well, see `restGlass`.
  const isDarkSky = style === "sky" && mode === "dark";
  const builtIn = isDarkSky ? [GROUNDS.lamplight.dark, SKY_AT_REST] : groundsOf(style, mode);
  const own = ownGrounds(backgrounds, style, mode);
  return own ? [...builtIn, toCss(own.rest)] : builtIn;
}

/**
 * Sets the colour of a warning that is written on a card at rest, as `--fh-warning-text`. In `theme`
 * the warning is legible already, and only the page of the theme tells whether it is light or dark.
 * `backgrounds` are the own ones, for what is not in a popup.
 */
export function warningStyle(style: StyleName, mode: Mode, backgrounds?: Backgrounds): string {
  if (style === "theme") return "";
  const grounds = groundsAtRest(style, mode, backgrounds);
  return `--fh-warning-text: ${toCss(legibleOn(grounds, parseColor(WARNING)!, TEXT_RATIO))};`;
}

/**
 * The stroke that tells the calendars apart, by their order; none in `focus` and `theme`, where a
 * colour means "on".
 */
export function calendarColor(
  index: number,
  style: StyleName,
  mode: Mode,
  backgrounds?: Backgrounds,
): string | undefined {
  if (isPlain(style)) return undefined;
  const color = parseColor(ROOM_COLORS[index % ROOM_COLORS.length]!)!;
  return toCss(legibleOn(groundsAtRest(style, mode, backgrounds), color, GRAPHIC_RATIO));
}

/** A disc in exactly this colour of the tokens, and on it an icon that is legible. */
export const discStyle = (color: string): string =>
  `background-color: ${color}; color: ${toCss(textOn(parseColor(color)!))};`;

interface AccentPlace {
  ground?: Ground;
  /** The colour is that of a light, not one of the configuration. */
  isLight?: boolean;
  /** The own ones, which do not count in a popup. */
  backgrounds?: Backgrounds | undefined;
}

/**
 * The popup is as solid in `sky` as elsewhere. Read only here, because `tokens.ts` loads this file,
 * by way of `background-paint.ts`, before it has any values itself.
 */
function popupGround(mode: Mode): string {
  const sky: Record<string, string> = STYLES.sky.light;
  return mode === "dark" ? GROUNDS.lamplight.dark : sky["popup"]!;
}

/**
 * Makes the colour of a light legible in `sky`, without turning warm light brown. `own` is what the
 * card shows of an own background.
 */
function lightInSky(color: Rgb, mode: Mode, ground: Ground, ratio: number, own?: Rgb): Rgb {
  const builtIn = parseColor(ground === "popup" ? popupGround(mode) : LIGHT_GROUNDS[mode][ground])!;
  const grounds = own ? [builtIn, own] : [builtIn];
  // As for every device, the colour is always the lighter one on a dark card, see groundsOf.
  if (mode === "dark")
    return legibleOn([GROUNDS.lamplight.dark, ...grounds.map(toCss)], color, ratio);
  // The darker card alone decides: a warm colour that is made legible twice could get brighter.
  const darkest = grounds.reduce((a, b) => (luminance(b) < luminance(a) ? b : a));
  return (isWarm(color) ? legibleWarm : legible)(color, darkest, ratio);
}

/** Sets the accent of a card or popup to the colour, as far as needed darker or lighter. */
export function accentStyle(
  color: string | undefined,
  style: StyleName,
  mode: Mode,
  { ground = "rest", isLight = false, backgrounds }: AccentPlace = {},
): string {
  const wanted = color === undefined ? undefined : parseColor(color);
  if (!wanted || isPlain(style)) return "";
  const own = ground === "popup" ? undefined : ownGrounds(backgrounds, style, mode);
  const grounds = [
    ...groundsOf(ground === "popup" ? SOLID_STYLE : style, mode),
    ...(own ? [toCss(own.rest), toCss(own.on)] : []),
  ];
  const on = (ratio: number): Rgb =>
    isLight && style === "sky"
      ? lightInSky(wanted, mode, ground, ratio, ground === "on" ? own?.on : own?.rest)
      : legibleOn(grounds, wanted, ratio);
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
