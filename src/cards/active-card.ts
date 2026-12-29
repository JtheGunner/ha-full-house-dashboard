import { css, html, nothing, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { t } from "../core/i18n";
import { isActive, isUnavailable } from "../core/state";
import type { HomeAssistant } from "../core/types";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";

/** Everything but lights that is running right now, across all rooms. */
export class ActiveCard extends FullHouseCard<FullHouseCardConfig> {
  static override styles = [
    cardStyles,
    css`
      .list {
        display: grid;
        gap: 8px;
      }
      .empty {
        padding: 18px 16px;
        font-size: 13px;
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
    return html`<div class="list">
      ${repeat(
        active,
        (entity) => entity,
        (entity) =>
          html`<fh-entity-card
            .hass=${hass}
            .config=${{ type: "", entity, full_name: true, dashboard: this.dashboard }}
          ></fh-entity-card>`,
      )}
    </div>`;
  }
}
