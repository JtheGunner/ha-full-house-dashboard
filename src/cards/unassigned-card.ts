import { css, html, nothing, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { checkOptions, requireOption } from "../core/card-options";
import { entityIdOf, type EntityItem } from "../core/config";
import { looseKinds } from "../core/home-model";
import { t } from "../core/i18n";
import { TOPIC_PATHS } from "../core/navigate";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import type { DevicesCardConfig } from "./devices-card";
import { headingStyles, listHeading } from "./heading-card";

export interface UnassignedCardConfig extends FullHouseCardConfig {
  entities: EntityItem[];
  /** Whether fewer than half of all devices have an area; then they are shown here. */
  is_most: boolean;
}

export const UNASSIGNED_ICON = "mdi:home-search-outline";
/** From here on a kind needs more than three rows of two, and gets the whole width. */
const LONG_FROM = 7;

/**
 * The devices that no room shows: by kind where that is most of them, else one line that opens their
 * page.
 */
export class UnassignedCard extends FullHouseCard<UnassignedCardConfig> {
  static override styles = [
    cardStyles,
    headingStyles,
    css`
      /* The kinds of a row share its width, so that no row ends in an empty space. */
      .kinds {
        display: flex;
        flex-wrap: wrap;
        align-items: start;
        gap: var(--fh-gap);
      }
      section {
        flex: 1 1 min(100%, 320px);
        min-width: 0;
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--fh-gap);
        /* As many tiles side by side as fit, not only two as in the column of a room. */
        --tile-min: 140px;
      }
      /* Beside it, the rest of its height would stay empty. */
      .long {
        flex-basis: 100%;
      }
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

  /** The config of each list, kept while it stays the same: a new one would draw all its tiles. */
  private readonly lists = new Map<string, DevicesCardConfig>();

  override setConfig(config: UnassignedCardConfig): void {
    requireOption(config, "entities");
    checkOptions(config, { entities: "entities", is_most: "flag" });
    super.setConfig(config);
  }

  override getGridOptions(): Record<string, unknown> {
    return { columns: "full", rows: "auto" };
  }

  protected override watched(): string[] {
    return this.config?.entities.map(entityIdOf) ?? [];
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass, config } = this;
    if (!hass || !config) return nothing;
    const groups = looseKinds(hass, config.entities.map(entityIdOf));
    const count = groups.reduce((sum, { entities }) => sum + entities.length, 0);
    if (count === 0) return nothing;
    if (!config.is_most)
      return html`<div class="surface">
        <span class="icon"><ha-icon .icon=${UNASSIGNED_ICON}></ha-icon></span>
        ${this.pageButton(
          TOPIC_PATHS.unassigned,
          html`<span class="name"
            >${count} ${t(hass, count === 1 ? "device_without_room" : "devices_without_room")}</span
          >`,
        )}
      </div>`;
    return html`${listHeading(t(hass, "not_assigned"))}
      <p>${t(hass, "assign_devices")}</p>
      <div class="kinds">
        ${repeat(
          groups,
          ({ title }) => title,
          ({ title, entities }) =>
            html`<section class=${entities.length >= LONG_FROM ? "long" : ""}>
              ${listHeading(t(hass, title), true)}
              <fh-devices-card
                .hass=${hass}
                .config=${this.listConfig(title, entities)}
              ></fh-devices-card>
            </section>`,
        )}
      </div>`;
  }

  private listConfig(kind: string, entities: string[]): DevicesCardConfig {
    const known = this.lists.get(kind);
    if (
      known &&
      known.dashboard === this.ownDashboard &&
      known.entities?.join() === entities.join()
    )
      return known;
    const config = { type: "", entities, dashboard: this.ownDashboard };
    this.lists.set(kind, config);
    return config;
  }
}
