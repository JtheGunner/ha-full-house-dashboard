import { css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { deviceSwitch } from "../components/switch";
import { accentStyle, deviceColor, isLight } from "../core/accent";
import { pairToggle, runTap, type CardAction } from "../core/card-actions";
import { entityIdOf } from "../core/config";
import { EveryMinute } from "../core/every-minute";
import { checkOptions, colorText, requireOption } from "../core/card-options";
import { CLIMATE, COVER, MEDIA, stepTemperature, supports } from "../core/features";
import { t } from "../core/i18n";
import { adjustLight, type ShownState } from "../core/light-pairs";
import { friendlyName, nameInRoom, nameOfDevice } from "../core/names";
import { scaleOf, stepFrom } from "../core/number-scale";
import { PendingValues } from "../core/pending";
import { keysOf, lastPressed } from "../core/keys";
import { asksToPress, hasRiskyOption, isEntrance, isOpening } from "../core/press";
import { robotAction } from "../core/robot-action";
import { roomGroups } from "../core/room-groups";
import {
  brightnessPercent,
  canDim,
  domainOf,
  formatDegrees,
  isActive,
  isUnavailable,
  lookOf,
  reportedState,
  stateText,
  writtenState,
} from "../core/state";
import { modeOf, styleOf } from "../core/tokens";
import type { HassEntityState, HomeAssistant } from "../core/types";
import { cardStyles, configElement, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { anyDevice, shownRooms } from "./picker";
import { pillStyles } from "./pill";

export interface EntityCardConfig extends FullHouseCardConfig {
  entity: string;
  name?: string;
  /** Show the full name, for lists that mix rooms. */
  full_name?: boolean;
  icon?: string;
  color?: string | number[];
  /** Without slider and buttons; the switch stays. */
  hide_control?: boolean;
  tap_action?: CardAction;
}

/** The values of a device side by side; what does not answer is left out while another does. */
function readingsText(hass: HomeAssistant, readings: string[]): string {
  const known = readings.filter((id) => reportedState(hass, id) !== undefined);
  const shown = known.length > 0 ? known : readings.slice(0, 1);
  return shown.map((id) => stateText(hass, hass.states[id])).join(" · ");
}

/** Kinds whose control on the card shows their state already. */
const SHOWN_BY_CONTROL = ["select", "input_select", "number", "input_number"];

/** Whether a player has nothing that could be paused or played on. */
const isIdle = ({ state }: HassEntityState): boolean => !["playing", "paused"].includes(state);

/** One device: state at a glance, the usual control directly on the card, a tap for the popup. */
export class EntityCard extends FullHouseCard<EntityCardConfig> {
  static override properties = {
    ...FullHouseCard.properties,
    pill: { type: Boolean, reflect: true },
    lightCount: { attribute: false },
  };

  static override styles = [
    cardStyles,
    css`
      :host,
      .surface {
        height: 100%;
      }
      .surface {
        display: grid;
        grid-template:
          "icon switch" minmax(28px, auto)
          "text text" 1fr "control control" auto / auto 1fr;
        align-items: center;
        gap: 12px;
        padding: 16px;
      }
      .surface:not(.on) {
        background: var(--fh-surface-rest);
        box-shadow: var(--fh-shadow-rest);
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
        align-self: end;
        min-width: 0;
      }
      .control {
        grid-area: control;
        display: flex;
        align-items: center;
        gap: 8px;
        min-height: 44px;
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
      .control button:disabled {
        opacity: 0.4;
        pointer-events: none;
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
      .control button.press {
        background: var(--fh-control);
        font-size: 14px;
        transition: scale 0.12s;
      }
      .control button.value {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .choice {
        display: grid;
        align-items: center;
      }
      .choice > * {
        grid-area: 1 / 1;
      }
      .choice select {
        appearance: none;
        width: 100%;
        height: 44px;
        padding-inline: 12px 32px;
        border: 0;
        border-radius: var(--fh-radius-control);
        font: inherit;
        font-size: 14px;
        font-weight: 600;
        text-overflow: ellipsis;
        color: var(--fh-text);
        background: var(--fh-control);
        cursor: pointer;
      }
      .choice option {
        color: var(--fh-text);
        background: var(--fh-surface-solid);
      }
      .choice ha-icon {
        --mdc-icon-size: 20px;
        justify-self: end;
        margin-inline-end: 7px;
        pointer-events: none;
      }
      .control button.step:active,
      .control button.press:active,
      .action:active {
        scale: 0.94;
      }
      /* The one round button of a pill, like the round switch. */
      .action {
        flex: none;
        z-index: 1;
        display: grid;
        place-items: center;
        width: 44px;
        height: 44px;
        border-radius: 50%;
        --mdc-icon-size: 22px;
        background: var(--fh-control);
        transition: scale 0.12s;
      }
    `,
    pillStyles,
  ];

  /** Set by a list that shows its devices as a row of flat pieces. */
  declare pill: boolean | undefined;

  /** Set by a list that shows the lights of this group behind it: how many there are. */
  declare lightCount: number | undefined;

  private readonly pending = new PendingValues(this);

  constructor() {
    super();
    // A button says how long ago it was pressed.
    new EveryMinute(this);
  }

  /** The first light, else the first device; a room without both still has something to show. */
  static getStubConfig(hass: HomeAssistant): object {
    const rooms = shownRooms(hass);
    const [entity = anyDevice(hass) ?? ""] = [
      ...rooms.flatMap((room) => [...room.lights, ...room.devices]),
      ...rooms.flatMap(roomGroups).flatMap((group) => group.entities),
    ];
    return { entity };
  }

  static getConfigElement(): Promise<HTMLElement> {
    return configElement("entity");
  }

  override setConfig(config: EntityCardConfig): void {
    requireOption(config, "entity");
    checkOptions(config, {
      entity: "entity",
      name: "text",
      full_name: "flag",
      icon: "text",
      color: "color",
      hide_control: "flag",
      tap_action: "action",
    });
    super.setConfig(config);
  }

  protected override watched(hass: HomeAssistant): string[] {
    if (!this.config) return [];
    const { entity } = this.config;
    return [entity, ...(this.readings(hass, entity) ?? []), ...this.keys(hass)];
  }

  /** A device that one can only set up is no thing to operate in passing; its popup has all of it. */
  private isSetUp(hass: HomeAssistant, entity: string): boolean {
    return !!this.readings(hass, entity) && hass.entities[entity]?.entity_category === "config";
  }

  /** The keys of a remote control for which this card stands; they are side by side in its popup. */
  private keys(hass: HomeAssistant): string[] {
    const { entity } = this.config!;
    if (domainOf(entity) !== "button" || !this.readings(hass, entity)) return [];
    return keysOf(hass, entity, this.dashboard.hide?.map(entityIdOf));
  }

  /** All values of a device that this card stands for, such as those of an air sensor. */
  private readings(hass: HomeAssistant, entity: string): string[] | undefined {
    return this.home(hass).readings[entity];
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    const previous = changed.get("config") as EntityCardConfig | undefined;
    if (previous && previous.entity !== this.config?.entity) this.pending.forget();
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass, config } = this;
    if (!hass || !config) return nothing;
    const state = this.shownStateOf(hass, config.entity);
    const readings = this.readings(hass, config.entity);
    const full = readings ? nameOfDevice(hass, config.entity) : friendlyName(state, config.entity);
    const room = this.roomOf(hass, config.entity);
    const name = config.name || nameInRoom(full, config.full_name ? undefined : room?.name);
    const [style, mode] = [styleOf(this.dashboard), modeOf(hass)];
    const own = colorText(config.color);
    const accent = accentStyle(own ?? deviceColor(state, style, mode, room), style, mode, {
      ground: isActive(state) ? "on" : "rest",
      isLight: own === undefined && isLight(state),
      backgrounds: this.dashboard.backgrounds,
    });
    const missing = isUnavailable(state);
    const isPill = this.pill === true;
    const surface = `surface ${missing ? "missing" : ""} ${isActive(state) ? "on" : ""}`;
    const control =
      isPill || missing || !state || config.hide_control || this.isSetUp(hass, config.entity)
        ? nothing
        : this.control(hass, state, name);
    const isShownBelow = control !== nothing && SHOWN_BY_CONTROL.includes(domainOf(config.entity));
    const last = lastPressed(hass, this.keys(hass));
    const label = isShownBelow
      ? ""
      : readings
        ? readingsText(hass, last ? [last] : readings)
        : this.stateWithCount(hass, state);
    return html`<div class=${surface} style=${accent}>
      <span class="icon"><ha-icon .icon=${config.icon || lookOf(state).icon}></ha-icon></span>
      <button class="text cover" @click=${(event: Event) => this.tap(event)}>
        <span class="name">${name}</span>
        ${label === "" ? nothing : html`<span class="label">${label}</span>`}
      </button>
      ${isPill ? this.mainAction(hass, state, name) : this.switchOf(hass, state, name)}
      ${control === nothing ? nothing : html`<div class="control">${control}</div>`}
    </div>`;
  }

  private stateWithCount(hass: HomeAssistant, state: ShownState | undefined): string {
    const text = stateText(hass, state);
    const { lightCount: count } = this;
    return count ? `${text} · ${t(hass, "count_lights", { count })}` : text;
  }

  /** One tap must not cut a running program off; the popup has a button that asks. */
  private isSocket(hass: HomeAssistant, entity: string): boolean {
    return domainOf(entity) === "switch" && this.discovery(hass).sockets.has(entity);
  }

  private switchOf(
    hass: HomeAssistant,
    state: ShownState | undefined,
    name: string,
  ): TemplateResult | typeof nothing {
    if (this.isSocket(hass, this.config!.entity)) return nothing;
    return deviceSwitch(hass, state, name, this.pill);
  }

  /** The most frequent control that takes one tap: playback, that of a robot, else the switch. */
  private mainAction(
    hass: HomeAssistant,
    state: ShownState | undefined,
    name: string,
  ): TemplateResult | typeof nothing {
    if (!state) return nothing;
    const isPlayer = domainOf(state.entity_id) === "media_player";
    const own =
      isPlayer && !isIdle(state)
        ? this.playback(hass, state, name)
        : this.robotButton(hass, state, name);
    return own === nothing ? this.switchOf(hass, state, name) : own;
  }

  /** Only in a row; the card of a robot leaves this to the popup. */
  private robotButton(
    hass: HomeAssistant,
    state: HassEntityState,
    name: string,
  ): TemplateResult | typeof nothing {
    const action = robotAction(state);
    if (!action) return nothing;
    return html`<button
      class="action"
      aria-label="${name}: ${t(hass, action.isPause ? "pause" : "resume")}"
      @click=${() => this.call(domainOf(state.entity_id), action.service)}
    >
      <ha-icon .icon=${action.isPause ? "mdi:pause" : "mdi:play"}></ha-icon>
    </button>`;
  }

  private tap(event: Event): void {
    const { entity, tap_action } = this.config!;
    const { hass } = this;
    const state = hass && this.shownStateOf(hass, entity);
    const openPopup = (entityId = entity): void => this.popup({ entityId });
    runTap(event.currentTarget as HTMLElement, {
      entityId: state?.entity_id ?? entity,
      action: tap_action,
      automatic: openPopup,
      toggle: hass && pairToggle(hass, state),
      openPopup,
    });
  }

  /** Stays while the device is off, only faint, so that the card keeps its height when switched. */
  private control(
    hass: HomeAssistant,
    state: ShownState,
    name: string,
  ): TemplateResult | typeof nothing {
    switch (domainOf(state.entity_id)) {
      case "light":
        if (!canDim(state)) return nothing;
        return html`<fh-slider
          .value=${brightnessPercent(state) ?? 0}
          .min=${1}
          .disabled=${state.state !== "on" || state.lamp?.is === "away"}
          label="${name}: ${t(hass, "brightness")}"
          unit=" %"
          @fh-change=${(event: CustomEvent<{ value: number }>) =>
            adjustLight(hass, state, { brightness_pct: event.detail.value })}
        ></fh-slider>`;
      case "cover": {
        const position = state.attributes.current_position;
        if (typeof position !== "number" || !supports(state, COVER.POSITION)) return nothing;
        return html`<fh-slider
          .value=${position}
          .disabled=${isEntrance(state) && !isOpening(state)}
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
      case "button":
      case "input_button":
        // What cannot be undone asks first, in the popup.
        return asksToPress(hass, state) || this.keys(hass).length > 0
          ? nothing
          : this.press(t(hass, "press"), name, "press");
      case "scene":
        return this.press(t(hass, "activate"), name, "turn_on");
      case "select":
      case "input_select":
        // What opens a gate or ends a program asks first, in the popup.
        return hasRiskyOption(hass, state) ? nothing : this.options(hass, state, name);
      case "number":
      case "input_number":
        return this.numberButtons(hass, state, name);
      default:
        return nothing;
    }
  }

  private press(label: string, name: string, service: string): TemplateResult {
    return html`<button
      class="press"
      aria-label="${name}: ${label}"
      @click=${() => this.call(domainOf(this.config!.entity), service)}
    >
      ${label}
    </button>`;
  }

  /** The choice itself, so that one tap opens it. */
  private options(
    hass: HomeAssistant,
    state: HassEntityState,
    name: string,
  ): TemplateResult | typeof nothing {
    const { options } = state.attributes;
    if (!Array.isArray(options) || options.length < 2) return nothing;
    const list = options.map(String);
    return html`<span class="choice"
      ><select
        aria-label=${name}
        @change=${(event: Event) => {
          const option = (event.target as HTMLSelectElement).value;
          if (list.includes(option))
            this.call(domainOf(state.entity_id), "select_option", { option });
        }}
      >
        ${list.includes(state.state) ? nothing : html`<option value="" disabled selected>–</option>`}
        ${list.map(
          (option) =>
            html`<option value=${option} .selected=${option === state.state}>
              ${hass.formatEntityState?.(state, option) ?? option}
            </option>`,
        )}</select
      ><ha-icon icon="mdi:chevron-down" aria-hidden="true"></ha-icon
    ></span>`;
  }

  /** Like the temperature of a thermostat; the popup has the way to a value far off. */
  private numberButtons(
    hass: HomeAssistant,
    state: HassEntityState,
    name: string,
  ): TemplateResult | typeof nothing {
    const scale = scaleOf(state);
    const reported = reportedState(hass, state.entity_id);
    if (!scale || reported === undefined || !Number.isFinite(Number(reported))) return nothing;
    const value = this.pending.value("value", Number(reported));
    const step = (direction: 1 | -1, icon: string, label: string): TemplateResult => {
      const next = stepFrom(scale, value, direction);
      return html`<button
        class="step"
        ?disabled=${direction > 0 ? next <= value : next >= value}
        aria-label="${name}: ${label}"
        @click=${() => {
          this.pending.choose("value", next);
          this.call(domainOf(state.entity_id), "set_value", { value: next });
        }}
      >
        <ha-icon .icon=${icon}></ha-icon>
      </button>`;
    };
    return html`${step(-1, "mdi:minus", t(hass, "lower"))}
      <button class="value" @click=${() => this.popup({ entityId: state.entity_id })}>
        ${writtenState(hass, { ...state, state: String(value) })}
      </button>
      ${step(1, "mdi:plus", t(hass, "higher"))}`;
  }

  /** Playback and volume, each only if the player can do it, and faint while nothing plays. */
  private player(hass: HomeAssistant, state: HassEntityState, name: string): TemplateResult {
    const level = state.attributes.volume_level;
    const volume = typeof level === "number" ? level : isIdle(state) ? 0 : undefined;
    const hasVolume = supports(state, MEDIA.VOLUME) && volume !== undefined;
    return html`${this.playback(hass, state, name)}
    ${
      hasVolume
        ? html`<fh-slider
            .value=${Math.round(volume * 100)}
            .disabled=${isIdle(state)}
            label="${name}: ${t(hass, "volume")}"
            unit=" %"
            @fh-change=${(event: CustomEvent<{ value: number }>) =>
              this.call("media_player", "volume_set", { volume_level: event.detail.value / 100 })}
          ></fh-slider>`
        : nothing
    }`;
  }

  /** Pause or play, if the player can do it. */
  private playback(
    hass: HomeAssistant,
    state: HassEntityState,
    name: string,
  ): TemplateResult | typeof nothing {
    const isPlaying = state.state === "playing";
    const change = isPlaying ? MEDIA.PAUSE : MEDIA.PLAY;
    if (!supports(state, isIdle(state) ? MEDIA.PAUSE | MEDIA.PLAY : change)) return nothing;
    return html`<button
      class=${this.pill ? "action" : "step"}
      ?disabled=${isIdle(state)}
      aria-label="${name}: ${t(hass, isPlaying ? "pause" : "play")}"
      @click=${() => this.call("media_player", isPlaying ? "media_pause" : "media_play")}
    >
      <ha-icon .icon=${isPlaying ? "mdi:pause" : "mdi:play"}></ha-icon>
    </button>`;
  }

  private climateButtons(
    hass: HomeAssistant,
    state: HassEntityState,
    name: string,
  ): TemplateResult | typeof nothing {
    const reported = state.attributes.temperature;
    const target = typeof reported === "number" ? reported : undefined;
    // With a range instead of one temperature, there is nothing to step; the popup has both ends.
    if (target === undefined && !supports(state, CLIMATE.TARGET | CLIMATE.RANGE)) return nothing;
    const isOff = target === undefined || state.state === "off";
    const change = (direction: 1 | -1) => () => {
      if (target === undefined) return;
      const from = this.pending.value("temperature", target);
      const temperature = stepTemperature(state, from, direction);
      this.pending.choose("temperature", temperature);
      this.call("climate", "set_temperature", { temperature });
    };
    return html`<button
        class="step"
        ?disabled=${isOff}
        aria-label="${name}: ${t(hass, "decrease")}"
        @click=${change(-1)}
      >
        <ha-icon icon="mdi:minus"></ha-icon>
      </button>
      <button ?disabled=${isOff} @click=${() => this.popup({ entityId: state.entity_id })}>
        ${isOff ? "–" : formatDegrees(hass, this.pending.value("temperature", target))}
      </button>
      <button
        class="step"
        ?disabled=${isOff}
        aria-label="${name}: ${t(hass, "increase")}"
        @click=${change(1)}
      >
        <ha-icon icon="mdi:plus"></ha-icon>
      </button>`;
  }

  private call(domain: string, service: string, data: Record<string, unknown> = {}): void {
    void this.hass?.callService(domain, service, { entity_id: this.config?.entity, ...data });
  }
}
