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

/** Runs the chosen action of a tap, or `automatic` where none is chosen. */
export function runTap(
  node: HTMLElement,
  _hass: HomeAssistant,
  options: {
    entityId?: string;
    action?: CardAction;
    automatic: () => void;
    openPopup: (entityId?: string) => void;
  },
): void {
  const { entityId, action, automatic, openPopup } = options;
  if (!action) return automatic();
  if (action.action === "none") return;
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
