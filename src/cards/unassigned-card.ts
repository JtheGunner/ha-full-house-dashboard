import { css, html, nothing, type TemplateResult } from "lit";
import { looseKinds } from "../core/home-model";
import { t } from "../core/i18n";
import { navigate, TOPIC_PATHS } from "../core/navigate";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { headingStyles, listHeading } from "./heading-card";

export interface UnassignedCardConfig extends FullHouseCardConfig {
  entities: string[];
  /** Whether fewer than half of all devices have an area; then they are shown here. */
  is_most: boolean;
}

export const UNASSIGNED_ICON = "mdi:home-search-outline";

/**
 * The devices that no room shows: by kind where that is most of them, else one line that opens their
 * page.
 */
export class UnassignedCard extends FullHouseCard<UnassignedCardConfig> {
  static override styles = [
    cardStyles,
    headingStyles,
    css`
      p {
        margin: 0 4px 8px;
        font-size: 14px;
        line-height: 1.35;
      }
      .surface {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        align-items: center;
        gap: 14px;
        min-height: 64px;
        padding: 10px 16px;
      }
      .name {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    `,
  ];

  override setConfig(config: UnassignedCardConfig): void {
    if (!Array.isArray(config.entities))
      throw new Error("Full House: a list of entities is required");
    super.setConfig(config);
  }

  override getGridOptions(): Record<string, unknown> {
    return { columns: "full", rows: "auto" };
  }

  protected override watched(): string[] {
    return this.config?.entities ?? [];
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass, config } = this;
    if (!hass || !config) return nothing;
    const groups = looseKinds(hass, config.entities);
    const count = groups.reduce((sum, [, entities]) => sum + entities.length, 0);
    if (count === 0) return nothing;
    if (!config.is_most)
      return html`<div class="surface">
        <span class="icon"><ha-icon .icon=${UNASSIGNED_ICON}></ha-icon></span>
        <button class="cover" @click=${() => navigate(this, TOPIC_PATHS.unassigned)}>
          <span class="name"
            >${count} ${t(hass, count === 1 ? "device_without_room" : "devices_without_room")}</span
          >
        </button>
      </div>`;
    return html`${listHeading(t(hass, "not_assigned"))}
      <p>${t(hass, "assign_devices")}</p>
      ${groups.map(
        ([key, entities]) =>
          html`${listHeading(t(hass, key), true)}
            <fh-devices-card
              .hass=${hass}
              .config=${{ type: "", entities, dashboard: this.dashboard }}
            ></fh-devices-card>`,
      )}`;
  }
}
