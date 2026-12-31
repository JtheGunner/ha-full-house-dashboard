import { html, nothing, type TemplateResult } from "lit";
import { domainOf } from "../../core/state";
import type { FullHouseConfig, PopupSection } from "../../core/config";
import type { HomeAssistant } from "../../core/types";
import { discoveryFor } from "../../cards/base-card";
import { machineFor } from "../../core/discovery/discovery";
import { ApplianceControls } from "./appliance-controls";
import { ClimateControls } from "./climate-controls";
import { CoverControls } from "./cover-controls";
import { FanControls } from "./fan-controls";
import { LightControls } from "./light-controls";
import { LockControls } from "./lock-controls";
import { MediaControls } from "./media-controls";
import { SocketControls } from "./socket-controls";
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
  "fh-appliance-controls": ApplianceControls,
  "fh-socket-controls": SocketControls,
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

const isMachine = (hass: HomeAssistant, entity: string, dashboard: FullHouseConfig): boolean =>
  machineFor(discoveryFor(hass, dashboard), entity) !== undefined;
const isSocket = (hass: HomeAssistant, entity: string, dashboard: FullHouseConfig): boolean =>
  discoveryFor(hass, dashboard).sockets.has(entity);

/** The controls of a socket are its only switch, so they cannot be hidden. */
export const needsControls = isSocket;

/** The sections of a popup, with the controls first where they are needed but missing. */
export const withNeededControls = (
  hass: HomeAssistant,
  entity: string,
  dashboard: FullHouseConfig,
  sections: PopupSection[],
): PopupSection[] =>
  needsControls(hass, entity, dashboard) && !sections.includes("controls")
    ? ["controls", ...sections]
    : sections;

/** The sections of a popup, with the upkeep after the controls. */
export function withUpkeep(sections: PopupSection[]): PopupSection[] {
  if (sections.includes("upkeep")) return sections;
  const place = sections.indexOf("controls") + 1;
  return [...sections.slice(0, place), "upkeep", ...sections.slice(place)];
}

export const hasControls = (
  hass: HomeAssistant,
  entity: string,
  dashboard: FullHouseConfig,
): boolean =>
  KINDS_WITH_CONTROLS.has(domainOf(entity)) ||
  isMachine(hass, entity, dashboard) ||
  isSocket(hass, entity, dashboard);

/** The controls for a device, or nothing for kinds that have none, such as sensors. */
export function controlsFor(
  hass: HomeAssistant,
  entity: string,
  dashboard: FullHouseConfig,
): TemplateResult | typeof nothing {
  switch (domainOf(entity)) {
    case "light":
      return html`<fh-light-controls
        .hass=${hass}
        .entity=${entity}
        .dashboard=${dashboard}
      ></fh-light-controls>`;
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
    case "sensor":
      return isMachine(hass, entity, dashboard)
        ? html`<fh-appliance-controls
            .hass=${hass}
            .entity=${entity}
            .dashboard=${dashboard}
          ></fh-appliance-controls>`
        : nothing;
    case "switch":
      return isSocket(hass, entity, dashboard)
        ? html`<fh-socket-controls
            .hass=${hass}
            .entity=${entity}
            .dashboard=${dashboard}
          ></fh-socket-controls>`
        : nothing;
    default:
      return nothing;
  }
}
