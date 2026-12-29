import { css, html, nothing, type TemplateResult } from "lit";
import type { Room } from "../core/home-model";
import { languageOf } from "../core/i18n";
import { friendlyName } from "../core/names";
import { navigate, roomPath } from "../core/navigate";
import {
  colorOf,
  domainOf,
  formatDegrees,
  isActive,
  lookOf,
  stateText,
  temperatureOf,
} from "../core/state";
import type { HomeAssistant } from "../core/types";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";

export interface RoomCardConfig extends FullHouseCardConfig {
  room: string;
}

const MAX_ICONS = 4;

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
export function tileEntities(hass: HomeAssistant, room: Room): string[] {
  const rank = (id: string): number => Number(!isActive(hass.states[id]));
  const kinds = kindsOf(room).map((list) =>
    list === room.lights ? list : [...list].sort((a, b) => rank(a) - rank(b)),
  );
  const first = kinds.map((list) => list[0]).filter((id) => id !== undefined);
  const rest = kinds.flatMap((list) => list.slice(1));
  return [...first, ...rest].slice(0, MAX_ICONS);
}

/** A square tile: tap for the room, small icons to switch or look at what matters most in it. */
export class RoomCard extends FullHouseCard<RoomCardConfig> {
  static override styles = [
    cardStyles,
    css`
      .surface {
        position: relative;
        aspect-ratio: 1;
        overflow: hidden;
        container-type: inline-size;
      }
      .open {
        position: absolute;
        inset: 0;
        width: 100%;
        padding: 14px 58px 14px 14px;
        border-radius: inherit;
        display: flex;
        flex-direction: column;
      }
      .name {
        font-size: clamp(12px, 9cqw, 16px);
        hyphens: auto;
        overflow-wrap: break-word;
      }
      .label {
        font-size: clamp(11px, 7.5cqw, 13px);
      }
      .big {
        position: absolute;
        left: -10%;
        bottom: -10%;
        width: 58%;
        aspect-ratio: 1;
        border-radius: 50%;
        display: grid;
        place-items: center;
        --mdc-icon-size: 30cqw;
        color: rgba(var(--color), 0.5);
        background: rgba(var(--color), 0.12);
        transition:
          background 0.2s,
          color 0.2s;
      }
      .big.active {
        color: rgb(var(--color));
        background: rgba(var(--color), 0.28);
      }
      .icons {
        position: absolute;
        inset: 0 8px 0 auto;
        display: grid;
        grid-template-rows: repeat(4, 1fr);
        align-items: center;
        pointer-events: none;
      }
      .icons .circle {
        pointer-events: auto;
        width: min(42px, 21cqw);
        height: min(42px, 21cqw);
        --mdc-icon-size: min(21px, 11cqw);
      }
    `,
  ];

  override getGridOptions(): Record<string, unknown> {
    return { columns: 6, rows: "auto", min_columns: 3 };
  }

  private room(hass: HomeAssistant): Room | undefined {
    return this.home(hass).rooms.find((room) => room.id === this.config?.room);
  }

  protected override watched(hass: HomeAssistant): string[] {
    const room = this.room(hass);
    if (!room) return [];
    const air = [room.temperature, room.humidity].filter((id) => id !== undefined);
    return [...kindsOf(room).flat(), ...air];
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass } = this;
    const room = hass && this.room(hass);
    if (!room) return nothing;
    const active = [...room.lights, ...room.presence].some((id) => isActive(hass.states[id]));
    const temperature = temperatureOf(hass, room.temperature);
    return html`<div class="surface" lang=${languageOf(hass)}>
      <span class="big ${active ? "active" : ""}" style="--color:${room.color}">
        <ha-icon .icon=${room.icon}></ha-icon>
      </span>
      <button class="open" @click=${() => navigate(this, roomPath(room.id))}>
        <span class="name">${room.name}</span>
        ${
          temperature === undefined
            ? nothing
            : html`<span class="label">${formatDegrees(hass, temperature)}</span>`
        }
      </button>
      <div class="icons">${tileEntities(hass, room).map((id) => this.icon(hass, id))}</div>
    </div>`;
  }

  private icon(hass: HomeAssistant, id: string): TemplateResult {
    const state = hass.states[id];
    const isLight = domainOf(id) === "light";
    return html`<button
      class="circle ${isActive(state) ? "active" : ""}"
      style="--color:${colorOf(state)}"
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
