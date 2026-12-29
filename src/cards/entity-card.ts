import { css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { deviceSwitch } from "../components/switch";
import { COVER, MEDIA, stepTemperature, supports } from "../core/features";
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

/** One device: state at a glance, the usual control directly on the card, a tap for the popup. */
export class EntityCard extends FullHouseCard<EntityCardConfig> {
  static override styles = [
    cardStyles,
    css`
      .surface {
        display: grid;
        align-items: center;
        gap: 12px;
        padding: 16px;
      }
      fh-switch {
        grid-area: switch;
        justify-self: end;
        z-index: 1;
      }
      .icon {
        grid-area: icon;
        justify-self: start;
      }
      .text {
        grid-area: text;
        min-width: 0;
      }
      .control {
        grid-area: control;
        display: flex;
        align-items: center;
        gap: 8px;
        z-index: 1;
      }
      .control > * {
        flex: 1;
        min-width: 0;
      }
      .missing {
        opacity: 0.5;
      }
      .control button {
        display: grid;
        place-items: center;
        height: 44px;
        border-radius: var(--fh-radius-control);
        --mdc-icon-size: 22px;
        font-size: 17px;
        font-weight: 600;
      }
      .control button:not(.step) {
        min-width: max-content;
      }
      .control button.step {
        flex: 0 1 44px;
        min-width: 30px;
        background: var(--fh-control);
        transition: scale 0.12s;
      }
      .control button.step:active {
        scale: 0.94;
      }
      :host([look="focus"]),
      :host([look="focus"]) .surface {
        height: 100%;
      }
      :host([look="focus"]) .surface {
        grid-template:
          "icon switch" minmax(28px, auto)
          "text text" 1fr "control control" auto / auto 1fr;
      }
      :host([look="focus"]) .text {
        align-self: end;
      }
      :host([look="air"]) .surface {
        grid-template: "icon text switch" auto "control control control" auto / auto 1fr auto;
        row-gap: 8px;
      }
      :host([look="air"][in-list]) .surface {
        padding: 13px 0;
        background: none;
        box-shadow: none;
      }
      :host([look="air"][in-list]) .cover::before {
        inset: 4px -8px;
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
    const full = friendlyName(state, config.entity);
    const roomName = config.full_name ? undefined : this.roomOf(hass, config.entity)?.name;
    const name = config.name ?? nameInRoom(full, roomName);
    const missing = isUnavailable(state);
    const surface = `surface ${missing ? "missing" : ""} ${isActive(state) ? "on" : ""}`;
    const control = missing || !state ? nothing : this.control(hass, state, name);
    return html`<div class=${surface} style="--color:${colorOf(state)}">
      <span class="icon"><ha-icon .icon=${lookOf(state).icon}></ha-icon></span>
      <button class="text cover" @click=${() => this.popup({ entityId: config.entity })}>
        <span class="name">${name}</span>
        <span class="label">${stateText(hass, state)}</span>
      </button>
      ${deviceSwitch(hass, state, name)}
      ${control === nothing ? nothing : html`<div class="control">${control}</div>`}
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
          unit=" %"
          @fh-change=${(event: CustomEvent<{ value: number }>) =>
            this.call("light", "turn_on", { brightness_pct: event.detail.value })}
        ></fh-slider>`;
      case "cover": {
        const position = state.attributes.current_position;
        if (typeof position !== "number" || !supports(state, COVER.POSITION)) return nothing;
        return html`<fh-slider
          .value=${position}
          label=${name}
          unit=" %"
          @fh-change=${(event: CustomEvent<{ value: number }>) =>
            this.call("cover", "set_cover_position", { position: event.detail.value })}
        ></fh-slider>`;
      }
      case "climate":
        return this.climateButtons(hass, state, name);
      case "media_player":
        return this.player(hass, state, name);
      default:
        return nothing;
    }
  }

  /** Playback and volume, each only while it has an effect and the player can do it. */
  private player(
    hass: HomeAssistant,
    state: HassEntityState,
    name: string,
  ): TemplateResult | typeof nothing {
    if (!["playing", "paused"].includes(state.state)) return nothing;
    const isPlaying = state.state === "playing";
    const canChange = supports(state, isPlaying ? MEDIA.PAUSE : MEDIA.PLAY);
    const level = state.attributes.volume_level;
    const hasVolume = supports(state, MEDIA.VOLUME) && typeof level === "number";
    if (!canChange && !hasVolume) return nothing;
    return html`${
      canChange
        ? html`<button
            class="step"
            aria-label="${name}: ${t(hass, isPlaying ? "pause" : "play")}"
            @click=${() => this.call("media_player", isPlaying ? "media_pause" : "media_play")}
          >
            <ha-icon .icon=${isPlaying ? "mdi:pause" : "mdi:play"}></ha-icon>
          </button>`
        : nothing
    }
    ${
      hasVolume
        ? html`<fh-slider
            .value=${Math.round(level * 100)}
            label="${name}: ${t(hass, "volume")}"
            unit=" %"
            @fh-change=${(event: CustomEvent<{ value: number }>) =>
              this.call("media_player", "volume_set", { volume_level: event.detail.value / 100 })}
          ></fh-slider>`
        : nothing
    }`;
  }

  private climateButtons(
    hass: HomeAssistant,
    state: HassEntityState,
    name: string,
  ): TemplateResult | typeof nothing {
    const reported = state.attributes.temperature;
    if (typeof reported !== "number" || state.state === "off") return nothing;
    const change = (direction: 1 | -1) => () => {
      const from = this.pending.value("temperature", reported);
      const temperature = stepTemperature(state, from, direction);
      this.pending.choose("temperature", temperature);
      this.call("climate", "set_temperature", { temperature });
    };
    return html`<button
        class="step"
        aria-label="${name}: ${t(hass, "decrease")}"
        @click=${change(-1)}
      >
        <ha-icon icon="mdi:minus"></ha-icon>
      </button>
      <button @click=${() => this.popup({ entityId: state.entity_id })}>
        ${formatDegrees(hass, this.pending.value("temperature", reported))}
      </button>
      <button class="step" aria-label="${name}: ${t(hass, "increase")}" @click=${change(1)}>
        <ha-icon icon="mdi:plus"></ha-icon>
      </button>`;
  }

  private call(domain: string, service: string, data: Record<string, unknown> = {}): void {
    void this.hass?.callService(domain, service, { entity_id: this.config?.entity, ...data });
  }
}
