/** The look of the dashboard for a preview in the settings, worked out as for the page. */
import type { Background } from "./background";
import { minimumVeil } from "./background-legible";
import { type Picture, surfacesOf } from "./background-paint";
import { sceneColors } from "./scenes";
import type { TimeOfDay } from "./time-of-day";
import {
  type LookConfig,
  lookFor,
  type LookHass,
  modeOf,
  styleOf,
  styleTokens,
  type Tokens,
  usualLook,
} from "./tokens";

export type Mode = "light" | "dark";

/** The modes that can be shown; of a theme, Home Assistant tells the colours of one only. */
export const previewModes = (hass: LookHass, config: LookConfig): Mode[] =>
  styleOf(config) === "theme" ? [modeOf(hass)] : ["light", "dark"];

interface Shown {
  mode: Mode;
  time: TimeOfDay;
  background: Background | undefined;
  /** Nothing while it is not there; the built-in background shows then. */
  picture: Picture | undefined;
}

/** All values of the page as it would be. */
export function previewTokens(hass: LookHass, config: LookConfig, shown: Shown): Tokens {
  const look = lookFor(hass, config, shown, shown.mode);
  return { ...styleTokens(styleOf(config), look.mode, shown.time), ...look.values };
}

/** The colours of the built-in background in the present mode, to start from. */
export function builtInColors(hass: LookHass, config: LookConfig, time: TimeOfDay): string[] {
  const { mode, values } = usualLook(hass, config);
  // Only a theme has a page of its own there.
  return values.background ? [values.background] : sceneColors(styleOf(config), mode, time);
}

/** The veil below which a stored value counts in no mode; painting raises it where one needs more. */
export const lowestVeil = (hass: LookHass, config: LookConfig): number =>
  Math.min(
    ...previewModes(hass, config).map((asked) => {
      const { mode, values } = usualLook(hass, config, asked);
      return minimumVeil(surfacesOf(styleOf(config), mode, values, true));
    }),
  );
