/** The colours of controls in Home Assistant's own cards, by the variables of its frontend. */
const HA_COLORS: Record<string, "accent" | "caution" | "warning"> = {
  "primary-color": "accent",
  "accent-color": "accent",
  "info-color": "accent",
  "success-color": "accent",
  "warning-color": "caution",
  "error-color": "warning",
  "state-active-color": "accent",
  "state-light-active-color": "accent",
  "state-switch-active-color": "accent",
  "state-cover-active-color": "accent",
  "state-media_player-active-color": "accent",
  "state-humidifier-on-color": "accent",
  "state-vacuum-active-color": "accent",
  "state-vacuum-error-color": "warning",
  "state-lawn_mower-active-color": "accent",
  "state-lawn_mower-error-color": "warning",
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
  "state-lock-unlocked-color": "warning",
  "state-lock-open-color": "warning",
  "state-lock-opening-color": "accent",
  "state-lock-jammed-color": "warning",
};

const VALUES = {
  accent: "var(--fh-accent-foreign)",
  caution: "var(--fh-caution)",
  warning: "var(--fh-warning)",
};

/**
 * Gives cards that are not ours, from Home Assistant or the community, the look of the dashboard:
 * in a popup and on the pages of the user.
 */
export const HA_THEME: Record<string, string> = {
  "--ha-card-background": "var(--fh-surface)",
  "--card-background-color": "var(--fh-surface-solid)",
  "--primary-background-color": "var(--fh-popup)",
  "--secondary-background-color": "var(--fh-control)",
  "--ha-font-family-body": "var(--fh-font)",
  "--divider-color": "var(--fh-line)",
  "--ha-card-border-radius": "var(--fh-radius)",
  "--ha-card-border-width": "0",
  "--ha-card-box-shadow": "var(--fh-shadow)",
  "--ha-card-header-font-size": "18px",
  "--ha-card-header-color": "var(--fh-text)",
  "--masonry-view-card-margin": "0 calc(var(--fh-gap) / 2) var(--fh-gap)",
  "--primary-text-color": "var(--fh-text)",
  "--secondary-text-color": "var(--fh-text-soft)",
  "--state-icon-color": "var(--fh-text-soft)",
  "--ha-switch-background-color": "var(--fh-track)",
  "--ha-switch-border-color": "var(--fh-track)",
  "--ha-switch-thumb-background-color": "var(--fh-switch-knob)",
  "--ha-switch-thumb-border-color": "var(--fh-switch-knob)",
  "--ha-switch-checked-background-color": "var(--fh-switch-on)",
  "--ha-switch-checked-border-color": "var(--fh-switch-on)",
  "--ha-switch-checked-thumb-background-color": "var(--fh-switch-knob)",
  "--ha-switch-checked-thumb-border-color": "var(--fh-switch-knob)",
  ...Object.fromEntries(
    Object.entries(HA_COLORS).map(([name, color]) => [`--${name}`, VALUES[color]]),
  ),
};

export const HA_THEME_CSS = Object.entries(HA_THEME)
  .map(([name, value]) => `${name}: ${value};`)
  .join(" ");
