import { validateConfig, type FullHouseConfig } from "../core/config";
import { buildHome, type Room } from "../core/home-model";
import { t, type LocaleKey } from "../core/i18n";
import { HOME_PATH, roomPath } from "../core/navigate";
import { styleOf } from "../core/tokens";
import type { HomeAssistant, LovelaceCardConfig } from "../core/types";

interface GeneratedSection {
  type: "grid";
  column_span?: number;
  cards: LovelaceCardConfig[];
}

export interface GeneratedView {
  title: string;
  path: string;
  type: "sections";
  icon?: string;
  subview?: boolean;
  max_columns: number;
  background: string;
  sections: GeneratedSection[];
  /** Beside the sections, or below them where there is only one column. */
  sidebar?: { sections: GeneratedSection[] };
}

export interface GeneratedDashboard {
  title: string;
  views: GeneratedView[];
}

const BACKGROUND = "var(--fh-background)";

const heading = (dashboard: FullHouseConfig, text: string): LovelaceCardConfig => ({
  type: "custom:fh-heading-card",
  dashboard,
  heading: text,
});

const size = (room: Room): number =>
  [room.lights, room.climates, room.covers, room.media, room.devices].flat().length;

/**
 * The style `focus` begins with a wide tile: the first room of `room_order`, else the one with the
 * most devices. It keeps its place, so that nothing jumps when a light is switched.
 */
function withMainRoom(config: FullHouseConfig, rooms: Room[]): { room: Room; wide: boolean }[] {
  if (styleOf(config) !== "focus") return rooms.map((room) => ({ room, wide: false }));
  const main = config.room_order?.length
    ? rooms[0]
    : rooms.reduce((best, room) => (size(room) > size(best) ? room : best), rooms[0]!);
  const others = rooms.filter((room) => room !== main);
  return [main, ...others]
    .filter((room) => room !== undefined)
    .map((room) => ({ room, wide: room === main }));
}

function homeView(hass: HomeAssistant, config: FullHouseConfig, rooms: Room[]): GeneratedView {
  const card = (type: string, extra: object = {}): LovelaceCardConfig => ({
    type: `custom:${type}`,
    dashboard: config,
    ...extra,
  });
  return {
    title: t(hass, "home"),
    path: HOME_PATH,
    icon: "mdi:home",
    type: "sections",
    max_columns: 3,
    background: BACKGROUND,
    sections: [
      {
        type: "grid",
        column_span: 2,
        cards: [
          card("fh-header-card", { grid_options: { columns: "full" } }),
          heading(config, t(hass, "rooms")),
          ...withMainRoom(config, rooms).map(({ room, wide }) =>
            card("fh-room-card", { room: room.id, wide }),
          ),
        ],
      },
    ],
    sidebar: {
      sections: [
        { type: "grid", cards: [heading(config, t(hass, "active_now")), card("fh-active-card")] },
      ],
    },
  };
}

function roomView(hass: HomeAssistant, config: FullHouseConfig, room: Room): GeneratedView {
  const groups: [LocaleKey, string[]][] = [
    ["lights", room.lights],
    ["climate", room.climates],
    ["covers", room.covers],
    ["media", room.media],
    ["devices", room.devices],
    ["sensors", [...room.openings, ...room.presence]],
  ];
  return {
    title: room.name,
    path: roomPath(room.id),
    icon: room.icon,
    subview: true,
    type: "sections",
    max_columns: 3,
    background: BACKGROUND,
    sections: [
      {
        type: "grid",
        column_span: 3,
        cards: [
          {
            type: "custom:fh-header-card",
            dashboard: config,
            room: room.id,
            grid_options: { columns: "full" },
          },
        ],
      },
      ...groups
        .filter(([, entities]) => entities.length > 0)
        .map(([key, entities]) => ({
          type: "grid" as const,
          cards: [
            heading(config, t(hass, key)),
            { type: "custom:fh-devices-card", entities, dashboard: config },
          ],
        })),
    ],
  };
}

export function generateDashboard(
  config: FullHouseConfig,
  hass: HomeAssistant,
): GeneratedDashboard {
  validateConfig(config, hass);
  const { rooms } = buildHome(hass, config);
  return {
    title: config.title ?? t(hass, "home"),
    views: [homeView(hass, config, rooms), ...rooms.map((room) => roomView(hass, config, room))],
  };
}

export class FullHouseStrategy extends HTMLElement {
  static readonly noEditor = true;

  static getCreateSuggestions(hass: HomeAssistant): { title: string; icon: string } {
    return { title: t(hass, "home"), icon: "mdi:home" };
  }

  static async generate(config: FullHouseConfig, hass: HomeAssistant): Promise<GeneratedDashboard> {
    return generateDashboard(config, hass);
  }
}
