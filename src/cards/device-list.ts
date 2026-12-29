import { css, html, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import type { FullHouseConfig } from "../core/config";
import type { HomeAssistant } from "../core/types";

/** Several devices as tiles side by side. */
export const deviceListStyles = css`
  .devices {
    display: grid;
    gap: var(--fh-gap);
    grid-template-columns: repeat(auto-fill, minmax(max(140px, calc(50% - var(--fh-gap))), 1fr));
  }
`;

export function deviceList(
  hass: HomeAssistant,
  dashboard: FullHouseConfig | undefined,
  entities: string[],
  fullName = false,
): TemplateResult {
  return html`<div class="devices">
    ${repeat(
      entities,
      (entity) => entity,
      (entity) =>
        html`<fh-entity-card
          .hass=${hass}
          .config=${{ type: "", entity, full_name: fullName, dashboard }}
        ></fh-entity-card>`,
    )}
  </div>`;
}
