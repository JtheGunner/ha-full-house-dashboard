import { switchedParts, switchPair, type ShownState } from "./light-pairs";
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

/** How a tap switches a lamp that has a switch. What is shown decides, not one of the two. */
export interface PairToggle {
  run: () => void;
  /** The same for Home Assistant, which asks first. */
  action: CardAction;
}

/** Nothing for everything but a pair, because Home Assistant can switch that itself. */
export function pairToggle(
  hass: HomeAssistant,
  state: ShownState | undefined,
): PairToggle | undefined {
  if (!state?.lamp) return undefined;
  const on = state.state !== "on";
  return {
    run: () => switchPair(hass, state, on),
    action: {
      action: "perform-action",
      perform_action: on ? "light.turn_on" : "light.turn_off",
      target: { entity_id: switchedParts(hass, state, on) },
    },
  };
}

/** Runs the chosen action of a tap, or `automatic` where none is chosen. */
export function runTap(
  node: HTMLElement,
  options: {
    entityId?: string;
    action?: CardAction;
    automatic: () => void;
    /** Takes the place of Home Assistant's own way to switch. */
    toggle?: PairToggle;
    openPopup: (entityId?: string) => void;
  },
): void {
  const { entityId, action: chosen, automatic, toggle, openPopup } = options;
  if (!chosen) return automatic();
  if (chosen.action === "none") return;
  const { confirmation } = chosen;
  const isPairToggle = chosen.action === "toggle" && toggle !== undefined;
  if (isPairToggle && !confirmation) return toggle.run();
  const action = isPairToggle ? { ...toggle.action, confirmation } : chosen;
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
