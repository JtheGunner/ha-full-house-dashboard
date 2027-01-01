import type { FullHouseConfig, MomentContent } from "../core/config";
import type { KindName } from "../core/state";
import type { CalendarEvent } from "../core/topics/events";
import type { HomeAssistant } from "../core/types";
import type { FullHousePopup } from "./popup";

/**
 * What a popup shows: one entity, all hints, an event of a calendar, all of the moment area, or a
 * list of entities under a title.
 */
export type PopupTarget =
  | { entityId: string }
  | { hints: true }
  | { title: string; icon: string; moment: MomentContent }
  | { event: CalendarEvent }
  | {
      title: string;
      icon: string;
      entities: string[];
      /** The same entities under headings, one for each group. */
      groups?: { title: string; entities: string[] }[];
      allOff?: boolean;
      /** What the entities have in common; it gives the popup its colour. */
      kind?: KindName;
    };

let popup: FullHousePopup | undefined;

/**
 * Inside `home-assistant`, next to its own dialogs: only there do built-in cards find their data
 * and do their events (details dialog, navigation) reach Home Assistant.
 */
export function host(): ParentNode & Node {
  return document.querySelector("home-assistant")?.shadowRoot ?? document.body;
}

/** Opens the popup, or goes one level deeper when it is open already. */
export function openPopup(
  hass: HomeAssistant,
  dashboard: FullHouseConfig,
  target: PopupTarget,
): void {
  if (!popup?.isConnected) {
    popup = document.createElement("fh-popup") as FullHousePopup;
    host().appendChild(popup);
  }
  popup.hass = hass;
  popup.open(dashboard, target);
}

export function updatePopup(hass: HomeAssistant): void {
  if (popup?.isConnected && popup.hass !== hass) popup.hass = hass;
}
