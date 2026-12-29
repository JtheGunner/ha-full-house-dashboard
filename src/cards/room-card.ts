import { css, html, nothing, type TemplateResult } from "lit";
import { accentStyle, deviceColor } from "../core/accent";
import type { Room } from "../core/home-model";
import { languageOf, t } from "../core/i18n";
import { friendlyName } from "../core/names";
import { navigate, roomPath } from "../core/navigate";
import type { Lamp } from "../core/lamp-light";
import { roomStyle } from "../core/room-look";
import { modeOf, styleOf } from "../core/tokens";
import {
  brightnessPercent,
  domainOf,
  formatDegrees,
  isActive,
  lookOf,
  stateText,
  temperatureOf,
} from "../core/state";
import type { HassEntityState, HomeAssistant } from "../core/types";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";

export interface RoomCardConfig extends FullHouseCardConfig {
  room: string;
  /** Twice as wide as the others, with space for more icons. */
  wide?: boolean;
}

const MAX_ICONS = 3;
const MAX_ICONS_WIDE = 5;

/** What can run in a room besides lights, climate and media; locks, cameras and plants cannot. */
const RUNNING = /^(switch|input_boolean|fan|humidifier|vacuum|lawn_mower)\./;

const runningDevices = (room: Room): string[] => room.devices.filter((id) => RUNNING.test(id));

/** Everything the small icons can show, by kind. */
const kindsOf = (room: Room): string[][] => [
  room.lights,
  room.media,
  room.climates,
  room.covers,
  room.openings,
  room.presence,
];

/**
 * What the small icons of a tile show: one per kind of thing first, more of a kind if space is left.
 * Within a kind the active ones come first. Lights keep their place: a tap switches them, and the
 * next tap must reach the same light.
 */
export function tileEntities(hass: HomeAssistant, room: Room, max: number): string[] {
  const rank = (id: string): number => Number(!isActive(hass.states[id]));
  const kinds = kindsOf(room).map((list) =>
    list === room.lights ? list : [...list].sort((a, b) => rank(a) - rank(b)),
  );
  const first = kinds.map((list) => list[0]).filter((id) => id !== undefined);
  const rest = kinds.flatMap((list) => list.slice(1));
  return [...first, ...rest].slice(0, max);
}

/** What goes on in a room, in a few words. */
export function roomText(hass: HomeAssistant, room: Room): string {
  const active = (ids: string[]) => ids.filter((id) => isActive(hass.states[id]));
  const lights = active(room.lights).length;
  if (lights > 0) return `${lights} ${t(hass, lights === 1 ? "light_on" : "lights_on")}`;
  const climates = active(room.climates).map((id) => hass.states[id]!);
  if (climates.length > 0) {
    const heats = climates.some(({ state, attributes }) =>
      ["heating", "preheating"].includes(
        String(attributes.hvac_action ?? (state === "heat" ? "heating" : "")),
      ),
    );
    return t(hass, heats ? "heating_on" : "climate_on");
  }
  if (active(room.media).length > 0) return t(hass, "media_on");
  const devices = active(runningDevices(room)).length;
  if (devices > 0) return `${devices} ${t(hass, devices === 1 ? "device_on" : "devices_on")}`;
  return t(hass, "all_off");
}

/** What a lamp adds to the light of its room; nothing while it is off. */
function lampOf(
  state: HassEntityState | undefined,
  mode: ReturnType<typeof modeOf>,
): Lamp | undefined {
  const color = isActive(state) ? deviceColor(state, "lamplight", mode) : undefined;
  return color === undefined ? undefined : { color, brightness: brightnessPercent(state) ?? 100 };
}

