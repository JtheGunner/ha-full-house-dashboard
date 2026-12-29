import type { Room } from "../core/home-model";
import { t } from "../core/i18n";
import type { HomeAssistant } from "../core/types";
import { withMainRoom } from "../strategy/dashboard";
import { EMPTY_CONFIG, homeOf } from "./base-card";

/** The navigation card is missing: it only works with the pages that the dashboard builds. */
const PICKABLE = ["room", "entity", "devices", "heading", "header", "active"] as const;

interface CustomCard {
  type: string;
  name: string;
  description: string;
  preview: boolean;
}

declare global {
  interface Window {
    customCards?: CustomCard[];
  }
}

/** Read when the list is shown; `hass` is not known here, but the page has the language. */
const pickerEntry = (card: (typeof PICKABLE)[number]): CustomCard => ({
  type: `fh-${card}-card`,
  get name() {
    return t({ language: document.documentElement.lang }, `card_${card}_name`);
  },
  get description() {
    return t({ language: document.documentElement.lang }, `card_${card}_description`);
  },
  preview: true,
});

/** Offers the cards in Home Assistant's card picker, each once. */
export function registerCards(): void {
  window.customCards = window.customCards ?? [];
  for (const card of PICKABLE) {
    if (window.customCards.some(({ type }) => type === `fh-${card}-card`)) continue;
    window.customCards.push(pickerEntry(card));
  }
}

/** The rooms in the order in which a dashboard without options shows them, for the previews. */
export function shownRooms(hass: HomeAssistant): Room[] {
  const { rooms } = homeOf(hass, EMPTY_CONFIG);
  return withMainRoom(EMPTY_CONFIG, rooms).map(({ room }) => room);
}
