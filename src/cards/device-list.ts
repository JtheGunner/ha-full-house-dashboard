import { css, html, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { entityIdOf, type FullHouseConfig } from "../core/config";
import type { HomeAssistant } from "../core/types";

/** Several devices as tiles side by side. */
export const deviceListStyles = css`
  .devices {
    display: grid;
    gap: var(--fh-gap);
    grid-template-columns: repeat(auto-fill, minmax(max(140px, calc(50% - var(--fh-gap))), 1fr));
  }
`;

/** A device in a list, as its id or with a name and an icon for its card. */
export type DeviceItem = string | { entity: string; name?: string; icon?: string };

export function deviceList(
  hass: HomeAssistant,
  dashboard: FullHouseConfig | undefined,
  items: DeviceItem[],
  fullName = false,
): TemplateResult {
  return html`<div class="devices">
    ${repeat(items, entityIdOf, (item) => {
      const own: Exclude<DeviceItem, string> = typeof item === "string" ? { entity: item } : item;
      const { entity, name, icon } = own;
      return html`<fh-entity-card
        .hass=${hass}
        .config=${{ type: "", entity, name, icon, full_name: fullName, dashboard }}
      ></fh-entity-card>`;
    })}
  </div>`;
}
