import { viewPath, type FullHouseConfig, type NamedTopic } from "./config";
import type { Discovery } from "./discovery/discovery";
import { hasPage as tileHasPage, type FieldTopic } from "./discovery/field-topics";
import type { Layout, Tile } from "./discovery/layout";
import { HOME_PATH, TOPIC_PATHS } from "./navigate";
import { t } from "./i18n";
import {
  nameOfPage,
  ownNameOfPage,
  ownNameOfStart,
  topicsOfPage,
  usualNameOfPage,
  type PageTopic,
} from "./page-names";
import { ACTIVITY_ICON, hasOwnActivity } from "./topics/activity";
import {
  FIELD_TOPIC_ICONS,
  FIELD_TOPICS,
  isFieldTopic,
  maySeeFieldTopic,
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

/** Every automatic page besides Start, in the order without a setting. */
export const PAGE_TOPICS: PageTopic[] = ["today", ...TOPICS, ...FIELD_TOPICS, "activity"];

/** What an automatic page is about, Today included; nothing for Start and other pages. */
export const pageTopicAt = (path: string): PageTopic | undefined =>
  PAGE_TOPICS.find((topic) => TOPIC_PATHS[topic] === path);

const iconOf = (topic: PageTopic): string => {
  if (topic === "today") return TODAY_ICON;
  if (topic === "activity") return ACTIVITY_ICON;
  return isFieldTopic(topic) ? FIELD_TOPIC_ICONS[topic] : TOPIC_LOOKS[topic].icon;
};

/** The page of a topic under its usual name, see `named`. */
export const pageOfTopic = (hass: HomeAssistant, topic: PageTopic): Page => ({
  title: usualNameOfPage(hass, topic),
  path: TOPIC_PATHS[topic],
  icon: iconOf(topic),
});

/**
 * Every page that the bar can show, in the order without a setting. What was found and what has no
 * room belong to the home page, as rooms do. Automatic pages have their usual names: the card of the
 * bar is saved with them, so that they are back once a name of the user is gone.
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
  const topics: PageTopic[] = [
    ...(today ? (["today"] as const) : []),
    ...TOPICS.filter((topic) => tiles.some((tile) => tile.topic === topic)),
    ...fieldTiles.filter(tileHasPage).map(({ topic }) => topic),
    // The last of the topics.
    ...(hasActivity ? (["activity"] as const) : []),
  ];
  const own = (config.views ?? []).map((view, index) => ({ view, path: viewPath(view, index) }));
  return [
    // The bar has space for one word; the title of the dashboard may be longer.
    { title: t(hass, "bar_home"), path: HOME_PATH, icon: "mdi:home-outline" },
    ...topics.map((topic) => pageOfTopic(hass, topic)),
    ...own
      .filter(({ view }) => !view.subview)
      .map(({ view: { title, icon, visible }, path }) => ({ title, path, icon, visible })),
  ];
}

/** The topics of a page; it is hidden with all of them. */
function topicsAt(path: string): NamedTopic[] {
  const topic = pageTopicAt(path);
  return topic ? topicsOfPage(topic) : [];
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
  discovery: Pick<Discovery, "personal" | "layout">,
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

/**
 * Lays the names of the settings over the titles of automatic pages. The card of the bar can have
 * titles changed by hand, which stay without such a name; the pages of fields and Activity always
 * follow the settings.
 */
export function named(hass: HomeAssistant, config: FullHouseConfig, page: Page): Page {
  if (page.path === HOME_PATH) return { ...page, title: ownNameOfStart(config) ?? page.title };
  const topic = pageTopicAt(page.path);
  if (isFieldTopic(topic) || topic === "activity")
    return { ...page, title: nameOfPage(hass, config, topic) };
  return { ...page, title: (topic && ownNameOfPage(hass, config, topic)) ?? page.title };
}
