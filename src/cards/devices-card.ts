import { css, html, nothing, type TemplateResult } from "lit";
import { checkOptions, requireOption } from "../core/card-options";
import { entityIdOf } from "../core/config";
import { machinesOf } from "../core/discovery/discovery";
import type { Rated } from "../core/discovery/rating";
import { languageOf, t } from "../core/i18n";
import { shownId, withoutDoubles } from "../core/light-pairs";
import { lightsAfterGroups, roomGroups } from "../core/room-groups";
import type { HomeAssistant } from "../core/types";
import { cardStyles, configElement, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { deviceCards, deviceListStyles, machineCards, type DeviceItem } from "./device-list";
import { notice, noticeStyles } from "./notice";
import { anyDevice, shownRooms } from "./picker";

export interface DevicesCardConfig extends FullHouseCardConfig {
  entities?: DeviceItem[];
  /** Instead of `entities`: the robots that the topic Household has. */
  robots?: boolean;
  /** Together with `robots`: in front of them the machines, which have cards of their own. */
  machines?: boolean;
  /** Show the full names, for a list that mixes rooms. */
  full_name?: boolean;
}

/** More would fill the card picker. */
const PREVIEWED_DEVICES = 4;

/** Several devices, such as all of one kind in a room. */
export class DevicesCard extends FullHouseCard<DevicesCardConfig> {
  static override styles = [
    cardStyles,
    deviceListStyles,
    noticeStyles,
    css`
      p {
        margin: 0 4px;
        font-size: 14px;
        color: var(--fh-text-soft);
      }
    `,
  ];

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
    checkOptions(config, {
      entities: "devices",
      robots: "flag",
      machines: "flag",
      full_name: "flag",
    });
    if (!config.robots) requireOption(config, "entities");
    super.setConfig(config);
  }

  override getGridOptions(): Record<string, unknown> {
    return { columns: "full", rows: "auto" };
  }

  protected override watched(hass: HomeAssistant): string[] {
    return [
      ...this.machines(hass).flatMap(({ entities }) => entities),
      ...this.items(hass).map(entityIdOf),
    ];
  }

  /** Devices that the user has chosen stay, whatever is chosen for the topics. */
  private items(hass: HomeAssistant): DeviceItem[] {
    const { entities, robots } = this.config ?? {};
    if (entities || !robots) return withoutDoubles(this.home(hass), entities ?? []);
    return this.discovery(hass).items.household.flatMap(({ ability, entities }) =>
      ability === "cleans" ? entities : [],
    );
  }

  private machines(hass: HomeAssistant): Rated[] {
    const { entities, robots, machines } = this.config ?? {};
    if (entities || !robots || !machines) return [];
    return this.discovery(hass).items.household.filter(({ program }) => program);
  }

  /** On the page of Household, nothing else would say so once its last device was left out. */
  private withoutRobots(hass: HomeAssistant): TemplateResult | typeof nothing {
    if (machinesOf(this.discovery(hass)).length > 0)
      return this.preview ? notice(hass, "no_robots") : nothing;
    return html`<p lang=${languageOf(hass)}>${t(hass, "no_devices_left")}</p>`;
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass, config } = this;
    if (!hass || !config) return nothing;
    const [machines, items] = [this.machines(hass), this.items(hass)];
    if (machines.length + items.length === 0)
      return config.entities ? notice(hass, "devices_missing") : this.withoutRobots(hass);
    const home = this.home(hass);
    const ids = items.map((item) => shownId(home, entityIdOf(item)));
    const lightCounts = lightsAfterGroups(home.rooms, ids);
    return html`<div class="devices">
      ${machineCards(
        hass,
        this.ownDashboard,
        machines.map(({ program }) => program!.state),
      )}
      ${deviceCards(hass, this.ownDashboard, items, config.full_name, false, lightCounts)}
    </div>`;
  }
}
