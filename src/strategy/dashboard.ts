import { homeOf } from "../cards/base-card";
import type { NavigationCardConfig } from "../cards/navigation-card";
import { pagesOf, type Page } from "../core/bar";
import { validateConfig, viewPath, type FullHouseConfig, type ViewConfig } from "../core/config";
import { discoveryOf } from "../core/discovery/discovery";
import type { Room } from "../core/home-model";
import { t } from "../core/i18n";
import { withMainRoom } from "../core/main-room";
import { HOME_PATH, roomPath } from "../core/navigate";
import { BACKGROUND } from "../core/page";
import { roomGroups } from "../core/room-groups";
import { barTitle, markGenerated, SETTINGS_KEY } from "../core/saved-dashboard";
import type { HomeAssistant, LovelaceCardConfig } from "../core/types";
import { topicSections, foundView, topicViews, type TopicSections } from "./topic-views";
import {
  heading,
  IN_COLUMNS,
  IN_ONE_COLUMN,
  kindSections,
  subview,
  type GeneratedView,
} from "./view";

/** A page of the user keeps whatever Home Assistant allows in a view. */
export type OwnView = ViewConfig & { path: string };

export interface GeneratedDashboard {
  title: string;
  views: (GeneratedView | OwnView)[];
  /** For the time after "Take control", when the strategy is gone. */
  [SETTINGS_KEY]: FullHouseConfig;
}

function homeView(
  hass: HomeAssistant,
  config: FullHouseConfig,
  rooms: Room[],
  { hasToday, unassigned, topics, suggestions }: TopicSections,
): GeneratedView {
  const card = (type: string, extra: object = {}): LovelaceCardConfig => ({
    type: `custom:${type}`,
    dashboard: config,
    ...extra,
  });
  /** Beside the rooms, or above them in one row; Home Assistant takes the other one off the page. */
  const active = (visibility: object[], extra: object = {}): LovelaceCardConfig[] => [
    { ...heading(config, t(hass, "active_now")), visibility },
    card("fh-active-card", { ...extra, visibility }),
  ];
  return {
    title: barTitle(config),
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
          card("fh-header-card", {
            ...(hasToday && { next_event: true }),
            grid_options: { columns: "full" },
          }),
          ...(config.moment?.enabled
            ? [card("fh-moment-card", { grid_options: { columns: "full" } })]
            : []),
          ...active(IN_ONE_COLUMN, { row: true }),
          // Without rooms, such as in a new installation, the heading would stand above nothing.
          ...(rooms.length > 0 ? [heading(config, t(hass, "rooms"))] : []),
          ...withMainRoom(config, rooms).map(({ room, wide }) =>
            card("fh-room-card", { room: room.id, wide }),
          ),
          ...unassigned,
          ...topics,
          ...suggestions,
        ],
      },
    ],
    sidebar: {
      sections: [{ type: "grid", cards: active(IN_COLUMNS) }],
      // Otherwise an empty one leaves a gap at the end of the page.
      visibility: IN_COLUMNS,
    },
  };
}

function roomView(hass: HomeAssistant, config: FullHouseConfig, room: Room): GeneratedView {
  return subview({
    config,
    title: room.name,
    path: roomPath(room.id),
    icon: room.icon,
    header: { room: room.id },
    sections: kindSections(hass, config, roomGroups(room)),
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
  pages: Page[],
): GeneratedDashboard["views"] {
  const bar = (current: string): NavigationCardConfig & LovelaceCardConfig => ({
    type: "custom:fh-navigation-card",
    dashboard: config,
    pages,
    current,
  });
  const isAlone = pages.length < 2;
  const currentAt = (path: string): string =>
    pages.some((page) => page.path === path) ? path : HOME_PATH;
  return [
    ...automatic.map((view) => ({
      ...view,
      sections: view.sections.map((section, index) =>
        // In the last one, because the grid keeps a gap for the card, although it takes no space.
        index === view.sections.length - 1 && !isAlone
          ? { ...section, cards: [...section.cards, bar(currentAt(view.path))] }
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
  markGenerated(config);
  // The same home as the cards have, so that both know the same topics.
  const home = homeOf(hass, config);
  const discovery = discoveryOf(hass, config, home);
  const automatic = [
    homeView(hass, config, home.rooms, topicSections(hass, config, discovery)),
    // Home Assistant finds the open page by its number once the settings have changed, and an answer
    // given on this one can add others.
    foundView(hass, config),
    ...home.rooms.map((room) => roomView(hass, config, room)),
    ...topicViews(hass, config, discovery),
  ];
  return {
    title: barTitle(config),
    views: withNavigation(
      config,
      automatic,
      ownViews(config),
      pagesOf(hass, config, discovery.layout),
    ),
    [SETTINGS_KEY]: config,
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
