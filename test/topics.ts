import type { TopicsConfig } from "../src/core/config";
import { understand } from "../src/core/discovery/abilities";
import { takeInventory } from "../src/core/discovery/inventory";
import { rate, type Rated } from "../src/core/discovery/rating";
import type { HassEntityState, HomeAssistant } from "../src/core/types";
import { fixtureHass, type FixtureEntity } from "./fixture";

/** Some of the words that Home Assistant has for states. */
const WORDS: Record<string, string> = {
  on: "Open",
  off: "Closed",
  armed_away: "Armed away",
  not_home: "Away",
  rinse: "Rinsing",
  easy_care: "Easy care",
};

const wordOf = ({ state, attributes }: HassEntityState): string => {
  const word = WORDS[state] ?? state.charAt(0).toUpperCase() + state.slice(1);
  const unit = attributes.unit_of_measurement;
  // As in Home Assistant, what is unknown has no unit.
  const isKnown = !["unknown", "unavailable"].includes(state);
  return isKnown && typeof unit === "string" ? `${word} ${unit}` : word;
};

/** A home in Zurich whose Home Assistant speaks for itself, and shows times such as 20:02. */
export const topicHass = (
  entities: FixtureEntity[],
  areas: Record<string, string> = {},
  language = "en",
): HomeAssistant => ({
  ...fixtureHass(areas, entities, language),
  locale: { language, time_format: "24" },
  config: { time_zone: "Europe/Zurich" },
  formatEntityState: wordOf,
});

/** Everything that was found and rated, as a topic gets it. */
export function itemsOf(hass: HomeAssistant, topics?: TopicsConfig): Rated[] {
  const inventory = takeInventory(hass);
  return rate(understand(inventory, topics).found, inventory, topics);
}
