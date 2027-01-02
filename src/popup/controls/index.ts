import { html, nothing, type TemplateResult } from "lit";
import { asksToSwitchOn } from "../../core/press";
import { domainOf } from "../../core/state";
import type { FullHouseConfig, PopupSection } from "../../core/config";
import type { HomeAssistant } from "../../core/types";
import { discoveryFor } from "../../cards/base-card";
import { machineFor } from "../../core/discovery/discovery";
import { AlarmControls } from "./alarm-controls";
import { ApplianceControls } from "./appliance-controls";
import { RemoteControls, SelectControls } from "./choice-controls";
import { ClimateControls } from "./climate-controls";
import { CoverControls } from "./cover-controls";
import { FanControls } from "./fan-controls";
import { FieldControls } from "./field-controls";
import { HumidifierControls } from "./humidifier-controls";
import { KeyControls } from "./key-controls";
import { LightControls } from "./light-controls";
import { LockControls } from "./lock-controls";
import { MediaControls } from "./media-controls";
import { MowerControls } from "./mower-controls";
import { NumberControls } from "./number-controls";
import { PictureControls } from "./picture-controls";
import { ButtonControls, RunControls } from "./press-controls";
import { SirenControls } from "./siren-controls";
import { SocketControls } from "./socket-controls";
import { SwitchOnControls } from "./switch-on-controls";
import { EventControls, UpdateControls } from "./told-controls";
import { UpkeepControls } from "./upkeep-controls";
import { VacuumControls } from "./vacuum-controls";
import { ValveControls } from "./valve-controls";
import { WaterHeaterControls } from "./water-heater-controls";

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
  "fh-switch-on-controls": SwitchOnControls,
  "fh-humidifier-controls": HumidifierControls,
  "fh-water-heater-controls": WaterHeaterControls,
  "fh-valve-controls": ValveControls,
  "fh-siren-controls": SirenControls,
  "fh-mower-controls": MowerControls,
  "fh-alarm-controls": AlarmControls,
  "fh-button-controls": ButtonControls,
  "fh-key-controls": KeyControls,
  "fh-run-controls": RunControls,
  "fh-select-controls": SelectControls,
  "fh-number-controls": NumberControls,
  "fh-remote-controls": RemoteControls,
  "fh-field-controls": FieldControls,
  "fh-picture-controls": PictureControls,
  "fh-event-controls": EventControls,
  "fh-update-controls": UpdateControls,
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
  "humidifier",
  "water_heater",
  "valve",
  "siren",
  "lawn_mower",
  "alarm_control_panel",
  "button",
  "input_button",
  "scene",
  "script",
  "select",
  "input_select",
  "number",
  "input_number",
  "remote",
  "text",
  "input_text",
  "time",
  "date",
  "datetime",
  "input_datetime",
  "camera",
  "image",
  "event",
  "update",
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
    case "humidifier":
      return html`<fh-humidifier-controls
        .hass=${hass}
        .entity=${entity}
      ></fh-humidifier-controls>`;
    case "water_heater":
      return html`<fh-water-heater-controls
        .hass=${hass}
        .entity=${entity}
      ></fh-water-heater-controls>`;
    case "valve":
      return html`<fh-valve-controls .hass=${hass} .entity=${entity}></fh-valve-controls>`;
    case "siren":
      return html`<fh-siren-controls .hass=${hass} .entity=${entity}></fh-siren-controls>`;
    case "lawn_mower":
      return html`<fh-mower-controls .hass=${hass} .entity=${entity}></fh-mower-controls>`;
    // Of some machines, only such a sensor tells whether they run.
    case "sensor":
    case "binary_sensor":
      return isMachine(hass, entity, dashboard)
        ? html`<fh-appliance-controls
            .hass=${hass}
            .entity=${entity}
            .dashboard=${dashboard}
          ></fh-appliance-controls>`
        : nothing;
    case "switch":
      if (isSocket(hass, entity, dashboard))
        return html`<fh-socket-controls
          .hass=${hass}
          .entity=${entity}
          .dashboard=${dashboard}
        ></fh-socket-controls>`;
      // Also while it is on, so that the button keeps its place.
      return asksToSwitchOn(hass, { entity_id: entity, state: "off" })
        ? html`<fh-switch-on-controls .hass=${hass} .entity=${entity}></fh-switch-on-controls>`
        : nothing;
    case "alarm_control_panel":
      return html`<fh-alarm-controls .hass=${hass} .entity=${entity}></fh-alarm-controls>`;
    case "button":
    case "input_button":
      return html`<fh-button-controls .hass=${hass} .entity=${entity}></fh-button-controls>`;
    case "scene":
    case "script":
      return html`<fh-run-controls .hass=${hass} .entity=${entity}></fh-run-controls>`;
    case "select":
    case "input_select":
      return html`<fh-select-controls .hass=${hass} .entity=${entity}></fh-select-controls>`;
    case "number":
    case "input_number":
      return html`<fh-number-controls .hass=${hass} .entity=${entity}></fh-number-controls>`;
    case "remote":
      return html`<fh-remote-controls .hass=${hass} .entity=${entity}></fh-remote-controls>`;
    case "text":
    case "input_text":
    case "time":
    case "date":
    case "datetime":
    case "input_datetime":
      return html`<fh-field-controls .hass=${hass} .entity=${entity}></fh-field-controls>`;
    case "camera":
    case "image":
      return html`<fh-picture-controls .hass=${hass} .entity=${entity}></fh-picture-controls>`;
    case "event":
      return html`<fh-event-controls .hass=${hass} .entity=${entity}></fh-event-controls>`;
    case "update":
      return html`<fh-update-controls .hass=${hass} .entity=${entity}></fh-update-controls>`;
    default:
      return nothing;
  }
}
