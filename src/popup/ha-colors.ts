import type { ColorName } from "../core/state";

/**
 * The colours Home Assistant's own cards use, by the variables its frontend defines. Embedded cards
 * get the dashboard's colours instead, so that their controls match the cards around them.
 */
const HA_COLORS: Record<string, ColorName> = {
  "primary-color": "blue",
  "accent-color": "yellow",
  "info-color": "blue",
  "success-color": "green",
  "warning-color": "yellow",
  "error-color": "red",
  "state-active-color": "yellow",
  "state-light-active-color": "yellow",
  "state-switch-active-color": "blue",
  "state-cover-active-color": "blue",
  "state-media_player-active-color": "blue",
  "state-humidifier-on-color": "blue",
  "state-vacuum-active-color": "green",
  "state-vacuum-error-color": "red",
  "state-lawn_mower-active-color": "green",
  "state-lawn_mower-error-color": "red",
  "state-fan-active-color": "green",
  "state-climate-heat-color": "red",
  "state-climate-cool-color": "blue",
  "state-climate-heat-cool-color": "green",
  "state-climate-auto-color": "green",
  "state-climate-dry-color": "yellow",
  "state-climate-fan_only-color": "green",
  "state-lock-locked-color": "green",
  "state-lock-locking-color": "yellow",
  "state-lock-unlocking-color": "yellow",
  "state-lock-unlocked-color": "red",
  "state-lock-open-color": "red",
  "state-lock-opening-color": "yellow",
  "state-lock-jammed-color": "red",
};

export const HA_COLOR_CSS = Object.entries(HA_COLORS)
  .map(([name, color]) => `--${name}: rgb(var(--fh-${color}));`)
  .join(" ");
