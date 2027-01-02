import { css, html, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { entityIdOf, type FullHouseConfig } from "../core/config";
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

/** A device in a list, as its id or with a name and an icon for its card. */
export type DeviceItem = string | { entity: string; name?: string; icon?: string };

/** The tiles alone, for a list that has more than devices. */
export const deviceCards = (
  hass: HomeAssistant,
  dashboard: FullHouseConfig | undefined,
  items: DeviceItem[],
  fullName = false,
  isPill = false,
  /** How many lights follow each group of them, in a list that has both. */
  lightCounts?: ReadonlyMap<string, number>,
): unknown =>
  repeat(items, entityIdOf, (item) => {
    const own: Exclude<DeviceItem, string> = typeof item === "string" ? { entity: item } : item;
    const { entity, name, icon } = own;
    return html`<fh-entity-card
      .hass=${hass}
      .config=${{ type: "", entity, name, icon, full_name: fullName, dashboard }}
      .lightCount=${lightCounts?.get(entity)}
      ?pill=${isPill}
    ></fh-entity-card>`;
  });

/** The machines of such a list, each by the sensor for its state. */
export const machineCards = (
  hass: HomeAssistant,
  dashboard: FullHouseConfig | undefined,
  machines: string[],
  isPill = false,
): unknown =>
  repeat(
    machines,
    (entity) => entity,
    (entity) =>
      html`<fh-appliance-card
        .hass=${hass}
        .config=${{ type: "", entity, dashboard }}
        ?pill=${isPill}
      ></fh-appliance-card>`,
  );

export const deviceList = (...list: Parameters<typeof deviceCards>): TemplateResult =>
  html`<div class="devices">${deviceCards(...list)}</div>`;
