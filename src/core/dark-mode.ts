import { modeOf } from "./tokens";
import type { HomeAssistant } from "./types";

/**
 * Whether Home Assistant can show the other mode. A theme without colours for both looks the same
 * in either; the standard theme has both and is not in the list.
 */
export function canSwitchMode({ themes }: Pick<HomeAssistant, "themes">): boolean {
  if (typeof themes?.darkMode !== "boolean") return false;
  const shown = themes.themes?.[themes.theme ?? ""];
  return !shown || Boolean(shown.modes?.light && shown.modes.dark);
}

/** Asks Home Assistant for the other mode, as its user profile does; it also stores the choice. */
export function switchMode(
  node: HTMLElement,
  hass: Pick<HomeAssistant, "themes" | "selectedTheme">,
): void {
  const detail = { ...hass.selectedTheme, dark: modeOf(hass) === "light" };
  node.dispatchEvent(new CustomEvent("settheme", { detail, bubbles: true, composed: true }));
}
