import { nothing, type TemplateResult } from "lit";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { deviceList, deviceListStyles } from "./device-list";

export interface DevicesCardConfig extends FullHouseCardConfig {
  entities: string[];
}

/** All devices of one kind in a room. */
export class DevicesCard extends FullHouseCard<DevicesCardConfig> {
  static override styles = [cardStyles, deviceListStyles];

  override getGridOptions(): Record<string, unknown> {
    return { columns: "full", rows: "auto" };
  }

  protected override watched(): string[] {
    return this.config?.entities ?? [];
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass, config } = this;
    return hass && config ? deviceList(hass, this.ownDashboard, config.entities) : nothing;
  }
}
