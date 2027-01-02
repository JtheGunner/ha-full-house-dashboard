import type { Discovery } from "../discovery/discovery";
import { tileFor } from "../discovery/discovery";
import { fieldTileFor, withEnergyListed } from "../discovery/field-topics";
import type { Rated } from "../discovery/rating";
import type { TopicCards } from "../shown-dashboard";
import { isFieldTopic } from "../topics/field-pages";
import { isTopic } from "../topics/summary";

/** What the cards of Household list, apart from its tile. */
function listedInHousehold(
  { items: { household } }: Discovery,
  { topicPages, hasRobots, hasMachines, machines }: TopicCards,
): Rated[] {
  // Its lines have a robot or a machine without parts only while it needs the user.
  const lasting = household.filter(({ ability }) => ability === "wears" || ability === "care");
  const lines = new Set(topicPages.has("household") ? lasting.map(({ thing }) => thing) : []);
  return household.filter(
    ({ ability, program, thing }) =>
      lines.has(thing) ||
      (hasRobots && ability === "cleans") ||
      (program !== undefined && (hasMachines || machines.has(program.state))),
  );
}

/**
 * What was found, with the places of a dashboard that is edited by hand. Its tiles and pages stay as
 * they are whatever the selection would decide, so nothing may be said to appear where no card is.
 */
export function placedByHand(found: Discovery, cards: TopicCards): Discovery {
  const { topicTiles, topicPages, fieldTopics, hasToday } = cards;
  // Without a card of energy, its values are in the list of what is good to know, except sockets.
  const discovery = fieldTopics.has("energy") ? found : withEnergyListed(found);
  const { layout, items } = discovery;
  // In the order they have on the dashboard.
  const tiles = [...topicTiles].filter(isTopic).flatMap((topic) => tileFor(discovery, topic) ?? []);
  // Without a tile, other cards show some of the devices or all of them.
  const listed = {
    security: topicPages.has("security") ? items.security : [],
    household: listedInHousehold(discovery, cards),
  };
  for (const topic of ["security", "household"] as const)
    if (listed[topic].length > 0 && !tiles.some((tile) => tile[topic].length > 0))
      tiles.push({ topic, household: [], security: [], [topic]: listed[topic] });
  return {
    ...discovery,
    layout: {
      ...layout,
      tiles,
      fieldTiles: [...fieldTopics]
        .filter(isFieldTopic)
        .flatMap((topic) => fieldTileFor(discovery, topic) ?? []),
      hasActivity: layout.hasActivity && fieldTopics.has("activity"),
      isByHand: true,
      today: hasToday ? layout.today : undefined,
      isTodayGone: !hasToday,
    },
  };
}