/** A tile: tap for the room, small icons to switch or look at what matters most in it. */
export class RoomCard extends FullHouseCard<RoomCardConfig> {
  static override styles = [
    cardStyles,
    css`
      .surface {
        display: flex;
        flex-direction: column;
        min-height: 158px;
        padding: 16px;
        gap: 12px;
        container-type: inline-size;
        isolation: isolate;
        overflow: hidden;
      }
      /* The icon of the room once more, large and cut off by the tile. */
      .mark {
        position: absolute;
        z-index: -1;
        right: -18px;
        bottom: -26px;
        rotate: -8deg;
        --mdc-icon-size: 132px;
        color: var(--fh-icon-rest);
        opacity: 0.13;
        pointer-events: none;
      }
      .surface.on .mark {
        color: var(--fh-icon-on);
        opacity: 0.2;
      }
      .top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        min-height: 28px;
        font-weight: 600;
      }
      .open {
        margin-top: auto;
      }
      .name {
        font-size: 17px;
        hyphens: auto;
        overflow-wrap: break-word;
      }
      .icons {
        display: flex;
        gap: 8px;
        z-index: 1;
        pointer-events: none;
      }
      .device {
        pointer-events: auto;
        display: grid;
        place-items: center;
        flex: none;
        width: min(40px, calc((100cqw - 16px) / 3));
        aspect-ratio: 1;
        border-radius: var(--fh-radius-small);
        --mdc-icon-size: 20px;
        color: var(--fh-text-soft);
        background: var(--fh-control);
        transition:
          background 0.2s,
          color 0.2s,
          scale 0.12s;
      }
      .device:active {
        scale: 0.92;
      }
      .device.active {
        color: var(--fh-on-accent);
        background: var(--fh-accent);
      }
      /* On a coloured tile a white one stands out; the card of "sky" is white itself. */
      :host(:not([look="sky"])) .surface.on .device.active {
        color: var(--fh-accent);
        background: var(--fh-round-on);
      }
    `,
  ];

  override getGridOptions(): Record<string, unknown> {
    return { columns: this.config?.wide ? 12 : 6, rows: "auto", min_columns: 3 };
  }

  private room(hass: HomeAssistant): Room | undefined {
    return this.home(hass).rooms.find((room) => room.id === this.config?.room);
  }

  protected override watched(hass: HomeAssistant): string[] {
    const room = this.room(hass);
    if (!room) return [];
    const air = [room.temperature, room.humidity].filter((id) => id !== undefined);
    return [...kindsOf(room).flat(), ...runningDevices(room), ...air];
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass } = this;
    const room = hass && this.room(hass);
    if (!room) return nothing;
    const isLit = room.lights.some((id) => isActive(hass.states[id]));
    const value = temperatureOf(hass, room.temperature);
    const temperature = value === undefined ? undefined : formatDegrees(hass, value);
    const devices = tileEntities(hass, room, this.config?.wide ? MAX_ICONS_WIDE : MAX_ICONS);
    const [style, mode] = [styleOf(this.dashboard), modeOf(hass)];
    const lamps = room.lights.map((id) => lampOf(hass.states[id], mode));
    const look = roomStyle({ color: room.color, style, mode, isLit, lamps });
    // On a lit tile the small icons lie on white, also in the dark.
    const iconMode = isLit && style !== "sky" ? "light" : mode;
    return html`<div class="surface ${isLit ? "on" : ""}" style=${look} lang=${languageOf(hass)}>
      ${
        style === "rooms"
          ? html`<ha-icon class="mark" aria-hidden="true" .icon=${room.icon}></ha-icon>`
          : nothing
      }
      <div class="top">
        <span class="icon">
          <ha-icon .icon=${room.icon}></ha-icon>
        </span>
        <span class="temperature">${temperature}</span>
      </div>
      <button class="open cover" @click=${() => navigate(this, roomPath(room.id))}>
        <span class="name">${room.name}</span>
        <span class="label">${roomText(hass, room)}</span>
      </button>
      <div class="icons">${devices.map((id) => this.icon(hass, id, room, iconMode))}</div>
    </div>`;
  }

  private icon(
    hass: HomeAssistant,
    id: string,
    room: Room,
    mode: ReturnType<typeof modeOf>,
  ): TemplateResult {
    const state = hass.states[id];
    const style = styleOf(this.dashboard);
    const isLight = domainOf(id) === "light";
    return html`<button
      class="device ${isActive(state) ? "active" : ""}"
      style=${accentStyle(deviceColor(state, style, mode, room), style, mode)}
      aria-label="${friendlyName(state, id)}: ${stateText(hass, state)}"
      @click=${() =>
        isLight
          ? void hass.callService("light", "toggle", { entity_id: id })
          : this.popup({ entityId: id })}
      @contextmenu=${(event: Event) => {
        event.preventDefault();
        this.popup({ entityId: id });
      }}
    >
      <ha-icon .icon=${lookOf(state).icon}></ha-icon>
    </button>`;
  }
}
