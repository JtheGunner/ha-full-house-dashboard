import { css, html, nothing, type TemplateResult } from "lit";
import { checkOptions } from "../core/card-options";
import { entityIdOf, type EntityItem } from "../core/config";
import { t } from "../core/i18n";
import { isActive, isUnavailable } from "../core/state";
import type { HomeAssistant } from "../core/types";
import { cardStyles, configElement, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { deviceList, deviceListStyles } from "./device-list";
import { notice, noticeStyles } from "./notice";

export interface ActiveCardConfig extends FullHouseCardConfig {
  /** Area ids; an empty list means all rooms. */
  areas?: string[];
  /** Never listed. */
  exclude?: EntityItem[];
}

/** Everything but lights that is running right now, across all rooms. */
export class ActiveCard extends FullHouseCard<ActiveCardConfig> {
  static override styles = [
    cardStyles,
    deviceListStyles,
    noticeStyles,
    css`
      .empty {
        padding: 18px;
        font-size: 14px;
        color: var(--fh-text-soft);
      }
    `,
  ];

  static getStubConfig(): object {
    return {};
  }

  static getConfigElement(): Promise<HTMLElement> {
    return configElement("active");
  }

  override setConfig(config: ActiveCardConfig): void {
    checkOptions(config, { areas: "areas", exclude: "entities" });
    super.setConfig(config);
  }

  protected override watched(hass: HomeAssistant): string[] {
    const { areas, exclude } = this.config ?? {};
    const excluded = new Set(exclude?.map(entityIdOf));
    return this.home(hass)
      .rooms.filter((room) => !areas?.length || areas.includes(room.id))
      .flatMap((room) => [
        ...room.media,
        ...room.climates,
        ...room.devices.filter((id) => /^(vacuum|lawn_mower|fan|humidifier)\./.test(id)),
      ])
      .filter((id) => !excluded.has(id));
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass } = this;
    if (!hass) return nothing;
    const { areas } = this.config ?? {};
    // An area without devices that count is known and simply has nothing active.
    if (areas?.length && !areas.some((id) => hass.areas[id])) return notice(hass, "room_unknown");
    const active = this.watched(hass).filter(
      (id) => isActive(hass.states[id]) && !isUnavailable(hass.states[id]),
    );
    if (active.length === 0)
      return html`<div class="surface empty">${t(hass, "nothing_active")}</div>`;
    return deviceList(hass, this.ownDashboard, active, true);
  }
}
