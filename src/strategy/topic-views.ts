import { homeOf } from "../cards/base-card";
import { UNASSIGNED_ICON } from "../cards/unassigned-card";
import { TODAY_ICON } from "../core/bar";
import type { FullHouseConfig } from "../core/config";
import type { Discovery } from "../core/discovery/discovery";
import type { FieldTopic } from "../core/discovery/field-topics";
import type { Tile } from "../core/discovery/layout";
import { looseKinds } from "../core/home-model";
import { t } from "../core/i18n";
import { TOPIC_PATHS } from "../core/navigate";
import { ACTIVITY_ICON } from "../core/topics/activity";
import { FIELD_TOPIC_ICONS, nameOfFieldTopic, nameOfPageField } from "../core/topics/field-pages";
import { TOPIC_LOOKS } from "../core/topics/summary";
import type { HomeAssistant, LovelaceCardConfig } from "../core/types";
import {
  heading,
  kindSections,
  subview,
  titleOnly,
  type GeneratedSection,
  type GeneratedView,
} from "./view";

/** The cards of the topics on the home view, each list with its heading. */
export interface TopicSections {
  /** Whether there are events or tasks, which the header has beside its date. */
  hasToday: boolean;
  /** Devices that no room shows, after the rooms. */
  unassigned: LovelaceCardConfig[];
  /** After those. */
  topics: LovelaceCardConfig[];
  /** At the very end. Always there, because it hides itself while nothing is open. */
  suggestions: LovelaceCardConfig[];
}

export function topicSections(
  hass: HomeAssistant,
  config: FullHouseConfig,
  { layout: { today, tiles, fieldTiles, hasActivity, unassigned } }: Discovery,
): TopicSections {
  const cards = [
    ...tiles.map(({ topic }) => ({ type: "custom:fh-topic-card", dashboard: config, topic })),
    // Also for somebody who may not see them: the tiles hide themselves, now or later.
    ...fieldTiles.map(({ topic }) => ({ type: "custom:fh-field-card", dashboard: config, topic })),
    ...(hasActivity ? [{ type: "custom:fh-activity-card", dashboard: config }] : []),
  ];
  const title = {
    ...heading(config, t(hass, "topics")),
    ...(tiles.length === 0 && fieldTiles.length > 0 && { for_field_topics: true }),
    ...(tiles.length === 0 && hasActivity && { for_activity: true }),
  };
  return {
    hasToday: today !== undefined,
    unassigned:
      unassigned.entities.length > 0
        ? [
            {
              type: "custom:fh-unassigned-card",
              dashboard: config,
              entities: unassigned.entities,
              is_most: unassigned.isMost,
            },
          ]
        : [],
    topics: cards.length > 0 ? [title, ...cards] : [],
    suggestions: [{ type: "custom:fh-suggestions-card", dashboard: config }],
  };
}

export const topicViews = (
  hass: HomeAssistant,
  config: FullHouseConfig,
  { layout: { today, tiles, fieldTiles, hasActivity, unassigned } }: Discovery,
): GeneratedView[] => [
  ...(today ? [todayView(hass, config)] : []),
  ...tiles.map((tile) => topicView(hass, config, tile)),
  ...fieldTiles.map(({ topic }) => fieldView(hass, config, topic)),
  // Where most have no area, the home view itself shows them.
  ...(unassigned.entities.length > 0 && !unassigned.isMost
    ? [unassignedView(hass, config, unassigned.entities)]
    : []),
  foundView(hass, config),
  // Last, because "What was found" can add it, and Home Assistant stays at the same place of the list.
  ...(hasActivity ? [activityView(hass, config)] : []),
];

/** Says why something is shown or not. It is there in every home, for nothing found needs a word too. */
function foundView(hass: HomeAssistant, config: FullHouseConfig): GeneratedView {
  const title = t(hass, "found");
  return subview({
    config,
    title,
    path: TOPIC_PATHS.found,
    icon: "mdi:text-search",
    header: titleOnly(title),
    sections: [wide({ type: "custom:fh-found-card", dashboard: config })],
  });
}

const wide = (card: LovelaceCardConfig): GeneratedSection => ({
  type: "grid",
  column_span: 3,
  cards: [card],
});

/** The end of the page of every topic. */
const foundLink = (config: FullHouseConfig): GeneratedSection =>
  wide({ type: "custom:fh-found-link-card", dashboard: config });

