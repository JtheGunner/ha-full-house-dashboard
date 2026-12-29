/**
 * The colours Home Assistant's own cards use, by the variables its frontend defines. Embedded cards
 * get the dashboard's colours instead, so that their controls match the cards around them.
 */
const HA_COLORS: Record<string, "accent" | "warning" | "danger"> = {
  "primary-color": "accent",
  "accent-color": "accent",
  "info-color": "accent",
  "success-color": "accent",
  "warning-color": "warning",
  "error-color": "danger",
  "state-active-color": "accent",
  "state-light-active-color": "accent",
  "state-switch-active-color": "accent",
  "state-cover-active-color": "accent",
  "state-media_player-active-color": "accent",
  "state-humidifier-on-color": "accent",
  "state-vacuum-active-color": "accent",
  "state-vacuum-error-color": "danger",
  "state-lawn_mower-active-color": "accent",
  "state-lawn_mower-error-color": "danger",
  "state-fan-active-color": "accent",
  "state-climate-heat-color": "accent",
  "state-climate-cool-color": "accent",
  "state-climate-heat-cool-color": "accent",
  "state-climate-auto-color": "accent",
  "state-climate-dry-color": "accent",
  "state-climate-fan_only-color": "accent",
  "state-lock-locked-color": "accent",
  "state-lock-locking-color": "accent",
  "state-lock-unlocking-color": "accent",
  "state-lock-unlocked-color": "danger",
  "state-lock-open-color": "danger",
  "state-lock-opening-color": "accent",
  "state-lock-jammed-color": "danger",
};

const VALUES = {
  accent: "var(--fh-accent-text)",
  warning: "rgb(var(--fh-yellow))",
  danger: "rgb(var(--fh-red))",
};

export const HA_COLOR_CSS = Object.entries(HA_COLORS)
  .map(([name, color]) => `--${name}: ${VALUES[color]};`)
  .join(" ");
