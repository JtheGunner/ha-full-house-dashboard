import type { HomeAssistant } from "./types";

/**
 * Every colour, radius and shadow of the dashboard. A style is one set of these variables for light
 * and dark; cards and popups read only `--fh-*`, so a further style needs no change to them.
 */
const MINIMALIST = {
  shared: {
    radius: "20px",
    "radius-control": "14px",
    "radius-chip": "19px",
    "radius-popup": "24px",
    thumb: "#fff",
    "shadow-thumb": "0 0 0 1px rgba(0, 0, 0, 0.25)",
    "radius-thumb": "4px",
  },
  light: {
    background: "#efefef",
    surface: "#fafafa",
    text: "#212121",
    "text-soft": "rgba(33, 33, 33, 0.68)",
    ink: "51, 51, 51",
    shadow: "0 2px 4px 0 rgba(0, 0, 0, 0.16)",
    "shadow-popup": "0 16px 48px rgba(0, 0, 0, 0.3)",
    backdrop: "rgba(0, 0, 0, 0.5)",
    yellow: "255, 145, 1",
    green: "0, 160, 66",
    blue: "61, 90, 254",
    red: "229, 57, 43",
  },
  dark: {
    background: "#121212",
    surface: "#1d1d1d",
    text: "#dddddd",
    "text-soft": "rgba(221, 221, 221, 0.68)",
    ink: "221, 221, 221",
    shadow: "none",
    "shadow-popup": "0 0 0 1px rgba(255, 255, 255, 0.1), 0 16px 48px rgba(0, 0, 0, 0.6)",
    backdrop: "rgba(0, 0, 0, 0.65)",
    yellow: "252, 214, 99",
    green: "128, 201, 148",
    blue: "137, 179, 248",
    red: "241, 139, 130",
  },
};

const STYLE_ID = "full-house-tokens";

function declarations(values: Record<string, string>): string {
  return Object.entries(values)
    .map(([name, value]) => `--fh-${name}: ${value};`)
    .join(" ");
}

export function tokensCss(): string {
  return [
    `:root { ${declarations(MINIMALIST.shared)} ${declarations(MINIMALIST.light)} }`,
    `:root[data-fh-mode="dark"] { ${declarations(MINIMALIST.dark)} }`,
  ].join("\n");
}

/** Puts the variables on the page once; custom properties reach into every shadow root. */
export function installTokens(): void {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = tokensCss();
  document.head.append(style);
}

export function applyMode(hass: Pick<HomeAssistant, "themes">): void {
  const mode = hass.themes?.darkMode ? "dark" : "light";
  if (document.documentElement.dataset.fhMode !== mode)
    document.documentElement.dataset.fhMode = mode;
}
