import { html, nothing, type TemplateResult } from "lit";
import { domainOf } from "../../core/state";
import type { HomeAssistant } from "../../core/types";
import { ClimateControls } from "./climate-controls";
import { CoverControls } from "./cover-controls";
import { LightControls } from "./light-controls";
import { LockControls } from "./lock-controls";
import { MediaControls } from "./media-controls";
import { SwitchControls } from "./switch-controls";
import { VacuumControls } from "./vacuum-controls";

export const CONTROL_ELEMENTS: Record<string, CustomElementConstructor> = {
  "fh-light-controls": LightControls,
  "fh-climate-controls": ClimateControls,
  "fh-cover-controls": CoverControls,
  "fh-media-controls": MediaControls,
  "fh-vacuum-controls": VacuumControls,
  "fh-switch-controls": SwitchControls,
  "fh-lock-controls": LockControls,
};

const KINDS_WITH_CONTROLS = new Set([
  "light",
  "climate",
  "cover",
  "media_player",
  "vacuum",
  "switch",
  "input_boolean",
  "fan",
  "humidifier",
  "lock",
  "weather",
]);

export const hasControls = (entity: string): boolean => KINDS_WITH_CONTROLS.has(domainOf(entity));

/** The controls for a device, or nothing for kinds that have none, such as sensors. */
export function controlsFor(hass: HomeAssistant, entity: string): TemplateResult | typeof nothing {
  switch (domainOf(entity)) {
    case "light":
      return html`<fh-light-controls .hass=${hass} .entity=${entity}></fh-light-controls>`;
    case "climate":
      return html`<fh-climate-controls .hass=${hass} .entity=${entity}></fh-climate-controls>`;
    case "cover":
      return html`<fh-cover-controls .hass=${hass} .entity=${entity}></fh-cover-controls>`;
    case "media_player":
      return html`<fh-media-controls .hass=${hass} .entity=${entity}></fh-media-controls>`;
    case "vacuum":
      return html`<fh-vacuum-controls .hass=${hass} .entity=${entity}></fh-vacuum-controls>`;
    case "switch":
    case "input_boolean":
    case "fan":
    case "humidifier":
      return html`<fh-switch-controls .hass=${hass} .entity=${entity}></fh-switch-controls>`;
    case "lock":
      return html`<fh-lock-controls .hass=${hass} .entity=${entity}></fh-lock-controls>`;
    default:
      return nothing;
  }
}
