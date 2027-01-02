import { viewPath, type FullHouseConfig, type NamedTopic, type TopicName } from "./config";
import type { Discovery } from "./discovery/discovery";
import { hasPage, type FieldTopic } from "./discovery/field-topics";
import type { Layout, Tile } from "./discovery/layout";
import { t } from "./i18n";
import { HOME_PATH, TOPIC_PATHS } from "./navigate";
import { ACTIVITY_ICON, hasOwnActivity } from "./topics/activity";
import {
  FIELD_TOPIC_ICONS,
  FIELD_TOPICS,
  fieldsOf,
  maySeeFieldTopic,
  nameOfFieldTopic,
  nameOfPageField,
} from "./topics/field-pages";
import { TOPIC_LOOKS } from "./topics/summary";
import type { HomeAssistant } from "./types";

/** A page of the dashboard as the bar shows it. */
export interface Page {
  title: string;
  path: string;
  icon?: string;
  /** As in Home Assistant: for nobody, or only for some users. */
  visible?: boolean | { user: string }[];
}

/** For a page without an icon of its own. */
export const PAGE_ICON = "mdi:view-dashboard-outline";
export const TODAY_ICON = "mdi:calendar-outline";

const TOPICS = ["household", "security", "home"] as const;

/** The topic whose devices a page shows. */
export const topicAt = (path: string): Tile["topic"] | undefined =>
  TOPICS.find((topic) => TOPIC_PATHS[topic] === path);

/** The same for the pages of fields of life. */
export const fieldTopicAt = (path: string): FieldTopic | undefined =>
  FIELD_TOPICS.find((topic) => TOPIC_PATHS[topic] === path);

/**
 * Every page that the bar can show, in the order without a setting. What was found and what has no
 * room belong to the home page, as rooms do.
 */
export function pagesOf(
  hass: HomeAssistant,
  config: FullHouseConfig,
  {
    today,
    tiles,
    fieldTiles,
    hasActivity,
  }: Pick<Layout, "today" | "tiles" | "fieldTiles" | "hasActivity">,
): Page[] {
  const topics = TOPICS.filter((topic) => tiles.some((tile) => tile.topic === topic));
  const own = (config.views ?? []).map((view, index) => ({ view, path: viewPath(view, index) }));
  return [
    // The bar has space for one word; the title of the dashboard may be longer.
    { title: t(hass, "bar_home"), path: HOME_PATH, icon: "mdi:home-outline" },
    ...(today ? [{ title: t(hass, "today"), path: TOPIC_PATHS.today, icon: TODAY_ICON }] : []),
    ...topics.map((topic) => ({
      title: t(hass, TOPIC_LOOKS[topic].name),
      path: TOPIC_PATHS[topic],
      icon: TOPIC_LOOKS[topic].icon,
    })),
    ...fieldTiles.filter(hasPage).map(({ topic }) => ({
      title: nameOfFieldTopic(hass, config, topic),
      path: TOPIC_PATHS[topic],
      icon: FIELD_TOPIC_ICONS[topic],
    })),
    // The last of the topics.
    ...(hasActivity
      ? [
          {
            title: nameOfPageField(hass, config, "activity"),
            path: TOPIC_PATHS.activity,
            icon: ACTIVITY_ICON,
          },
        ]
      : []),
    ...own
      .filter(({ view }) => !view.subview)
      .map(({ view: { title, icon, visible }, path }) => ({ title, path, icon, visible })),
  ];
}

/** The topics of a page; it is hidden with all of them. */
function topicsAt(path: string): (TopicName | NamedTopic)[] {
  if (path === TOPIC_PATHS.today) return ["today"];
  if (path === TOPIC_PATHS.activity) return ["activity"];
  const fieldTopic = fieldTopicAt(path);
  if (fieldTopic) return fieldsOf(fieldTopic);
  const topic = topicAt(path);
  if (!topic) return [];
  return topic === "home" ? ["household", "security"] : [topic];
}

/** The pages that are there; a dashboard that is edited by hand may have lost some. */
export function existingPages(
  { topics }: FullHouseConfig,
  pages: Page[],
  hasPage: (path: string) => boolean,
): Page[] {
  const isHidden = (path: string): boolean => {
    const own = topicsAt(path);
    return own.length > 0 && own.every((topic) => topics?.hide?.includes(topic));
  };
  return pages.filter(({ path }) => hasPage(path) && !isHidden(path));
}

/** The home page first, then those the user has sorted, then the others as they are. */
export function sortedPages({ bar }: FullHouseConfig, pages: Page[]): Page[] {
  const rankOf = ({ path }: Page): number => {
    if (path === HOME_PATH) return -1;
    const place = bar?.order?.indexOf(path) ?? -1;
    return place < 0 ? Number.MAX_SAFE_INTEGER : place;
  };
  return [...pages].sort((a, b) => rankOf(a) - rankOf(b));
}

const isVisible = ({ visible }: Page, hass: HomeAssistant): boolean =>
  Array.isArray(visible) ? visible.some(({ user }) => user === hass.user?.id) : visible !== false;

/**
 * What the bar shows to the user, out of `pages`; nothing when that is a single page. `discovery`
 * tells whom the page Activity is about.
 */
export function pagesInBar(
  hass: HomeAssistant,
  config: FullHouseConfig,
  pages: Page[],
  isThere: (path: string) => boolean,
  discovery: Pick<Discovery, "personal">,
): Page[] {
  const isLeftOut = (path: string): boolean =>
    path !== HOME_PATH && config.bar?.hide?.includes(path) === true;
  const maySee = (path: string): boolean => {
    if (path === TOPIC_PATHS.activity) return hasOwnActivity(hass, discovery);
    const topic = fieldTopicAt(path);
    return topic === undefined || maySeeFieldTopic(hass, config, topic);
  };
  const shown = existingPages(config, pages, isThere).filter(
    (page) => isVisible(page, hass) && !isLeftOut(page.path) && maySee(page.path),
  );
  return shown.length < 2
    ? []
    : sortedPages(config, shown).map((page) => named(hass, config, page));
}

/** A saved dashboard has the names of its pages from when it was taken over. */
function named(hass: HomeAssistant, config: FullHouseConfig, page: Page): Page {
  if (page.path === TOPIC_PATHS.activity)
    return { ...page, title: nameOfPageField(hass, config, "activity") };
  const topic = fieldTopicAt(page.path);
  return topic ? { ...page, title: nameOfFieldTopic(hass, config, topic) } : page;
}
