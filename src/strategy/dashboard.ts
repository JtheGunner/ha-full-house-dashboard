import { homeOf } from "../cards/base-card";
import type { NavigationCardConfig, Page } from "../cards/navigation-card";
import { validateConfig, viewPath, type FullHouseConfig, type ViewConfig } from "../core/config";
import { discoveryOf } from "../core/discovery/discovery";
import type { Room } from "../core/home-model";
import { t, type LocaleKey } from "../core/i18n";
import { HOME_PATH, roomPath } from "../core/navigate";
import type { HomeAssistant, LovelaceCardConfig } from "../core/types";
import { topicSections, topicViews, type TopicSections } from "./topic-views";
import { BACKGROUND, heading, subview, type GeneratedView } from "./view";

/** A page of the user keeps whatever Home Assistant allows in a view. */
export type OwnView = ViewConfig & { path: string };

export interface GeneratedDashboard {
  title: string;
  views: (GeneratedView | OwnView)[];
}

const size = (room: Room): number =>
  [room.lights, room.climates, room.covers, room.media, room.devices].flat().length;

/**
 * The rooms begin with a wide tile: the first room of `room_order`, else the one with the
 * most devices. It keeps its place, so that nothing jumps when a light is switched.
 */
function withMainRoom(config: FullHouseConfig, rooms: Room[]): { room: Room; wide: boolean }[] {
  const main = config.room_order?.length
    ? rooms[0]
    : rooms.reduce((best, room) => (size(room) > size(best) ? room : best), rooms[0]!);
  const others = rooms.filter((room) => room !== main);
  return [main, ...others]
    .filter((room) => room !== undefined)
    .map((room) => ({ room, wide: room === main }));
}

