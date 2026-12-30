import { switchPair, type ShownState } from "./light-pairs";
import { domainOf } from "./state";
import type { HomeAssistant } from "./types";

export interface CardAction {
  action: string;
  [key: string]: unknown;
}

export interface TileButton {
  entity: string;
  icon?: string;
  tap_action?: CardAction;
}

/** What a tap does right away; devices of other kinds have more to choose from than a tap. */
const TAP_SERVICES: Record<string, string> = {
  light: "toggle",
  scene: "turn_on",
  script: "turn_on",
  button: "press",
  input_button: "press",
};

export function automaticTap(hass: HomeAssistant, entityId: string, openPopup: () => void): void {
  const domain = domainOf(entityId);
  const service = TAP_SERVICES[domain];
  if (service) void hass.callService(domain, service, { entity_id: entityId });
  else openPopup();
}

/**
 * Switches a lamp that has a switch, or nothing for everything else, which Home Assistant can
 * switch as well.
 */
export function pairToggle(
  hass: HomeAssistant,
  state: ShownState | undefined,
): (() => void) | undefined {
  return state?.lamp && (() => switchPair(hass, state, state.state !== "on"));
}

/** Runs the chosen action of a tap, or `automatic` where none is chosen. */
export function runTap(
  node: HTMLElement,
  options: {
    entityId?: string;
    action?: CardAction;
    automatic: () => void;
    /** Takes the place of Home Assistant's own way to switch, unless that has to ask first. */
    toggle?: () => void;
    openPopup: (entityId?: string) => void;
  },
): void {
  const { entityId, action, automatic, toggle, openPopup } = options;
  if (!action) return automatic();
  if (action.action === "none") return;
  if (action.action === "toggle" && toggle && !action.confirmation) return toggle();
  if (action.action === "more-info")
    return openPopup(typeof action.entity === "string" ? action.entity : entityId);
  // Home Assistant runs it, with its own confirmation and error messages.
  node.dispatchEvent(
    new CustomEvent("hass-action", {
      detail: { config: { entity: entityId, tap_action: action }, action: "tap" },
      bubbles: true,
      composed: true,
    }),
  );
}
