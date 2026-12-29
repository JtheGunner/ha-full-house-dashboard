import type { FullHouseConfig } from "../core/config";
import type { Discovery } from "../core/discovery/discovery";
import type { Tile } from "../core/discovery/layout";
import { t } from "../core/i18n";
import { TOPIC_PATHS } from "../core/navigate";
import { TOPIC_LOOKS } from "../core/topics/summary";
import type { HomeAssistant, LovelaceCardConfig } from "../core/types";
import { heading, subview, type GeneratedSection, type GeneratedView } from "./view";

/** The cards of the topics on the home view, each list with its heading. */
export interface TopicSections {
  /** Before the rooms. */
  today: LovelaceCardConfig[];
  /** After the rooms. */
  topics: LovelaceCardConfig[];
}

export function topicSections(
  hass: HomeAssistant,
  config: FullHouseConfig,
  { layout: { today, tiles } }: Discovery,
): TopicSections {
  const cards = tiles.map(({ topic }) => ({
    type: "custom:fh-topic-card",
    dashboard: config,
    topic,
  }));
  return {
    today: today ? [{ type: "custom:fh-today-card", dashboard: config }] : [],
    topics: cards.length > 0 ? [heading(config, t(hass, "topics")), ...cards] : [],
  };
}

export const topicViews = (
  hass: HomeAssistant,
  config: FullHouseConfig,
  { layout: { today, tiles } }: Discovery,
): GeneratedView[] => [
  ...(today ? [todayView(hass, config)] : []),
  ...tiles.map((tile) => topicView(hass, config, tile)),
];

function todayView(hass: HomeAssistant, config: FullHouseConfig): GeneratedView {
  const title = t(hass, "today");
  return subview({
    config,
    title,
    path: TOPIC_PATHS.today,
    icon: "mdi:calendar-outline",
    header: { title },
    sections: [
      {
        type: "grid",
        column_span: 3,
        cards: [{ type: "custom:fh-today-page-card", dashboard: config }],
      },
    ],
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
    header: { title },
    // On a shared page, what can be dangerous comes first.
    sections:
      tile.topic === "household" ? [...household, ...security] : [...security, ...household],
  });
}

/** The machines and vacuums, and beside them what is to be done. */
function householdSections(
  hass: HomeAssistant,
  config: FullHouseConfig,
  { household, security }: Tile,
): GeneratedSection[] {
  if (household.length === 0) return [];
  const machines = household.flatMap(({ program }) => (program ? [program.state] : []));
  const vacuums = household.flatMap(({ ability, entities }) =>
    ability === "cleans" ? entities : [],
  );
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
    ...(vacuums.length > 0
      ? [{ type: "custom:fh-devices-card", dashboard: config, entities: vacuums }]
      : []),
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
