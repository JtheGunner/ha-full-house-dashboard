import { css, html, nothing, type TemplateResult } from "lit";
import { t } from "../core/i18n";
import { isActive, isUnavailable } from "../core/state";
import type { HomeAssistant } from "../core/types";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { deviceList, deviceListStyles } from "./device-list";

/** Everything but lights that is running right now, across all rooms. */
export class ActiveCard extends FullHouseCard<FullHouseCardConfig> {
  static override styles = [
    cardStyles,
    deviceListStyles,
    css`
      .empty {
        padding: 18px;
        font-size: 14px;
        color: var(--fh-text-soft);
      }
    `,
  ];

  protected override watched(hass: HomeAssistant): string[] {
    return this.home(hass).rooms.flatMap((room) => [
      ...room.media,
      ...room.climates,
      ...room.devices.filter((id) => /^(vacuum|lawn_mower|fan|humidifier)\./.test(id)),
    ]);
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass } = this;
    if (!hass) return nothing;
    const active = this.watched(hass).filter(
      (id) => isActive(hass.states[id]) && !isUnavailable(hass.states[id]),
    );
    if (active.length === 0)
      return html`<div class="surface empty">${t(hass, "nothing_active")}</div>`;
    return deviceList(hass, this.ownDashboard, active, true);
  }
}