/** What to do with them, then the devices grouped by kind, like the page of a room. */
function unassignedView(
  hass: HomeAssistant,
  config: FullHouseConfig,
  entities: string[],
): GeneratedView {
  const title = t(hass, "not_assigned");
  return subview({
    config,
    title,
    path: TOPIC_PATHS.unassigned,
    icon: UNASSIGNED_ICON,
    header: titleOnly(title),
    note: { type: "custom:fh-unassigned-note-card", dashboard: config },
    sections: kindSections(hass, config, looseKinds(hass, homeOf(hass, config), entities)),
  });
}

function todayView(hass: HomeAssistant, config: FullHouseConfig): GeneratedView {
  const title = t(hass, "today");
  return subview({
    config,
    title,
    path: TOPIC_PATHS.today,
    icon: TODAY_ICON,
    header: titleOnly(title),
    sections: [wide({ type: "custom:fh-today-page-card", dashboard: config }), foundLink(config)],
  });
}

function topicView(hass: HomeAssistant, config: FullHouseConfig, tile: Tile): GeneratedView {
  const { name, icon } = TOPIC_LOOKS[tile.topic];
  const title = t(hass, name);
  const household = householdSections(hass, config, tile);
  const security = securitySections(hass, config, tile);
  return subview({
    config,
    title,
    path: TOPIC_PATHS[tile.topic],
    icon,
    header: titleOnly(title),
    // On a shared page, what can be dangerous comes first.
    sections: [
      ...(tile.topic === "household" ? [...household, ...security] : [...security, ...household]),
      foundLink(config),
    ],
  });
}

/** The card itself says to others that the page is for administrators. */
function fieldView(hass: HomeAssistant, config: FullHouseConfig, topic: FieldTopic): GeneratedView {
  const title = nameOfFieldTopic(hass, config, topic);
  return subview({
    config,
    title,
    path: TOPIC_PATHS[topic],
    icon: FIELD_TOPIC_ICONS[topic],
    header: titleOnly(title),
    sections: [
      wide({ type: "custom:fh-field-page-card", dashboard: config, topic }),
      foundLink(config),
    ],
  });
}

/** The card itself says to everybody else that the page is not about them. */
function activityView(hass: HomeAssistant, config: FullHouseConfig): GeneratedView {
  const title = nameOfPageField(hass, config, "activity");
  return subview({
    config,
    title,
    path: TOPIC_PATHS.activity,
    icon: ACTIVITY_ICON,
    header: titleOnly(title),
    sections: [
      wide({ type: "custom:fh-activity-page-card", dashboard: config }),
      foundLink(config),
    ],
  });
}

/** The machines and robots, and beside them what is to be done. */
function householdSections(
  hass: HomeAssistant,
  config: FullHouseConfig,
  { household, security }: Tile,
): GeneratedSection[] {
  if (household.length === 0) return [];
  const machines = household.flatMap(({ program }) => (program ? [program.state] : []));
  const hasDevices = machines.length > 0 || household.some(({ ability }) => ability === "cleans");
  const isShared = security.length > 0;
  const lines = {
    type: "custom:fh-household-card",
    dashboard: config,
    below_heading: isShared,
  };
  const devices = [
    ...machines.map((entity) => ({
      type: "custom:fh-appliance-card",
      dashboard: config,
      entity,
    })),
    // Not their ids: after "Take control" the list still follows the choices of the user. Also
    // without a robot, because it says when the last device is gone.
    ...(hasDevices ? [{ type: "custom:fh-devices-card", dashboard: config, robots: true }] : []),
  ];
  const title = heading(config, t(hass, isShared ? "topic_household" : "devices"));
  if (devices.length === 0) return [{ type: "grid", cards: [...(isShared ? [title] : []), lines] }];
  return [
    { type: "grid", cards: [title, ...devices] },
    { type: "grid", cards: [lines] },
  ];
}

function securitySections(
  hass: HomeAssistant,
  config: FullHouseConfig,
  { household, security }: Tile,
): GeneratedSection[] {
  if (security.length === 0) return [];
  const isShared = household.length > 0;
  const card = { type: "custom:fh-security-card", dashboard: config, below_heading: isShared };
  return isShared
    ? [{ type: "grid", cards: [heading(config, t(hass, "topic_security")), card] }]
    : [{ type: "grid", column_span: 3, cards: [card] }];
}
