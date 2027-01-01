/** What the automatic pages are called; every place that shows such a name asks here. */
import type { FullHouseConfig, NamedTopic } from "./config";
import type { FieldTopic } from "./discovery/field-topics";
import type { Tile } from "./discovery/layout";
import { languageOf, t, type LocaleKey } from "./i18n";
import { fieldsOf, isFieldTopic } from "./topics/field-pages";
import type { HomeAssistant } from "./types";

export type PageTopic = "today" | Tile["topic"] | FieldTopic;

/** What each topic is usually called. */
export const TOPIC_KEYS: Record<NamedTopic, LocaleKey> = {
  today: "today",
  household: "topic_household",
  security: "topic_security",
  development: "field_development",
  technology: "field_technology",
};

/** The two shared pages have a name that is not that of their topics. */
const PAGE_KEYS: Record<PageTopic, LocaleKey> = {
  today: TOPIC_KEYS.today,
  household: TOPIC_KEYS.household,
  security: TOPIC_KEYS.security,
  home: "topic_home",
  projects: TOPIC_KEYS.development,
  technology: TOPIC_KEYS.technology,
  projects_technology: "topic_projects_technology",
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
  const topics = topicsOfPage(topic);
  if (!topics.some((name) => givenName(config, name))) return undefined;
  const names = topics.map((name) => nameOfTopic(hass, config, name));
  return new Intl.ListFormat(languageOf(hass)).format(names);
}

export const nameOfPage = (
  hass: HomeAssistant,
  config: FullHouseConfig,
  topic: PageTopic,
): string => ownNameOfPage(hass, config, topic) ?? t(hass, PAGE_KEYS[topic]);

/** What Start is called in the bar, which has space for one word. */
export const nameOfStart = (hass: HomeAssistant, { bar }: FullHouseConfig): string =>
  bar?.home?.trim() || t(hass, "bar_home");
