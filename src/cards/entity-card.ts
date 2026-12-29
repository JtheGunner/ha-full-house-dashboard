import { css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { t } from "../core/i18n";
import { friendlyName, nameInRoom } from "../core/names";
import {
  brightnessPercent,
  canDim,
  colorOf,
  domainOf,
  formatDegrees,
  isActive,
  isUnavailable,
  lookOf,
  stateText,
} from "../core/state";
import type { HassEntityState, HomeAssistant } from "../core/types";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";

export interface EntityCardConfig extends FullHouseCardConfig {
  entity: string;
  name?: string;
  /** Show the full name, for lists that mix rooms. */
  full_name?: boolean;
  /** Without the slider or buttons below the name. */
  compact?: boolean;
}

/** How long a chosen temperature is shown while the thermostat has not confirmed it. */
const CONFIRM_MS = 5000;

const TOGGLED = ["light", "switch", "fan", "input_boolean"];

/** One device: state at a glance, the usual control directly on the card, a tap for the popup. */
export class EntityCard extends FullHouseCard<EntityCardConfig> {
  static override properties = { chosenTarget: { state: true } };

  static override styles = [
    cardStyles,
    css`
      .surface {
        padding: 12px;
        display: grid;
        gap: 12px;
      }
      .head {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .text {
        flex: 1;
        min-width: 0;
        min-height: 42px;
        display: flex;
        flex-direction: column;
        justify-content: center;
      }
      .missing {
        opacity: 0.5;
      }
      .buttons {
        display: flex;
        gap: 8px;
      }
      .buttons button {
        flex: 1;
        display: grid;
        place-items: center;
        height: 42px;
        border-radius: var(--fh-radius-control);
        background: rgba(var(--fh-ink), 0.06);
        --mdc-icon-size: 20px;
        font-weight: 600;
      }
      @media (hover: hover) {
        .buttons button:hover {
          background: rgba(var(--fh-ink), 0.12);
        }
      }
    `,
  ];

  /** The temperature chosen last, until the thermostat reports it: quick taps add up. */
  declare chosenTarget: number | undefined;
  private confirmTimer: ReturnType<typeof setTimeout> | undefined;

  override setConfig(config: EntityCardConfig): void {
    if (typeof config.entity !== "string") throw new Error("Full House: an entity is required");
    super.setConfig(config);
    this.forgetTarget();
  }

  protected override watched(): string[] {
    return this.config ? [this.config.entity] : [];
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.forgetTarget();
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    const previous = changed.get("config") as EntityCardConfig | undefined;
    if (previous && previous.entity !== this.config?.entity) this.forgetTarget();
    const reported = this.hass?.states[this.config?.entity ?? ""]?.attributes.temperature;
    if (this.chosenTarget !== undefined && reported === this.chosenTarget) this.forgetTarget();
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass, config } = this;
    if (!hass || !config) return nothing;
    const state = hass.states[config.entity];
    const domain = domainOf(config.entity);
    const full = friendlyName(state, config.entity);
    const roomName = config.full_name ? undefined : this.roomOf(hass, config.entity)?.name;
    const name = config.name ?? nameInRoom(full, roomName);
    const missing = isUnavailable(state);
    const toggles = TOGGLED.includes(domain) && !missing;
    const active = isActive(state);
    const circle = `circle ${active ? "active" : ""}`;
    const icon = html`<ha-icon .icon=${lookOf(state).icon}></ha-icon>`;
    return html`<div class="surface ${missing ? "missing" : ""}" style="--color:${colorOf(state)}">
      <div class="head">
        ${
          toggles
            ? html`<button
                class=${circle}
                aria-pressed=${state?.state === "on"}
                aria-label="${name}: ${t(hass, state?.state === "on" ? "turn_off" : "turn_on")}"
                @click=${() => this.call("homeassistant", "toggle")}
              >
                ${icon}
              </button>`
            : html`<span class=${circle}>${icon}</span>`
        }
        <button class="text" @click=${() => this.popup({ entityId: config.entity })}>
          <span class="name">${name}</span>
          <span class="label">${stateText(hass, state)}</span>
        </button>
      </div>
      ${config.compact || missing || !state ? nothing : this.control(hass, state, name)}
    </div>`;
  }

  private control(
    hass: HomeAssistant,
    state: HassEntityState,
    name: string,
  ): TemplateResult | typeof nothing {
    switch (domainOf(state.entity_id)) {
      case "light":
        if (!canDim(state) || state.state !== "on") return nothing;
        return html`<fh-slider
          .value=${brightnessPercent(state) ?? 0}
          .min=${1}
          label="${name}: ${t(hass, "brightness")}"
          @fh-change=${(event: CustomEvent<{ value: number }>) =>
            this.call("light", "turn_on", { brightness_pct: event.detail.value })}
        ></fh-slider>`;
      case "cover": {
        const position = state.attributes.current_position;
        if (typeof position !== "number") return nothing;
        return html`<fh-slider
          .value=${position}
          label=${name}
          @fh-change=${(event: CustomEvent<{ value: number }>) =>
            this.call("cover", "set_cover_position", { position: event.detail.value })}
        ></fh-slider>`;
      }
      case "climate":
        return this.climateButtons(hass, state);
      case "media_player":
        if (!["playing", "paused"].includes(state.state)) return nothing;
        return html`<div class="buttons">
          <button
            aria-label="${name}: ${t(hass, "play_pause")}"
            @click=${() => this.call("media_player", "media_play_pause")}
          >
            <ha-icon .icon=${state.state === "playing" ? "mdi:pause" : "mdi:play"}></ha-icon>
          </button>
        </div>`;
      default:
        return nothing;
    }
  }

  private climateButtons(
    hass: HomeAssistant,
    state: HassEntityState,
  ): TemplateResult | typeof nothing {
    const reported = state.attributes.temperature;
    if (typeof reported !== "number" || state.state === "off") return nothing;
    const rawStep = Number(state.attributes.target_temp_step);
    const step = rawStep > 0 ? rawStep : 0.5;
    const min = Number(state.attributes.min_temp ?? -Infinity);
    const max = Number(state.attributes.max_temp ?? Infinity);
    const change = (by: number) => () => {
      const from = this.chosenTarget ?? reported;
      const temperature = Math.min(max, Math.max(min, Number((from + by).toFixed(2))));
      this.chooseTarget(temperature);
      this.call("climate", "set_temperature", { temperature });
    };
    return html`<div class="buttons">
      <button aria-label=${t(hass, "decrease")} @click=${change(-step)}>
        <ha-icon icon="mdi:minus"></ha-icon>
      </button>
      <button @click=${() => this.popup({ entityId: state.entity_id })}>
        ${formatDegrees(hass, this.chosenTarget ?? reported)}
      </button>
      <button aria-label=${t(hass, "increase")} @click=${change(step)}>
        <ha-icon icon="mdi:plus"></ha-icon>
      </button>
    </div>`;
  }

  private chooseTarget(temperature: number): void {
    clearTimeout(this.confirmTimer);
    this.chosenTarget = temperature;
    this.confirmTimer = setTimeout(() => this.forgetTarget(), CONFIRM_MS);
  }

  private forgetTarget(): void {
    clearTimeout(this.confirmTimer);
    this.chosenTarget = undefined;
  }

  private call(domain: string, service: string, data: Record<string, unknown> = {}): void {
    void this.hass?.callService(domain, service, { entity_id: this.config?.entity, ...data });
  }
}
