import { css, html, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import type { FullHouseConfig } from "../core/config";
import { styleOf } from "../core/tokens";
import type { HomeAssistant } from "../core/types";

/** Several devices: tiles side by side in the style `focus`, rows on one card in `air`. */
export const deviceListStyles = css`
  .devices {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }
  .devices.focus {
    gap: var(--fh-gap);
    grid-template-columns: repeat(auto-fill, minmax(max(140px, calc(50% - var(--fh-gap))), 1fr));
  }
  .devices.air {
    padding: 4px 18px;
    border-radius: var(--fh-radius);
    background: var(--fh-surface);
    box-shadow: var(--fh-shadow);
  }
  .devices.air > * + * {
    border-top: 1px solid var(--fh-line);
  }
`;

export function deviceList(
  hass: HomeAssistant,
  dashboard: FullHouseConfig,
  entities: string[],
  fullName = false,
): TemplateResult {
  return html`<div class="devices ${styleOf(dashboard)}">
    ${repeat(
      entities,
      (entity) => entity,
      (entity) =>
        html`<fh-entity-card
          in-list
          .hass=${hass}
          .config=${{ type: "", entity, full_name: fullName, dashboard }}
        ></fh-entity-card>`,
    )}
  </div>`;
}
