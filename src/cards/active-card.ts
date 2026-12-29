import { css, html, nothing, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { machinesOf } from "../core/discovery/discovery";
import { EveryMinute } from "../core/every-minute";
import { t } from "../core/i18n";
import { isActive, isUnavailable } from "../core/state";
import { isRunning, needsUser } from "../core/topics/machine";
import type { HomeAssistant } from "../core/types";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { deviceCards, deviceListStyles } from "./device-list";

/** Everything but lights that is running right now, and machines that wait to be emptied. */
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

  constructor() {
    super();
    // A finished machine is only listed for a while.
    new EveryMinute(this);
  }

  private devices(hass: HomeAssistant): string[] {
    return this.home(hass).rooms.flatMap((room) => [
      ...room.media,
      ...room.climates,
      ...room.devices.filter((id) => /^(vacuum|lawn_mower|fan|humidifier)\./.test(id)),
    ]);
  }

  protected override watched(hass: HomeAssistant): string[] {
    const machines = machinesOf(this.discovery(hass)).flatMap(({ entities }) => entities);
    return [...machines, ...this.devices(hass)];
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass } = this;
    if (!hass) return nothing;
    const all = machinesOf(this.discovery(hass));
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
            .config=${{ type: "", entity, dashboard: this.dashboard }}
          ></fh-appliance-card>`,
      )}
      ${deviceCards(hass, this.dashboard, active, true)}
    </div>`;
  }
}
