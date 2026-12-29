import { html, nothing, type TemplateResult } from "lit";
import { domainOf } from "../../core/state";
import type { FullHouseConfig } from "../../core/config";
import type { HomeAssistant } from "../../core/types";
import { ClimateControls } from "./climate-controls";
import { CoverControls } from "./cover-controls";
import { FanControls } from "./fan-controls";
import { LightControls } from "./light-controls";
import { LockControls } from "./lock-controls";
import { MediaControls } from "./media-controls";
import { UpkeepControls } from "./upkeep-controls";
import { VacuumControls } from "./vacuum-controls";

export const CONTROL_ELEMENTS: Record<string, CustomElementConstructor> = {
  "fh-light-controls": LightControls,
  "fh-climate-controls": ClimateControls,
  "fh-cover-controls": CoverControls,
  "fh-media-controls": MediaControls,
  "fh-vacuum-controls": VacuumControls,
  "fh-upkeep-controls": UpkeepControls,
  "fh-fan-controls": FanControls,
  "fh-lock-controls": LockControls,
};

const KINDS_WITH_CONTROLS = new Set([
  "light",
  "climate",
  "cover",
  "media_player",
  "vacuum",
  "fan",
  "lock",
  "weather",
]);

export const hasControls = (entity: string): boolean => KINDS_WITH_CONTROLS.has(domainOf(entity));

/** The controls for a device, or nothing for kinds that have none, such as sensors. */
export function controlsFor(
  hass: HomeAssistant,
  entity: string,
  dashboard: FullHouseConfig,
): TemplateResult | typeof nothing {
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
      return html`<fh-vacuum-controls
        .hass=${hass}
        .entity=${entity}
        .dashboard=${dashboard}
      ></fh-vacuum-controls>`;
    case "fan":
      return html`<fh-fan-controls .hass=${hass} .entity=${entity}></fh-fan-controls>`;
    case "lock":
      return html`<fh-lock-controls .hass=${hass} .entity=${entity}></fh-lock-controls>`;
    default:
      return nothing;
  }
}
