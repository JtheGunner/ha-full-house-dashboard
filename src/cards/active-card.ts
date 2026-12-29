import { css, html, nothing, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { checkOptions } from "../core/card-options";
import { entityIdSet, type EntityItem } from "../core/config";
import { areaOfMachine, machinesOf } from "../core/discovery/discovery";
import type { Rated } from "../core/discovery/rating";
import { EveryMinute } from "../core/every-minute";
import { t } from "../core/i18n";
import { isActive, isUnavailable } from "../core/state";
import { isRunning, needsUser } from "../core/topics/machine";
import type { HomeAssistant } from "../core/types";
import { cardStyles, configElement, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { deviceCards, deviceListStyles } from "./device-list";
import { notice, noticeStyles } from "./notice";

export interface ActiveCardConfig extends FullHouseCardConfig {
  /** Area ids; an empty list means all rooms. */
  areas?: string[];
  /** Never listed. */
  exclude?: EntityItem[];
}

/** Everything but lights that is running right now, and machines that wait to be emptied. */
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

  constructor() {
    super();
    // A finished machine is only listed for a while.
    new EveryMinute(this);
  }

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

  private isChosen(areaId: string | undefined): boolean {
    const { areas } = this.config ?? {};
    return !areas?.length || (areaId !== undefined && areas.includes(areaId));
  }

  private excluded(): ReadonlySet<string> {
    // In YAML an option without a value is null.
    return entityIdSet(this.config?.exclude ?? []);
  }

  private devices(hass: HomeAssistant): string[] {
    const excluded = this.excluded();
    return this.home(hass)
      .rooms.filter(({ id }) => this.isChosen(id))
      .flatMap((room) => [
        ...room.media,
        ...room.climates,
        ...room.devices.filter((id) => /^(vacuum|lawn_mower|fan|humidifier)\./.test(id)),
      ])
      .filter((id) => !excluded.has(id));
  }

  /** A machine has one card, so each of the entities it reads stands for it. */
  private machines(hass: HomeAssistant): Rated[] {
    const excluded = this.excluded();
    return machinesOf(this.discovery(hass)).filter(
      (machine) =>
        this.isChosen(areaOfMachine(machine)) && !machine.entities.some((id) => excluded.has(id)),
    );
  }

  protected override watched(hass: HomeAssistant): string[] {
    const machines = this.machines(hass).flatMap(({ entities }) => entities);
    return [...machines, ...this.devices(hass)];
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass } = this;
    if (!hass) return nothing;
    const { areas } = this.config ?? {};
    // An area without devices that count is known and simply has nothing active.
    if (areas?.length && !areas.some((id) => hass.areas[id])) return notice(hass, "room_unknown");
    const all = this.machines(hass);
    const now = new Date();
    const machines = [
      ...all.filter((machine) => isRunning(hass, machine)),
      ...all.filter((machine) => needsUser(hass, machine, now)),
    ];
    // One card per device, also when the machine is a fan or thermostat as well.
    const ofMachines = new Set(machines.flatMap(({ thing }) => thing.facts.map(({ id }) => id)));
    const active = this.devices(hass).filter(
      (id) => isActive(hass.states[id]) && !isUnavailable(hass.states[id]) && !ofMachines.has(id),
    );
    if (machines.length + active.length === 0)
      return html`<div class="surface empty">${t(hass, "nothing_active")}</div>`;
    return html`<div class="devices">
      ${repeat(
        machines.map(({ program }) => program!.state),
        (entity) => entity,
        (entity) =>
          html`<fh-appliance-card
            .hass=${hass}
            .config=${{ type: "", entity, dashboard: this.ownDashboard }}
          ></fh-appliance-card>`,
      )}
      ${deviceCards(hass, this.ownDashboard, active, true)}
    </div>`;
  }
}
