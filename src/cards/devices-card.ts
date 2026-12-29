import { nothing, type TemplateResult } from "lit";
import { checkOptions, requireOption } from "../core/card-options";
import { entityIdOf } from "../core/config";
import { cardStyles, configElement, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { deviceList, deviceListStyles, type DeviceItem } from "./device-list";

export interface DevicesCardConfig extends FullHouseCardConfig {
  entities: DeviceItem[];
  /** Show the full names, for a list that mixes rooms. */
  full_name?: boolean;
}

/** All devices of one kind in a room. */
export class DevicesCard extends FullHouseCard<DevicesCardConfig> {
  static override styles = [cardStyles, deviceListStyles];

  static getConfigElement(): Promise<HTMLElement> {
    return configElement("devices");
  }

  override setConfig(config: DevicesCardConfig): void {
    requireOption(config, "entities");
    checkOptions(config, { entities: "devices", full_name: "flag" });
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
    return deviceList(hass, this.ownDashboard, config.entities, config.full_name);
  }
}
