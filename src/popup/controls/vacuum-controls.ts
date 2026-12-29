import { css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import type { FullHouseConfig } from "../../core/config";
import { supports, VACUUM } from "../../core/features";
import { batteryOf } from "../../core/home-model";
import { languageOf, t } from "../../core/i18n";
import { nameOnDevice } from "../../core/names";
import { domainOf, isUnavailable, stateText } from "../../core/state";
import type { HassEntityState, HomeAssistant } from "../../core/types";
import {
  isAlerting,
  reportsError,
  vacuumPreset,
  type VacuumPreset,
} from "../../core/vacuum-preset";
import { cleanableAreas } from "../../core/vacuum-rooms";
import { controlStyles, DeviceControls, type IconButton } from "./base-controls";

/**
 * Start, stop, dock and find; single rooms, suction power, and what the preset knows about the
 * vacuum: its warnings, its settings and the actions of its station.
 */
export class VacuumControls extends DeviceControls {
  static override properties = {
    hass: { attribute: false },
    entity: { type: String },
    dashboard: { attribute: false },
    areas: { state: true },
    chosen: { state: true },
    alertHeight: { state: true },
  };

  static override styles = [
    controlStyles,
    css`
      .alert {
        min-height: 44px;
        padding: 10px 14px;
        font-weight: 600;
        text-align: start;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        background: color-mix(in srgb, rgb(var(--fh-red)) 14%, var(--fh-surface-solid));
      }
      .alert.full {
        overflow-y: auto;
        white-space: normal;
      }
      .alert:disabled {
        opacity: 1;
        font-weight: 500;
        color: var(--fh-text-soft);
        background: none;
      }
      .rooms {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        min-height: 48px;
      }
      .rooms button {
        padding: 0 16px;
      }
      .settings {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(200px, 100%), 1fr));
        gap: 18px 12px;
      }
      .note {
        font-size: 14px;
        line-height: 1.5;
        color: var(--fh-text-soft);
      }
    `,
  ];

  declare dashboard: FullHouseConfig | undefined;
  /** The areas it can clean one by one; missing while Home Assistant is asked. */
  declare areas: string[] | "failed" | undefined;
  /** The chosen areas in the order they were tapped, in which they are cleaned. */
  declare chosen: string[];
  /**
   * The height of a warning shown in full, "auto" while it is measured. It stays although the text
   * changes: only a tap may move what is below.
   */
  declare alertHeight: number | "auto" | undefined;
  /** The vacuum whose rooms have been asked for. */
  private asked: string | undefined;

  constructor() {
    super();
    this.chosen = [];
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("entity")) {
      this.areas = undefined;
      this.chosen = [];
      this.alertHeight = undefined;
      this.asked = undefined;
    }
    const state = this.hass?.states[this.entity];
    const hasRooms = !!state && !isUnavailable(state) && supports(state, VACUUM.CLEAN_AREA);
    if (this.hass && hasRooms && this.asked !== this.entity) {
      this.asked = this.entity;
      void this.loadAreas(this.hass, this.entity);
    }
    // The popup holds back what follows until the height of the controls is known.
    this.toggleAttribute("loading", hasRooms && this.areas === undefined);
  }

  private async loadAreas(hass: HomeAssistant, entity: string): Promise<void> {
    // Without an answer the vacuum is still useful, only not room by room.
    const areas = await cleanableAreas(hass, entity).catch((error: unknown) => {
      console.warn("Full House Dashboard: the rooms of the vacuum are not known", error);
      return "failed" as const;
    });
    if (entity === this.entity) this.areas = areas;
  }

  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
    const preset = vacuumPreset(hass, this.entity, this.dashboard?.hide);
    const battery = batteryOf(hass, this.entity);
    const first = [
      this.buttons(this.mainButtons(hass, state)),
      preset ? this.alert(hass, state, preset) : nothing,
    ];
    const hasRooms = supports(state, VACUUM.CLEAN_AREA);
    // How much space the rooms need is not known yet; what follows would jump.
    if (hasRooms && this.areas === undefined) return first;
    return [
      ...first,
      hasRooms ? this.rooms(hass) : nothing,
      this.settings(hass, state, preset),
      preset ? this.station(hass, preset) : nothing,
      battery === undefined ? nothing : this.row(t(hass, "battery"), `${battery} %`, nothing),
    ];
  }

  private mainButtons(hass: HomeAssistant, state: HassEntityState): IconButton[] {
    const isRunning = ["cleaning", "returning"].includes(state.state);
    const canPause = isRunning && supports(state, VACUUM.PAUSE);
    const buttons: IconButton[] = [];
    if (canPause)
      buttons.push({
        icon: "mdi:pause",
        label: t(hass, "pause"),
        action: () => this.call("pause"),
      });
    else if (supports(state, VACUUM.START))
      buttons.push({
        icon: "mdi:play",
        label: t(hass, "start"),
        disabled: state.state === "cleaning",
        action: () => this.call("start"),
      });
    if (supports(state, VACUUM.STOP))
      buttons.push({
        icon: "mdi:stop",
        label: t(hass, "stop"),
        disabled: !isRunning && state.state !== "paused",
        action: () => this.call("stop"),
      });
    if (supports(state, VACUUM.RETURN))
      buttons.push({
        icon: "mdi:home-import-outline",
        label: t(hass, "return_home"),
        disabled: ["docked", "returning"].includes(state.state),
        action: () => this.call("return_to_base"),
      });
    if (supports(state, VACUUM.LOCATE))
      buttons.push({
        icon: "mdi:map-marker-outline",
        label: t(hass, "locate"),
        action: () => this.call("locate"),
      });
    return buttons;
  }

  /** One line that is always there, so that nothing moves when a warning comes or goes. */
  private alert(hass: HomeAssistant, state: HassEntityState, preset: VacuumPreset): TemplateResult {
    const alerts = preset.alerts.filter((id) => isAlerting(hass, id));
    const isExplained = alerts.some((id) => reportsError(hass, id));
    const text = [
      ...(state.state === "error" && !isExplained ? [this.errorText(hass, state)] : []),
      ...alerts.map((id) => this.alertText(hass, id)),
    ].join(" · ");
    const { alertHeight } = this;
    return html`<div role="status" class="row">
      <button
        class="alert ${alertHeight === undefined ? "" : "full"}"
        style=${typeof alertHeight === "number" ? `height: ${alertHeight}px` : nothing}
        ?disabled=${text === "" && alertHeight === undefined}
        @click=${this.toggleAlert}
      >
        ${text || t(hass, "all_good")}
      </button>
    </div>`;
  }

  private async toggleAlert(event: Event): Promise<void> {
    const line = event.currentTarget as HTMLElement;
    this.alertHeight = this.alertHeight === undefined ? "auto" : undefined;
    await this.updateComplete;
    if (this.alertHeight === "auto") this.alertHeight = line.offsetHeight;
  }

  /** Some integrations report an error only on the vacuum itself. */
  private errorText(hass: HomeAssistant, state: HassEntityState): string {
    const { error } = state.attributes;
    const text = stateText(hass, state);
    return typeof error === "string" && error !== "" ? `${text}: ${error}` : text;
  }

  private alertText(hass: HomeAssistant, id: string): string {
    const name = nameOnDevice(hass, id);
    if (domainOf(id) === "binary_sensor") return name;
    const state = hass.states[id];
    // Ecovacs reports a number and explains it beside.
    const description = state?.attributes.description;
    return `${name}: ${typeof description === "string" ? description : stateText(hass, state)}`;
  }

  private rooms(hass: HomeAssistant): TemplateResult | typeof nothing {
    if (this.areas === undefined || this.areas === "failed") return nothing;
    if (this.areas.length === 0)
      return hass.user?.is_admin
        ? html`<div class="note">${t(hass, "rooms_not_assigned")}</div>`
        : nothing;
    const areas = this.areas
      .map((id) => ({ id, name: this.dashboard?.rooms?.[id]?.name ?? hass.areas[id]?.name ?? id }))
      .sort((a, b) => a.name.localeCompare(b.name, languageOf(hass)));
    return this.row(
      t(hass, "rooms_to_clean"),
      "",
      html`<div class="rooms">
          ${areas.map(({ id, name }) => {
            const isChosen = this.chosen.includes(id);
            return html`<button
              class=${isChosen ? "on" : ""}
              aria-pressed=${isChosen}
              @click=${() =>
                (this.chosen = isChosen
                  ? this.chosen.filter((other) => other !== id)
                  : [...this.chosen, id])}
            >
              ${name}
            </button>`;
          })}
        </div>
        <button
          class="clean"
          ?disabled=${this.chosen.length === 0}
          @click=${() => {
            this.call("clean_area", { cleaning_area_id: this.chosen });
            this.chosen = [];
          }}
        >
          ${t(hass, "clean_rooms")}
        </button>`,
    );
  }

  private settings(
    hass: HomeAssistant,
    state: HassEntityState,
    preset: VacuumPreset | undefined,
  ): TemplateResult | typeof nothing {
    const choices = [
      supports(state, VACUUM.SPEED)
        ? this.choice(
            t(hass, "suction"),
            state.attributes.fan_speed_list,
            state.attributes.fan_speed,
            this.attributeText(state, "fan_speed"),
            (fan_speed) => this.call("set_fan_speed", { fan_speed }),
          )
        : nothing,
      ...(preset?.settings ?? []).map((id) => this.setting(hass, id)),
    ].filter((choice) => choice !== nothing);
    return choices.length === 0 ? nothing : html`<div class="settings">${choices}</div>`;
  }

  /** A setting without effect right now, such as the water while only vacuuming, stays in place. */
  private setting(hass: HomeAssistant, id: string): TemplateResult | typeof nothing {
    const state = hass.states[id]!;
    const name = nameOnDevice(hass, id);
    if (state.state === "unavailable")
      return this.row(
        name,
        "",
        html`<select aria-label=${name} disabled>
          <option>–</option>
        </select>`,
      );
    return this.choice(
      name,
      state.attributes.options,
      state.state,
      (option) => hass.formatEntityState?.(state, option) ?? option,
      (option) => void hass.callService("select", "select_option", { entity_id: id, option }),
    );
  }

  private station(hass: HomeAssistant, preset: VacuumPreset): TemplateResult | typeof nothing {
    return this.buttons(
      preset.actions.map(({ entity, label, icon }) => ({
        icon,
        label: t(hass, label),
        disabled: hass.states[entity]?.state === "unavailable",
        action: () => void hass.callService("button", "press", { entity_id: entity }),
      })),
      true,
    );
  }
}
