import type { HomeAssistant } from "./types";

type Localize = (key: string) => string;

/** By language, for every card of the page. */
const names = new Map<string, Localize | "asked">();

/**
 * The same home with the names of integrations, which Home Assistant loads only for pages of its
 * own. Without them, an integration is called by its domain; `onLoaded` runs when they are there.
 */
export function loadedNames(hass: HomeAssistant, onLoaded: () => void): HomeAssistant {
  const key = hass.locale?.language ?? hass.language ?? "";
  const known = names.get(key);
  if (typeof known === "function") return { ...hass, localize: known };
  if (!known && hass.loadBackendTranslation) {
    names.set(key, "asked");
    hass
      .loadBackendTranslation("title")
      .then((localize) => {
        names.set(key, localize);
        onLoaded();
      })
      // The next page asks again.
      .catch(() => names.delete(key));
  }
  return hass;
}
