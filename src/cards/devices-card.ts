import { nothing, type TemplateResult } from "lit";
import { checkOptions, requireOption } from "../core/card-options";
import { entityIdOf } from "../core/config";
import { roomGroups } from "../core/room-groups";
import type { HomeAssistant } from "../core/types";
import { cardStyles, configElement, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { deviceList, deviceListStyles, type DeviceItem } from "./device-list";
import { notice, noticeStyles } from "./notice";
import { anyDevice, shownRooms } from "./picker";

export interface DevicesCardConfig extends FullHouseCardConfig {
  entities: DeviceItem[];
  /** Show the full names, for a list that mixes rooms. */
  full_name?: boolean;
}

/** More would fill the card picker. */
const PREVIEWED_DEVICES = 4;

/** All devices of one kind in a room. */
export class DevicesCard extends FullHouseCard<DevicesCardConfig> {
  static override styles = [cardStyles, deviceListStyles, noticeStyles];

  static getStubConfig(hass: HomeAssistant): object {
    const [room] = shownRooms(hass);
    const lists = room
      ? [room.lights, room.devices, ...roomGroups(room).map((group) => group.entities)]
      : [];
    const entities =
      lists.find((list) => list.length > 0) ?? [anyDevice(hass)].filter((id) => id !== undefined);
    return { entities: entities.slice(0, PREVIEWED_DEVICES) };
  }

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
    if (config.entities.length === 0) return notice(hass, "devices_missing");
    return deviceList(hass, this.ownDashboard, config.entities, config.full_name);
  }
}
