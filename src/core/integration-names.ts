import type { HomeAssistant } from "./types";

type Localize = (key: string) => string;

interface Card {
  requestUpdate(): void;
}

/** By language, for every card of the page; until they are there, the cards that wait for them. */
const names = new Map<string, Localize | Set<Card>>();

/**
 * The same home with the names of integrations, which Home Assistant loads only for pages of its
 * own. Without them, an integration is called by its domain; `card` is drawn again when they are there.
 */
export function loadedNames(hass: HomeAssistant, card: Card): HomeAssistant {
  const key = hass.locale?.language ?? hass.language ?? "";
  const known = names.get(key);
  if (typeof known === "function") return { ...hass, localize: known };
  if (known) known.add(card);
  else if (hass.loadBackendTranslation) {
    const waiting = new Set([card]);
    names.set(key, waiting);
    hass
      .loadBackendTranslation("title")
      .then((localize) => {
        names.set(key, localize);
        for (const item of waiting) item.requestUpdate();
      })
      // The next page asks again.
      .catch(() => names.delete(key));
  }
  return hass;
}
