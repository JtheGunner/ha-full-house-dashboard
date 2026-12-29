import { css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { canSwitch, COVER, MEDIA, stepTemperature, supports } from "../core/features";
import { t } from "../core/i18n";
import { friendlyName, nameInRoom } from "../core/names";
import { PendingValues } from "../core/pending";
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
}

const TOGGLED = ["light", "switch", "fan", "input_boolean"];

/** One device: state at a glance, the usual control directly on the card, a tap for the popup. */
export class EntityCard extends FullHouseCard<EntityCardConfig> {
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

  private readonly pending = new PendingValues(this);

  override setConfig(config: EntityCardConfig): void {
    if (typeof config.entity !== "string") throw new Error("Full House: an entity is required");
    super.setConfig(config);
  }

  protected override watched(): string[] {
    return this.config ? [this.config.entity] : [];
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    const previous = changed.get("config") as EntityCardConfig | undefined;
    if (previous && previous.entity !== this.config?.entity) this.pending.forget();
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
    const toggles = TOGGLED.includes(domain) && !missing && state !== undefined && canSwitch(state);
    const change = state?.state === "on" ? "turn_off" : "turn_on";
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
                aria-label="${name}: ${t(hass, change)}"
                @click=${() => this.call("homeassistant", change)}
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
      ${missing || !state ? nothing : this.control(hass, state, name)}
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
        if (typeof position !== "number" || !supports(state, COVER.POSITION)) return nothing;
        return html`<fh-slider
          .value=${position}
          label=${name}
          @fh-change=${(event: CustomEvent<{ value: number }>) =>
            this.call("cover", "set_cover_position", { position: event.detail.value })}
        ></fh-slider>`;
      }
      case "climate":
        return this.climateButtons(hass, state);
      case "media_player": {
        if (!["playing", "paused"].includes(state.state)) return nothing;
        const isPlaying = state.state === "playing";
        if (!supports(state, isPlaying ? MEDIA.PAUSE : MEDIA.PLAY)) return nothing;
        return html`<div class="buttons">
          <button
            aria-label="${name}: ${t(hass, isPlaying ? "pause" : "play")}"
            @click=${() => this.call("media_player", isPlaying ? "media_pause" : "media_play")}
          >
            <ha-icon .icon=${isPlaying ? "mdi:pause" : "mdi:play"}></ha-icon>
          </button>
        </div>`;
      }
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
    const change = (direction: 1 | -1) => () => {
      const from = this.pending.value("temperature", reported);
      const temperature = stepTemperature(state, from, direction);
      this.pending.choose("temperature", temperature);
      this.call("climate", "set_temperature", { temperature });
    };
    return html`<div class="buttons">
      <button aria-label=${t(hass, "decrease")} @click=${change(-1)}>
        <ha-icon icon="mdi:minus"></ha-icon>
      </button>
      <button @click=${() => this.popup({ entityId: state.entity_id })}>
        ${formatDegrees(hass, this.pending.value("temperature", reported))}
      </button>
      <button aria-label=${t(hass, "increase")} @click=${change(1)}>
        <ha-icon icon="mdi:plus"></ha-icon>
      </button>
    </div>`;
  }

  private call(domain: string, service: string, data: Record<string, unknown> = {}): void {
    void this.hass?.callService(domain, service, { entity_id: this.config?.entity, ...data });
  }
}
