import type { FullHouseConfig, MomentContent } from "../core/config";
import type { KindName } from "../core/state";
import type { CalendarEvent } from "../core/topics/events";
import type { HomeAssistant } from "../core/types";
import type { FullHousePopup } from "./popup";

/**
 * What a popup shows: one entity, all hints, the people, an event of a calendar, all of the moment
 * area, a list of entities under a title, or what a device tells.
 */
export type PopupTarget =
  | {
      entityId: string;
      /** Shows the entity and its device without anything to press or to set. */
      isReadOnly?: true;
    }
  | {
      title: string;
      icon: string;
      /**
       * Values of one device, the most important first; what else it tells follows. Or one value of
       * each of several devices, under the names of these.
       */
      readings: string[];
    }
  | { hints: true }
  /** Everybody, with the vehicles and animals beside them. */
  | { people: true }
  | { title: string; icon: string; moment: MomentContent }
  | { event: CalendarEvent }
  | {
      title: string;
      icon: string;
      entities: string[];
      /** The same entities under headings, each group of lights there with its lights behind it. */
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
