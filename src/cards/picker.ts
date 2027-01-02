import type { FullHouseConfig } from "../core/config";
import { isHiddenValue } from "../core/discovery/personal";
import { browsersOf, POPUP_DOMAINS, type Room } from "../core/home-model";
import { t } from "../core/i18n";
import { withMainRoom } from "../core/main-room";
import { shownDashboard } from "../core/shown-dashboard";
import { domainOf } from "../core/state";
import type { HomeAssistant } from "../core/types";
import { discoveryFor, EMPTY_CONFIG, homeOf } from "./base-card";

/** The navigation card is missing: it only works with the pages that the dashboard builds. */
const PICKABLE = [
  "room",
  "entity",
  "devices",
  "heading",
  "header",
  "active",
  "hints",
  "moment",
] as const;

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

function configOf(hass: HomeAssistant): FullHouseConfig {
  const answer = shownDashboard(hass);
  return (typeof answer === "object" && answer.config) || EMPTY_CONFIG;
}

/** The rooms in the order in which the dashboard shows them, for the previews. */
export function shownRooms(hass: HomeAssistant): Room[] {
  const config = configOf(hass);
  return withMainRoom(config, homeOf(hass, config).rooms).map(({ room }) => room);
}

/**
 * A device for the previews of a home whose devices are in no room yet: a light if there is one.
 * As in the rooms, what is hidden, a setting of a device or a browser does not count,
 * nor does what a device says about somebody else.
 */
export function anyDevice(hass: HomeAssistant): string | undefined {
  const config = configOf(hass);
  const browsers = browsersOf(hass, config.topics);
  const discovery = discoveryFor(hass, config);
  const ids = Object.keys(hass.states).filter((id) => {
    const entry = hass.entities[id];
    return (
      !entry?.hidden &&
      !entry?.entity_category &&
      !browsers.has(id) &&
      !isHiddenValue(hass, discovery, id)
    );
  });
  return (
    ids.find((id) => domainOf(id) === "light") ??
    ids.find((id) => POPUP_DOMAINS.includes(domainOf(id)))
  );
}
