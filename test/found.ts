import type { FullHouseConfig, TopicsConfig } from "../src/core/config";
import { discoveryOf, type Discovery } from "../src/core/discovery/discovery";
import { choicesOf, stateOf } from "../src/core/found/choices";
import { foundIn, type FoundLine } from "../src/core/found/lines";
import { buildHome } from "../src/core/home-model";
import type { TopicCards } from "../src/core/shown-dashboard";
import type { SourceChecks } from "../src/core/topics/presence";
import type { HomeAssistant } from "../src/core/types";
import { fixtureHass, type FixtureEntity } from "./fixture";
import { contact, level, vacuum } from "./homes/parts";
import { checksWith } from "./presence";

export const AREAS = { hall: "Hall", kitchen: "Kitchen" };
export const configOf = (topics?: TopicsConfig): FullHouseConfig => ({
  type: "custom:full-house",
  ...(topics && { topics }),
});

export interface Page {
  hass: HomeAssistant;
  config: FullHouseConfig;
  discovery: Discovery;
  lines: FoundLine[];
}
export function pageOf(
  hass: HomeAssistant,
  config = configOf(),
  checks: SourceChecks = checksWith(),
): Page {
  const discovery = discoveryOf(hass, config, buildHome(hass, config));
  return { hass, config, discovery, lines: foundIn(hass, config, discovery, checks) };
}
export const adminOf = (hass: HomeAssistant): HomeAssistant => ({
  ...hass,
  user: { is_admin: true },
});
export const page = (entities: FixtureEntity[], topics?: TopicsConfig): Page =>
  pageOf(fixtureHass(AREAS, entities), configOf(topics));

export const buttons = ({ hass, config, discovery }: Page, line: FoundLine): string[] =>
  line.subject
    ? choicesOf(line.subject, stateOf(hass, config, discovery, line.subject)).map(
        ({ label, text = label, isPressed, isDisabled }) =>
          `${text}${isPressed ? "*" : ""}${isDisabled ? "-" : ""}`,
      )
    : [];
/** One text per line: its group, name, text and buttons; a star marks what is chosen. */
export const written = (at: Page): string[] =>
  at.lines.map(
    (line) => `${line.group}: ${line.name} | ${line.text} [${buttons(at, line).join(", ")}]`,
  );
export const linesOf = (entities: FixtureEntity[], topics?: TopicsConfig): string[] =>
  written(page(entities, topics));

export const named = (entity: FixtureEntity, name: string): FixtureEntity => ({
  ...entity,
  attributes: { ...entity.attributes, friendly_name: name },
});
export const deviceNamed = (name: string, entities: FixtureEntity[]): FixtureEntity[] =>
  entities.map((entity) => ({ ...entity, deviceName: name }));
export const ROBOT = deviceNamed(
  "Robot",
  vacuum("robot", "hall").map((part) => ({ ...part, name: part.key?.replaceAll("_", " ") })),
);
export const FILTER = named(level("filter", "hood", "kitchen"), "Hood filter");
export const DOORS = ["front", "back"].flatMap((name) => contact(name, "hall"));

/** What pressing a button makes of the page. */
export function press(at: Page, name: string, label: string): Page {
  const { subject } = at.lines.find((line) => line.name === name)!;
  const state = stateOf(at.hass, at.config, at.discovery, subject!);
  // Also what a button asks for.
  const choice = choicesOf(subject!, state)
    .flatMap((item) => [item, ...(item.asks ?? [])])
    .find((item) => (item.text ?? item.label) === label)!;
  return pageOf(at.hass, choice.change(at.config));
}

/** A dashboard edited by hand without any card of a topic. */
export const NO_CARDS: TopicCards = {
  topicTiles: new Set(),
  topicPages: new Set(),
  fieldTopics: new Set(),
  hasRobots: false,
  hasMachines: false,
  machines: new Set(),
  hasHintsCard: false,
  hasHints: false,
  hasToday: false,
  hasMomentCard: false,
  headerTopics: new Set(),
};
