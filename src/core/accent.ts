import { contrast, legible, parseColor, type Rgb, toCss } from "./color";
import type { Room } from "./home-model";
import { domainOf, lookOf } from "./state";
import { KINDS, type StyleName, WARNING } from "./tokens";
import type { MachineView } from "./topics/machine";
import type { HassEntityState } from "./types";

type Mode = "light" | "dark";

/**
 * The least favourable colour of a card that is on, behind icon, slider and switch. In `sky` the
 * dark card is glass, so it is as light as the lightest part of a sky makes it; in the light, a card at rest in front of the hills is the darkest.
 */
export const GROUNDS: Record<Exclude<StyleName, "focus">, Record<Mode, string>> = {
  lamplight: { light: "#f4eee9", dark: "#2a2f37" },
  rooms: { light: "#f4eee9", dark: "#2a2f37" },
  sky: { light: "#ceb5c5", dark: "#7d6363" },
};

/**
 * The same for what is written on a card at rest, which lets less of the dark sky through. A ground
 * as light as that of a card that is on would leave nothing but white of a warning.
 */
export const SKY_AT_REST = "#2f5869";

const TEXT_RATIO = 4.5;
const GRAPHIC_RATIO = 3;
const WHITE: Rgb = [255, 255, 255];
const INK: Rgb = [21, 24, 28];

const OPEN_LOCK = new Set(["unlocked", "open", "opening", "jammed"]);

/** The colour a lamp reports; Home Assistant also gives one for a colour temperature. */
export function lampColor(state: HassEntityState | undefined): string | undefined {
  const rgb = state?.attributes.rgb_color;
  const isColor =
    Array.isArray(rgb) && rgb.length === 3 && rgb.every((value) => Number.isFinite(value));
  return isColor ? rgb.map((value: number) => Math.round(value)).join(", ") : undefined;
}

/** The colour of a device in the style, as it is before it is made legible; none in `focus`. */
export function deviceColor(
  state: HassEntityState | undefined,
  style: StyleName,
  mode: Mode,
  room?: Pick<Room, "color">,
): string | undefined {
  if (style === "focus") return undefined;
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
  return [GROUNDS.lamplight, GROUNDS[style === "focus" ? "lamplight" : style]].map(
    (ground) => ground[mode],
  );
}

const legibleOn = (grounds: string[], color: Rgb, ratio: number): Rgb =>
  grounds.reduce((now, ground) => legible(now, parseColor(ground)!, ratio), color);

/** Sets the colour of a warning that is written on a card at rest, as `--fh-warning-text`. */
export function warningStyle(style: StyleName, mode: Mode): string {
  const isDarkSky = style === "sky" && mode === "dark";
  const grounds = isDarkSky ? [GROUNDS.lamplight.dark, SKY_AT_REST] : groundsOf(style, mode);
  return `--fh-warning-text: ${toCss(legibleOn(grounds, parseColor(WARNING)!, TEXT_RATIO))};`;
}

/** Sets the accent of a card or popup to the colour, as far as needed darker or lighter. */
export function accentStyle(color: string | undefined, style: StyleName, mode: Mode): string {
  const wanted = color === undefined ? undefined : parseColor(color);
  if (!wanted || style === "focus") return "";
  const on = (ratio: number): Rgb => legibleOn(groundsOf(style, mode), wanted, ratio);
  const accent = on(GRAPHIC_RATIO);
  const isWhiteLegible = contrast(WHITE, accent) >= TEXT_RATIO;
  const values = {
    accent,
    "accent-text": on(TEXT_RATIO),
    "on-accent": isWhiteLegible ? WHITE : legible(INK, accent, TEXT_RATIO),
    fill: accent,
    "switch-on": accent,
    "switch-knob": mode === "light" ? WHITE : INK,
    "icon-on": accent,
  };
  return Object.entries(values)
    .map(([name, value]) => `--fh-${name}: ${toCss(value)};`)
    .join(" ");
}
