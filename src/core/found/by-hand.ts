import type { Discovery } from "../discovery/discovery";
import { tileFor } from "../discovery/discovery";
import type { TopicCards } from "../shown-dashboard";
import { isTopic } from "../topics/summary";

/**
 * What was found, with the places of a dashboard that is edited by hand. Its tiles and pages stay as
 * they are whatever the selection would decide, so nothing may be said to appear where no card is.
 */
export function placedByHand(
  discovery: Discovery,
  { topicTiles, topicPages, hasToday }: TopicCards,
): Discovery {
  const { layout } = discovery;
  // In the order they have on the dashboard.
  const tiles = [...topicTiles].filter(isTopic).flatMap((topic) => tileFor(discovery, topic) ?? []);
  // The card of a page shows its devices without a tile, too.
  for (const topic of topicPages) {
    if (tiles.some((tile) => tile[topic].length > 0)) continue;
    const { [topic]: items } = discovery.items;
    if (items.length > 0) tiles.push({ topic, household: [], security: [], [topic]: items });
  }
  const hasSecurity = tiles.some(({ security }) => security.length > 0);
  return {
    ...discovery,
    layout: {
      ...layout,
      tiles,
      people: hasSecurity ? layout.people : [],
      today: hasToday ? layout.today : undefined,
      isTodayGone: !hasToday,
    },
  };
}
