/** What the automatic pages are called; every place that shows such a name asks here. */
import type { FullHouseConfig, NamedTopic } from "./config";
import type { FieldTopic } from "./discovery/field-topics";
import type { Tile } from "./discovery/layout";
import { languageOf, t, type LocaleKey } from "./i18n";
import { fieldsOf, isFieldTopic } from "./topics/field-pages";
import type { HomeAssistant } from "./types";

export type PageTopic = "today" | Tile["topic"] | FieldTopic | "activity";

/** What each topic is usually called. */
export const TOPIC_KEYS: Record<NamedTopic, LocaleKey> = {
  today: "today",
  household: "topic_household",
  security: "topic_security",
  development: "field_development",
  technology: "field_technology",
  energy: "field_energy",
  environment: "field_environment",
  media: "field_media",
  activity: "field_activity",
};

/** The two shared pages have a name that is not that of their topics. */
const PAGE_KEYS: Record<PageTopic, LocaleKey> = {
  today: TOPIC_KEYS.today,
  household: TOPIC_KEYS.household,
  security: TOPIC_KEYS.security,
  home: "topic_home",
  energy: TOPIC_KEYS.energy,
  projects: TOPIC_KEYS.development,
  technology: TOPIC_KEYS.technology,
  projects_technology: "topic_projects_technology",
  good_to_know: "topic_good_to_know",
  activity: TOPIC_KEYS.activity,
};

export function topicsOfPage(topic: PageTopic): NamedTopic[] {
  if (isFieldTopic(topic)) return fieldsOf(topic);
  return topic === "home" ? ["household", "security"] : [topic];
}

const givenName = ({ topics }: FullHouseConfig, topic: NamedTopic): string | undefined =>
  topics?.names?.[topic]?.trim() || undefined;

export const nameOfTopic = (
  hass: HomeAssistant,
  config: FullHouseConfig,
  topic: NamedTopic,
): string => givenName(config, topic) ?? t(hass, TOPIC_KEYS[topic]);

/** Only where the user has named one of its topics. */
export function ownNameOfPage(
  hass: HomeAssistant,
  config: FullHouseConfig,
  topic: PageTopic,
): string | undefined {
  // Three names would not fit, and each stands above its own part of the page.
  if (topic === "good_to_know") return undefined;
  const topics = topicsOfPage(topic);
  if (!topics.some((name) => givenName(config, name))) return undefined;
  const names = topics.map((name) => nameOfTopic(hass, config, name));
  return new Intl.ListFormat(languageOf(hass)).format(names);
}

/** What a page is called without a name of the user. */
export const usualNameOfPage = (hass: HomeAssistant, topic: PageTopic): string =>
  t(hass, PAGE_KEYS[topic]);

export const nameOfPage = (
  hass: HomeAssistant,
  config: FullHouseConfig,
  topic: PageTopic,
): string => ownNameOfPage(hass, config, topic) ?? usualNameOfPage(hass, topic);

/** What the user calls Start in the bar. */
export const ownNameOfStart = ({ bar }: FullHouseConfig): string | undefined =>
  bar?.home?.trim() || undefined;
