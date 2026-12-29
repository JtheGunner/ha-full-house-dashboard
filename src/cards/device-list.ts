import { css, html, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import type { FullHouseConfig } from "../core/config";
import type { HomeAssistant } from "../core/types";

/**
 * Several devices as tiles side by side: at most two, unless a card around the list sets
 * `--tile-min` to have more.
 */
export const deviceListStyles = css`
  .devices {
    display: grid;
    gap: var(--fh-gap);
    grid-template-columns: repeat(
      auto-fill,
      minmax(var(--tile-min, max(140px, calc(50% - var(--fh-gap)))), 1fr)
    );
  }
`;

/** The tiles alone, for a list that has more than devices. */
export const deviceCards = (
  hass: HomeAssistant,
  dashboard: FullHouseConfig,
  entities: string[],
  fullName = false,
): unknown =>
  repeat(
    entities,
    (entity) => entity,
    (entity) =>
      html`<fh-entity-card
        .hass=${hass}
        .config=${{ type: "", entity, full_name: fullName, dashboard }}
      ></fh-entity-card>`,
  );

export const deviceList = (...list: Parameters<typeof deviceCards>): TemplateResult =>
  html`<div class="devices">${deviceCards(...list)}</div>`;