function homeView(
  hass: HomeAssistant,
  config: FullHouseConfig,
  rooms: Room[],
  { today, topics }: TopicSections,
): GeneratedView {
  const card = (type: string, extra: object = {}): LovelaceCardConfig => ({
    type: `custom:${type}`,
    dashboard: config,
    ...extra,
  });
  return {
    title: config.title ?? t(hass, "home"),
    path: HOME_PATH,
    icon: "mdi:home-outline",
    type: "sections",
    max_columns: 3,
    background: BACKGROUND,
    sections: [
      {
        type: "grid",
        column_span: 2,
        cards: [
          card("fh-header-card", { grid_options: { columns: "full" } }),
          ...today,
          heading(config, t(hass, "rooms")),
          ...withMainRoom(config, rooms).map(({ room, wide }) =>
            card("fh-room-card", { room: room.id, wide }),
          ),
          ...topics,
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
  return subview({
    config,
    title: room.name,
    path: roomPath(room.id),
    icon: room.icon,
    header: { room: room.id },
    sections: groups
      .filter(([, entities]) => entities.length > 0)
      .map(([key, entities]) => ({
        type: "grid" as const,
        cards: [
          heading(config, t(hass, key)),
          { type: "custom:fh-devices-card", entities, dashboard: config },
        ],
      })),
  });
}

/** The pages of the user, with the background of the dashboard unless they bring their own. */
const ownViews = (config: FullHouseConfig): OwnView[] =>
  (config.views ?? []).map((view, index) => ({
    background: BACKGROUND,
    ...(view.sections && { type: "sections" }),
    ...view,
    path: viewPath(view, index),
  }));

type Item = Record<string, unknown>;

/** Whether an item is shown whatever the states are; the bar must not go with one that hides. */
const isSteady = (item: unknown): item is Item =>
  typeof item === "object" &&
  item !== null &&
  !("visibility" in item) &&
  !("strategy" in item) &&
  !("disabled" in item) &&
  (item as Item).type !== "conditional";

/** Replaces the last item that fits, or appends one when none does. */
function changeLast<T>(
  items: T[],
  fits: (item: T) => boolean,
  change: (item: T) => T,
  extra: T,
): T[] {
  const last = items.map(fits).lastIndexOf(true);
  return last < 0
    ? [...items, extra]
    : items.map((item, index) => (index === last ? change(item) : item));
}

/**
 * Puts the bar on a page of the user without a place of its own: a section or card more would add a
 * column on a wide screen and move the content of the page.
 */
function withBar(view: OwnView, bar: LovelaceCardConfig, isAlone: boolean): OwnView {
  if (!view.sections)
    return {
      ...view,
      cards: changeLast(
        view.cards ?? [],
        isSteady,
        (card) => ({
          type: "vertical-stack",
          ...(card.view_layout !== undefined && { view_layout: card.view_layout }),
          cards: [card, bar],
        }),
        bar,
      ),
    };
  const cardsOf = (section: object): unknown[] => {
    const { cards } = section as Item;
    return Array.isArray(cards) ? cards : [];
  };
  return {
    ...view,
    sections: changeLast(
      view.sections,
      (section) => isSteady(section) && cardsOf(section).some(isSteady),
      (section) => ({ ...section, cards: [...cardsOf(section), bar] }),
      { type: "grid", cards: [bar] },
    ),
    ...(!isAlone &&
      typeof view.sidebar === "object" &&
      view.sidebar !== null && {
        // With these, Home Assistant puts a switch of its own where the bar is on a phone.
        sidebar: { ...view.sidebar, content_label: undefined, sidebar_label: undefined },
      }),
  };
}

/**
 * Adds the bar to every page. To Home Assistant the pages of the user are subviews, so that it shows
 * a title at the top instead of the same tabs again.
 */
function withNavigation(
  config: FullHouseConfig,
  automatic: GeneratedView[],
  own: OwnView[],
  homeLabel: string,
): GeneratedDashboard["views"] {
  const pages: Page[] = [...automatic, ...own]
    .filter((view) => !view.subview)
    .map(({ title, path, icon, visible }: Page) => ({
      // The bar has space for one word; the title of the dashboard may be longer.
      title: path === HOME_PATH ? homeLabel : title,
      path,
      icon,
      visible,
    }));
  const bar = (current: string): NavigationCardConfig & LovelaceCardConfig => ({
    type: "custom:fh-navigation-card",
    dashboard: config,
    pages,
    current,
  });
  const isAlone = pages.length < 2;
  return [
    ...automatic.map((view) => ({
      ...view,
      sections: view.sections.map((section, index) =>
        index === 0 && !isAlone
          ? { ...section, cards: [...section.cards, bar(HOME_PATH)] }
          : section,
      ),
    })),
    ...own.map((view) => ({
      ...withBar(view, bar(view.path), isAlone),
      subview: true,
    })),
  ];
}

export function generateDashboard(
  config: FullHouseConfig,
  hass: HomeAssistant,
): GeneratedDashboard {
  validateConfig(config, hass);
  // The same home as the cards have, so that both know the same topics.
  const home = homeOf(hass, config);
  const discovery = discoveryOf(hass, config, home);
  const automatic = [
    homeView(hass, config, home.rooms, topicSections(hass, config, discovery)),
    ...home.rooms.map((room) => roomView(hass, config, room)),
    ...topicViews(hass, config, discovery),
  ];
  return {
    title: config.title ?? t(hass, "home"),
    views: withNavigation(config, automatic, ownViews(config), t(hass, "home")),
  };
}

export class FullHouseStrategy extends HTMLElement {
  /** Home Assistant generates the dashboard again when one of these changes. */
  static registryDependencies = ["entities", "devices", "areas"];

  /** Home Assistant shows it for the pencil of the dashboard, in a dialog that also saves. */
  static getConfigElement(): HTMLElement {
    return document.createElement("fh-settings-editor");
  }

  static getCreateSuggestions(hass: HomeAssistant): { title: string; icon: string } {
    return { title: t(hass, "home"), icon: "mdi:home-outline" };
  }

  static async generate(config: FullHouseConfig, hass: HomeAssistant): Promise<GeneratedDashboard> {
    return generateDashboard(config, hass);
  }
}
