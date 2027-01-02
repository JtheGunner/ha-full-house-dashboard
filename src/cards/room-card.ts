import { css, html, nothing, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { accentStyle, deviceColor, type Ground, isLight } from "../core/accent";
import {
  automaticTap,
  pairToggle,
  runTap,
  type CardAction,
  type TileButton,
} from "../core/card-actions";
import { LongPress } from "../components/long-press";
import { areaIdOf } from "../core/assumed-rooms";
import { checkOptions, colorText, valueText } from "../core/card-options";
import { entityIdOf } from "../core/config";
import { areaOfMachine, machinesOf, type Discovery } from "../core/discovery/discovery";
import type { Rated } from "../core/discovery/rating";
import { presenceSensors, type Room } from "../core/home-model";
import { languageOf, t, widestCount, type LocaleKey } from "../core/i18n";
import { friendlyName } from "../core/names";
import { navigate, roomPath } from "../core/navigate";
import type { Lamp } from "../core/lamp-light";
import { shownState, withoutDoubles } from "../core/light-pairs";
import { roomGroups } from "../core/room-groups";
import { roomStyle } from "../core/room-look";
import { themeColor } from "../core/theme-color";
import { modeOf, styleOf } from "../core/tokens";
import {
  brightnessPercent,
  formatDegrees,
  hasOnOff,
  isActive,
  lookOf,
  reportedState,
  stateText,
  temperatureOf,
} from "../core/state";
import { isRunning } from "../core/topics/machine";
import type { HassEntityState, HomeAssistant } from "../core/types";
import { cardStyles, configElement, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { notice, noticeStyles } from "./notice";
import { shownRooms } from "./picker";

export interface RoomCardConfig extends FullHouseCardConfig {
  /** The area id. */
  room?: string;
  /** Twice as wide as the others, with space for more icons. */
  wide?: boolean;
  name?: string;
  icon?: string;
  color?: string | number[];
  subtitle?: string;
  subtitle_entity?: string;
  subtitle_attribute?: string;
  hide_subtitle?: boolean;
  value_entity?: string;
  value_attribute?: string;
  hide_value?: boolean;
  /** All of them are shown, plain ids too; an empty list means the automatic choice. */
  buttons?: (string | TileButton)[];
  hide_buttons?: boolean;
  tap_action?: CardAction;
}

const MAX_ICONS = 3;
const MAX_ICONS_WIDE = 5;

/** What can run in a room besides lights, climate and media; locks, cameras and plants cannot. */
const RUNNING = /^(switch|input_boolean|fan|humidifier|vacuum|lawn_mower)\./;

/**
 * The socket of a machine is always on, so it says nothing; the machine counts instead. So is the
 * wireless network of a router, which is no device that somebody left on.
 */
function runningDevices(room: Room, { sockets, fieldItems }: Discovery): string[] {
  const ofKeepers = new Set(
    fieldItems.technology.keepers.flatMap(({ thing }) => thing.facts.map(({ id }) => id)),
  );
  return room.devices.filter((id) => RUNNING.test(id) && !sockets.has(id) && !ofKeepers.has(id));
}

const machinesIn = (room: Room, discovery: Discovery): Rated[] =>
  machinesOf(discovery).filter((machine) => areaOfMachine(machine) === room.id);

/** Everything the small icons can show, by kind; the icon of the room tells the presence. */
const kindsOf = (room: Room): string[][] => [
  room.lights,
  room.media,
  room.climates,
  room.covers,
  room.openings,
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

/** The buttons of a tile without its own. */
export const automaticButtons = (hass: HomeAssistant, room: Room, isWide: boolean): TileButton[] =>
  tileEntities(hass, room, isWide ? MAX_ICONS_WIDE : MAX_ICONS).map((entity) => ({ entity }));

export type Presence = "present" | "absent" | "unreachable";

/**
 * What all presence sensors of a room say together, each with the parts of its device. It is empty
 * only when each device says so, for which one of its parts is enough.
 */
export function presenceOf(hass: HomeAssistant, devices: string[][]): Presence | undefined {
  if (devices.length === 0) return undefined;
  if (devices.flat().some((id) => isActive(hass.states[id]))) return "present";
  // Once the sensor itself is gone, a part that sees nobody does not prove an empty room.
  const isKnown = devices.every(
    (ids) =>
      hass.states[ids[0]!]?.state !== "unavailable" &&
      ids.some((id) => reportedState(hass, id) !== undefined),
  );
  return isKnown ? "absent" : "unreachable";
}

const PRESENCE_TEXT: Record<Presence, LocaleKey> = {
  present: "presence_on",
  absent: "presence_off",
  unreachable: "device_not_reachable",
};

/** What goes on in a room, in a few words. */
export function roomText(hass: HomeAssistant, room: Room, discovery: Discovery): string {
  const active = (ids: string[]) => ids.filter((id) => isActive(shownState(hass, room, id)));
  const lights = active(room.lights).length;
  if (lights > 0) return t(hass, "lights_on", { count: lights });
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
  const machines = machinesIn(room, discovery).filter((machine) => isRunning(hass, machine));
  // A machine counts once, also when its device has a fan or a switch as well.
  const ofMachines = new Set(machines.flatMap(({ thing }) => thing.facts.map(({ id }) => id)));
  const others = active(runningDevices(room, discovery)).filter((id) => !ofMachines.has(id));
  const devices = machines.length + others.length;
  if (devices > 0) return t(hass, "devices_on", { count: devices });
  return t(hass, "all_off");
}

/**
 * Everything `roomText` can say of any room, so that tiles beside each other keep the same height,
 * also when one of them has no heating.
 */
export function roomTexts(hass: HomeAssistant, room: Room, discovery: Discovery): string[] {
  const counted = (key: LocaleKey, count: number): string[] =>
    widestCount(hass, key, Math.max(count, 9)).split("\n");
  const devices = [...machinesIn(room, discovery), ...runningDevices(room, discovery)];
  return [
    t(hass, "all_off"),
    ...counted("lights_on", room.lights.length),
    t(hass, "heating_on"),
    t(hass, "climate_on"),
    t(hass, "media_on"),
    ...counted("devices_on", devices.length),
  ];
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
    noticeStyles,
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
      /* The colour of the room shines from behind its icon, over whatever the surface is. */
      :host([look="sky"]) .surface.on {
        background: radial-gradient(190px 160px at 30px 30px, var(--fh-glow)), var(--fh-surface-on);
      }
      :host([look="sky"]) .surface.on:dir(rtl) {
        background:
          radial-gradient(190px 160px at calc(100% - 30px) 30px, var(--fh-glow)),
          var(--fh-surface-on);
      }
      /* Somebody is there without a light: weaker than a lit room. The ring takes no space. */
      .surface.occupied {
        background: var(--fh-surface-occupied);
        box-shadow: 0 0 0 1.5px color-mix(in srgb, var(--fh-icon-rest) 50%, transparent);
      }
      :host(:is([look="focus"], [look="theme"])) .surface.occupied {
        --fh-icon-rest: var(--fh-icon-occupied);
        --fh-text-soft: var(--fh-text-soft-occupied);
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
      .surface.occupied .mark {
        opacity: 0.18;
      }
      .surface.on .mark {
        color: var(--fh-icon-on);
        opacity: 0.2;
      }
      .top {
        display: flex;
        align-items: center;
        gap: 8px;
        min-height: 28px;
        font-weight: 600;
      }
      /* The disc of the presence reaches into the gaps around the icon, so it moves nothing. */
      .top .icon {
        box-sizing: border-box;
        width: 36px;
        height: 36px;
        margin: -4px;
        border: 1.5px solid transparent;
        border-radius: 50%;
        transition:
          background 0.2s,
          color 0.2s;
      }
      .icon:is(.present, .unreachable) {
        --mdc-icon-size: 22px;
      }
      .icon.present {
        color: var(--fh-on-icon);
        background: var(--fh-icon-rest);
      }
      .surface.on .icon.present {
        color: var(--fh-on-icon);
        background: var(--fh-icon-on);
      }
      /* The whole tile is filled there, so the icon has the colour of the tile. */
      :host(:is([look="focus"], [look="theme"])) .surface.on .icon.present {
        color: var(--fh-surface-on);
      }
      .icon.unreachable {
        border: 1.5px dashed var(--fh-text-soft);
      }
      /* A state of any length stays inside the tile. */
      .temperature {
        margin-inline-start: auto;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .open {
        margin-top: auto;
      }
      .name {
        font-size: 17px;
        hyphens: auto;
        overflow-wrap: break-word;
      }
      /* Our own words are never cut: a long one takes a second line, which then is always there. */
      .words {
        display: grid;
      }
      .words > * {
        grid-area: 1 / 1;
        white-space: normal;
      }
      .words > [data-text]::after {
        content: attr(data-text);
        visibility: hidden;
      }
      .icons {
        display: flex;
        gap: 8px;
        z-index: 1;
        pointer-events: none;
      }
      .icons.own {
        flex-wrap: wrap;
      }
      .device {
        pointer-events: auto;
        /* Holding it opens the popup, so the browser must not select or offer anything. */
        user-select: none;
        -webkit-user-select: none;
        -webkit-touch-callout: none;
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
      /* Own buttons have further rows to go to; only a very small phone may shrink them, too. */
      @media (min-width: 360px) {
        .own .device {
          min-width: 36px;
        }
      }
      .device:active {
        scale: 0.92;
      }
      .device.missing {
        opacity: 0.5;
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

  static getStubConfig(hass: HomeAssistant): object {
    const [room] = shownRooms(hass);
    return room ? { room: room.id } : {};
  }

  static getConfigElement(): Promise<HTMLElement> {
    return configElement("room");
  }

  override setConfig(config: RoomCardConfig): void {
    checkOptions(config, {
      room: "text",
      wide: "flag",
      name: "text",
      icon: "text",
      color: "color",
      subtitle: "text",
      subtitle_entity: "entity",
      subtitle_attribute: "text",
      hide_subtitle: "flag",
      value_entity: "entity",
      value_attribute: "text",
      hide_value: "flag",
      buttons: "buttons",
      hide_buttons: "flag",
      tap_action: "action",
    });
    super.setConfig(config);
  }

  override getGridOptions(): Record<string, unknown> {
    return { columns: this.config?.wide ? 12 : 6, rows: "auto", min_columns: 3 };
  }

  private readonly longPress = new LongPress(this);
  private lastRoom: Room | undefined;

  /**
   * The room as it was found, with the sensors that this tile showed before they lost their state.
   * The home no longer knows those, nor a room of nothing else, but "empty" would be a guess while
   * they still belong to it.
   */
  private roomWithGone(hass: HomeAssistant): Room | undefined {
    const id = this.config?.room;
    const found = this.home(hass).rooms.find((room) => room.id === id);
    const last = this.lastRoom?.id === id ? this.lastRoom : undefined;
    const gone = (last?.presence ?? []).filter((sensor) => {
      const entry = hass.entities[sensor];
      if (!entry || entry.hidden || hass.states[sensor]) return false;
      return areaIdOf(hass, sensor, this.home(hass).assumedAreas) === id;
    });
    const room = found ?? (gone.length > 0 ? last : undefined);
    this.lastRoom = room && { ...room, presence: [...(found?.presence ?? []), ...gone] };
    return this.lastRoom;
  }

  /** The room with what the card names itself; its colour then counts for the whole tile. */
  private room(hass: HomeAssistant): Room | undefined {
    const room = this.roomWithGone(hass);
    if (!room) return undefined;
    const { name, icon, color } = this.config!;
    return {
      ...room,
      name: name || room.name,
      icon: icon || room.icon,
      color: colorText(color) || room.color,
    };
  }

  protected override watched(hass: HomeAssistant): string[] {
    const room = this.room(hass);
    if (!room) return [];
    const { value_entity, subtitle_entity, buttons } = this.config!;
    const chosen = [value_entity, subtitle_entity, ...(buttons ?? []).map(entityIdOf)];
    const air = [room.temperature, room.humidity];
    const discovery = this.discovery(hass);
    const machines = machinesIn(room, discovery).map(({ program }) => program?.state);
    const devices = [...runningDevices(room, discovery), ...machines];
    return [
      ...kindsOf(room).flat(),
      ...presenceSensors(room).flat(),
      ...devices,
      ...air,
      ...chosen,
    ].filter((id) => id !== undefined);
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass, config } = this;
    if (!hass || !config) return nothing;
    const room = this.room(hass);
    if (!room) return this.missingRoom(hass, config.room);
    // Asked now, so that a tap already knows whether the room has a page.
    if (!config.tap_action) void this.answer;
    const isLit = room.lights.some((id) => isActive(shownState(hass, room, id)));
    const presence = presenceOf(hass, presenceSensors(room));
    const isOccupied = !isLit && presence === "present";
    const [style, mode] = [styleOf(this.dashboard), modeOf(hass)];
    const lamps = room.lights.map((id) => lampOf(shownState(hass, room, id), mode));
    const look = roomStyle({
      color: room.color,
      style,
      mode,
      isLit,
      isOccupied,
      lamps,
      themeColor: this.dashboard.theme_color ? themeColor() : undefined,
      backgrounds: this.dashboard.backgrounds,
    });
    const highlight = isOccupied ? "occupied" : "";
    return html`<div
      class="surface ${isLit ? "on" : highlight}"
      style=${look}
      lang=${languageOf(hass)}
    >
      ${
        style === "rooms"
          ? html`<ha-icon class="mark" aria-hidden="true" .icon=${room.icon}></ha-icon>`
          : nothing
      }
      <div class="top">
        ${this.roomIcon(hass, room, presence, isOccupied)}
        <span class="temperature">${this.value(hass, room)}</span>
      </div>
      <button class="open cover" @click=${(event: Event) => this.tap(event, hass, room)}>
        <span class="name">${room.name}</span>
        ${config.hide_subtitle ? nothing : this.subtitle(hass, room)}
      </button>
      ${config.hide_buttons ? nothing : this.icons(hass, room, isLit)}
    </div>`;
  }

  private missingRoom(hass: HomeAssistant, roomId: string | undefined): TemplateResult {
    let key: LocaleKey = "room_missing";
    if (roomId) key = hass.areas[roomId] ? "room_empty" : "room_unknown";
    return notice(hass, key);
  }

  private value(hass: HomeAssistant, room: Room): string | undefined {
    const { hide_value, value_entity, value_attribute } = this.config!;
    if (hide_value) return undefined;
    if (value_entity) return valueText(hass, this.home(hass), value_entity, value_attribute);
    const temperature = temperatureOf(hass, room.temperature);
    return temperature === undefined ? undefined : formatDegrees(hass, temperature);
  }

  private subtitle(hass: HomeAssistant, room: Room): TemplateResult {
    const { subtitle, subtitle_entity, subtitle_attribute } = this.config!;
    if (subtitle || subtitle_entity) {
      const text =
        subtitle || valueText(hass, this.home(hass), subtitle_entity!, subtitle_attribute);
      return html`<span class="label">${text}</span>`;
    }
    const discovery = this.discovery(hass);
    // As high as the longest one, so that switching a light never moves what is below.
    return html`<span class="words">
      <span class="label">${roomText(hass, room, discovery)}</span>
      ${roomTexts(hass, room, discovery).map(
        (text) => html`<span class="label" aria-hidden="true" data-text=${text}></span>`,
      )}
    </span>`;
  }

  private tap(event: Event, hass: HomeAssistant, room: Room): void {
    runTap(event.currentTarget as HTMLElement, {
      action: this.config!.tap_action,
      automatic: () => this.openRoom(hass, room),
      openPopup: (entityId) => (entityId ? this.popup({ entityId }) : this.listDevices(hass, room)),
    });
  }

  /** The page of the room; where there is none, its devices in the popup. */
  private openRoom(hass: HomeAssistant, room: Room): void {
    const { answer } = this;
    // Without an answer, a generated tile can rely on the pages made with it.
    const hasPage =
      typeof answer === "object" ? answer.hasRoomPage(room.id) : this.ownDashboard !== undefined;
    if (hasPage) navigate(this, roomPath(room.id));
    else this.listDevices(hass, room);
  }

  private listDevices(hass: HomeAssistant, room: Room): void {
    const groups = roomGroups(room).map(({ title, entities }) => ({
      title: t(hass, title),
      entities,
    }));
    // Their number stands in the header, where a group of lights counts as one device.
    const inGroups = new Set(Object.values(room.lightMembers).flat());
    const entities = groups.flatMap((group) => group.entities).filter((id) => !inGroups.has(id));
    this.popup({ title: room.name, icon: room.icon, entities, groups });
  }

  /** On a lit tile, what is filled lies on white, also in the dark. */
  private iconMode(hass: HomeAssistant, isLit: boolean): ReturnType<typeof modeOf> {
    return isLit && styleOf(this.dashboard) !== "sky" ? "light" : modeOf(hass);
  }

  /** The entities of the user's own whose state the tile says: in its value, second line and buttons. */
  private writtenEntities(): string[] {
    const { value_entity, value_attribute, hide_value, buttons, hide_buttons } = this.config!;
    const { subtitle, subtitle_entity, subtitle_attribute, hide_subtitle } = this.config!;
    return [
      hide_value || value_attribute ? undefined : value_entity,
      hide_subtitle || subtitle || subtitle_attribute ? undefined : subtitle_entity,
      ...(hide_buttons ? [] : (buttons ?? []).map(entityIdOf)),
    ].filter((id) => id !== undefined);
  }

  /**
   * The icon of the room, filled while somebody is there. Only told, never a button. Who chooses the
   * buttons also chooses whether to show the presence here; what a highlighted tile tells by its
   * colour is then still said in words, unless another part of the tile says it.
   */
  private roomIcon(
    hass: HomeAssistant,
    room: Room,
    presence: Presence | undefined,
    isOccupied: boolean,
  ): TemplateResult {
    const { buttons, hide_buttons } = this.config!;
    const icon = html`<ha-icon .icon=${room.icon}></ha-icon>`;
    const isPlain = hide_buttons || Boolean(buttons?.length);
    const isSaidElsewhere = (): boolean => {
      const sensors = new Set(presenceSensors(room).flat());
      return this.writtenEntities().some((id) => sensors.has(id) && isActive(hass.states[id]));
    };
    if (!presence || (isPlain && (!isOccupied || isSaidElsewhere())))
      return html`<span class="icon">${icon}</span>`;
    return html`<span
      class=${isPlain ? "icon" : `icon presence ${presence}`}
      role="img"
      aria-label="${t(hass, "chip_presence")}: ${t(hass, PRESENCE_TEXT[presence])}"
      >${icon}</span
    >`;
  }

  private icons(hass: HomeAssistant, room: Room, isLit: boolean): TemplateResult | typeof nothing {
    const { buttons, wide } = this.config!;
    const own = withoutDoubles(this.home(hass), buttons ?? []).map((button) =>
      typeof button === "string" ? { entity: button } : button,
    );
    const isOwn = own.length > 0;
    const shown = isOwn ? own : automaticButtons(hass, room, wide === true);
    if (shown.length === 0) return nothing;
    const mode = this.iconMode(hass, isLit);
    return html`<div class="icons ${isOwn ? "own" : ""}">
      ${repeat(
        shown,
        ({ entity }, index) => (isOwn ? index : entity),
        (button) => this.icon(hass, button, room, mode, isLit ? "on" : "rest"),
      )}
    </div>`;
  }

  private icon(
    hass: HomeAssistant,
    { entity: id, icon, tap_action }: TileButton,
    room: Room,
    mode: ReturnType<typeof modeOf>,
    ground: Ground,
  ): TemplateResult {
    const state = this.shownStateOf(hass, id);
    const toggle = pairToggle(hass, state);
    const style = styleOf(this.dashboard);
    const openPopup = (): void => this.popup({ entityId: id });
    return html`<button
      class="device ${hasOnOff(id) && isActive(state) ? "active" : ""} ${state ? "" : "missing"}"
      style=${accentStyle(deviceColor(state, style, mode, room), style, mode, {
        ground,
        isLight: isLight(state),
        backgrounds: this.dashboard.backgrounds,
      })}
      aria-label="${friendlyName(state, id)}: ${stateText(hass, state)}"
      @click=${(event: Event) => {
        if (!state) return;
        runTap(event.currentTarget as HTMLElement, {
          entityId: state.entity_id,
          action: tap_action,
          automatic: toggle?.run ?? (() => automaticTap(hass, id, openPopup)),
          toggle,
          openPopup: (entityId = id) => this.popup({ entityId }),
        });
      }}
      @pointerdown=${(event: PointerEvent) => {
        if (state) this.longPress.start(event, openPopup);
      }}
      @contextmenu=${(event: Event) => {
        if (state) this.longPress.onContextMenu(event, openPopup);
        else event.preventDefault();
      }}
    >
      <ha-icon .icon=${state ? icon || lookOf(state).icon : "mdi:alert-circle-outline"}></ha-icon>
    </button>`;
  }
}
