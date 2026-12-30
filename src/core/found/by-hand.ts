import type { Discovery } from "../discovery/discovery";
import { tileFor } from "../discovery/discovery";
import type { Tile } from "../discovery/layout";
import type { TopicCards } from "../shown-dashboard";
import { TOPIC_LOOKS } from "../topics/summary";

const isTopic = (topic: unknown): topic is Tile["topic"] =>
  typeof topic === "string" && Object.hasOwn(TOPIC_LOOKS, topic);

/**
 * What was found, with the places of a dashboard that is edited by hand. Its tiles and pages stay as
 * they are whatever the selection would decide, so nothing may be said to appear where no card is.
 */
export function placedByHand(
  discovery: Discovery,
  { topicTiles, hasToday }: TopicCards,
): Discovery {
  const { layout } = discovery;
  // In the order they have on the dashboard.
  const tiles = [...topicTiles].filter(isTopic).flatMap((topic) => tileFor(discovery, topic) ?? []);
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
