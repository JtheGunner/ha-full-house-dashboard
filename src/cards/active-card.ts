import { css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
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
import { FullBleed } from "./full-bleed";
import { notice, noticeStyles } from "./notice";
import { SteadyRow } from "./steady-row";

export interface ActiveCardConfig extends FullHouseCardConfig {
  /** Area ids; an empty list means all rooms. */
  areas?: string[];
  /** Never listed. */
  exclude?: EntityItem[];
  /** One flat row to swipe sideways, always equally high, instead of cards below each other. */
  row?: boolean;
}

/** What is listed: machines by the sensor for their state, and other devices. */
interface Listed {
  machines: string[];
  devices: string[];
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
      /* As high as one piece, also with nothing in it, so that nothing below it ever moves. */
      .strip {
        display: flow-root;
        height: 60px;
      }
      .strip .empty,
      .strip .notice {
        display: grid;
        place-items: center start;
        height: 100%;
        padding: 0 16px;
        background: var(--fh-surface-rest);
        box-shadow: var(--fh-shadow-rest);
        text-align: start;
      }
      /* It reaches further than the strip, up to the edges of the page and around the shadows. */
      .row {
        --side: max(2px, var(--bleed, 0px));
        display: flex;
        gap: 8px;
        margin: -12px calc(-1 * var(--side)) 0;
        padding: 12px var(--side) 36px;
        scroll-padding-inline: var(--side);
        overflow: auto hidden;
        overscroll-behavior-x: contain;
        scrollbar-width: none;
      }
    `,
  ];

  private readonly steady = new SteadyRow(this);
  /** What the row shows while a finger is on it. */
  private shown: Listed | undefined;

  constructor() {
    super();
    // A finished machine is only listed for a while.
    new EveryMinute(this);
    new FullBleed(this);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.requestUpdate();
  }

  /** Home Assistant also tells a card of new states that it took off the page, as beside the row. */
  protected override shouldUpdate(changed: PropertyValues): boolean {
    return this.isConnected && super.shouldUpdate(changed);
  }

  override getGridOptions(): Record<string, unknown> {
    return this.config?.row ? { columns: "full", rows: "auto" } : super.getGridOptions();
  }

  static getStubConfig(): object {
    return {};
  }

  static getConfigElement(): Promise<HTMLElement> {
    return configElement("active");
  }

  override setConfig(config: ActiveCardConfig): void {
    checkOptions(config, { areas: "areas", exclude: "entities", row: "flag" });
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

  private listed(hass: HomeAssistant): Listed {
    const all = this.machines(hass);
    const now = new Date();
    const machines = [
      ...all.filter((machine) => isRunning(hass, machine)),
      ...all.filter((machine) => needsUser(hass, machine, now)),
    ];
    // One card per device, also when the machine is a fan or thermostat as well.
    const ofMachines = new Set(machines.flatMap(({ thing }) => thing.facts.map(({ id }) => id)));
    const devices = this.devices(hass).filter(
      (id) => isActive(hass.states[id]) && !isUnavailable(hass.states[id]) && !ofMachines.has(id),
    );
    return { machines: machines.map(({ program }) => program!.state), devices };
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass, config } = this;
    if (!hass || !config) return nothing;
    const content = this.content(hass, config);
    return config.row ? html`<div class="strip">${content}</div>` : content;
  }

  private content(hass: HomeAssistant, { areas, row }: ActiveCardConfig): TemplateResult {
    // An area without devices that count is known and simply has nothing active.
    if (areas?.length && !areas.some((id) => hass.areas[id])) return notice(hass, "room_unknown");
    this.shown = (row && this.steady.isHeld && this.shown) || this.listed(hass);
    const { machines, devices } = this.shown;
    if (machines.length + devices.length === 0)
      return html`<div class="surface empty">${t(hass, "nothing_active")}</div>`;
    const cards = html`${repeat(
      machines,
      (entity) => entity,
      (entity) =>
        html`<fh-appliance-card
          .hass=${hass}
          .config=${{ type: "", entity, dashboard: this.ownDashboard }}
          ?pill=${row}
        ></fh-appliance-card>`,
    )}
    ${deviceCards(hass, this.ownDashboard, devices, true, row)}`;
    if (!row) return html`<div class="devices">${cards}</div>`;
    const { onPointerDown, onScroll, onFocus } = this.steady;
    return html`<div
      class="row"
      @pointerdown=${onPointerDown}
      @scroll=${onScroll}
      @focusin=${onFocus}
    >
      ${cards}
    </div>`;
  }
}
