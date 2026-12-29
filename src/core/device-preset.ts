import { airPurifierPreset } from "./air-purifier-preset";
import type { EntityItem } from "./config";
import type { DevicePreset } from "./preset";
import { domainOf } from "./state";
import type { HomeAssistant } from "./types";
import { inControls, vacuumPreset } from "./vacuum-preset";

export interface PopupPreset extends DevicePreset {
  /** What the controls show of the preset. */
  controls: string[];
  /**
   * Whether a part without a level gets a line as well. A purifier has one or two filters, whose
   * lines must not appear later in an open popup; a vacuum leaves out what it does not report.
   */
  keepsUnknownParts: boolean;
}

/** The preset for a kind of device, or nothing when there is none or it recognises nothing. */
export function presetOf(
  hass: HomeAssistant,
  entityId: string,
  hide?: EntityItem[],
): PopupPreset | undefined {
  switch (domainOf(entityId)) {
    case "vacuum": {
      const preset = vacuumPreset(hass, entityId, hide);
      return preset && { ...preset, controls: inControls(preset), keepsUnknownParts: false };
    }
    case "fan": {
      const preset = airPurifierPreset(hass, entityId, hide);
      return preset && { ...preset, controls: [], keepsUnknownParts: true };
    }
    default:
      return undefined;
  }
}
