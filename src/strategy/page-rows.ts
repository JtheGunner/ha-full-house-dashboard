/** The rows of the list in the settings that has every page once. */
import { discoveryFor } from "../cards/base-card";
import {
  existingPages,
  named,
  PAGE_TOPICS,
  pageOfTopic,
  pagesOf,
  pageTopicAt,
  sortedPages,
  type Page,
} from "../core/bar";
import type { FullHouseConfig } from "../core/config";
import { HOME_PATH } from "../core/navigate";
import type { PageTopic } from "../core/page-names";
import { shownDashboard } from "../core/shown-dashboard";
import type { HomeAssistant } from "../core/types";

export interface PageRow {
  /** The page as the bar knows it. */
  page: Page;
  /** Its place in `views`; only for an own page that can be edited here. */
  index?: number;
  /** Only for an automatic page. */
  topic?: PageTopic;
}

export interface PageRows {
  /** Missing on a dashboard without a bar. */
  start?: Page;
  /** In the order of the bar. */
  sorted: PageRow[];
  /** Own pages with `subview: true`. */
  subviews: PageRow[];
  /** The same paths as `sorted` in their usual order, for `orderBar`. */
  automatic: string[];
  hasBar: boolean;
}

/**
 * `paths`: how the bar knows each own page while its address is typed. Undefined while the
 * dashboard is unknown.
 */
export function pageRows(
  hass: HomeAssistant,
  config: FullHouseConfig,
  isTakenOver: boolean,
  paths: string[],
): PageRows | undefined {
  if (isTakenOver) return savedRows(hass, config);
  const { layout } = discoveryFor(hass, config);
  const automatic = pagesOf(hass, { ...config, views: [] }, layout);
  const views = config.views ?? [];
  const own = views.map(({ title, icon }, index) => ({
    page: { title, icon, path: paths[index]! },
    index,
  }));
  return rowsOf(config, {
    pages: existingPages(config, automatic, () => true),
    own: own.filter(({ index }) => !views[index]!.subview),
    subviews: own.filter(({ index }) => views[index]!.subview),
    hasBar: true,
  });
}

/** What Home Assistant has saved decides, and not what the home has by now. */
function savedRows(hass: HomeAssistant, config: FullHouseConfig): PageRows | undefined {
  const shown = shownDashboard(hass);
  if (typeof shown !== "object" || !shown.bars) return undefined;
  const hasBar = shown.bars.size > 0;
  const pages = hasBar
    ? [...shown.bars.values()].flat()
    : PAGE_TOPICS.map((topic) => pageOfTopic(hass, config, topic));
  const paths = pages.map(({ path }) => path);
  return rowsOf(config, {
    pages: existingPages(
      config,
      // Every bar knows the same pages.
      pages.filter(({ path }, index) => paths.indexOf(path) === index),
      shown.hasPage,
    ).map((page) => named(hass, config, page)),
    own: [],
    subviews: [],
    hasBar,
  });
}

function rowsOf(
  config: FullHouseConfig,
  {
    pages,
    own,
    subviews,
    hasBar,
  }: { pages: Page[]; own: PageRow[]; subviews: PageRow[]; hasBar: boolean },
): PageRows {
  const rows: PageRow[] = [
    ...pages
      .filter(({ path }) => path !== HOME_PATH)
      .map((page) => ({ page, topic: pageTopicAt(page.path) })),
    ...own,
  ];
  const byPage = new Map(rows.map((row) => [row.page, row]));
  const sorted = sortedPages(
    config,
    rows.map(({ page }) => page),
  );
  return {
    start: pages.find(({ path }) => path === HOME_PATH),
    sorted: sorted.map((page) => byPage.get(page)!),
    subviews,
    automatic: rows.map(({ page }) => page.path),
    hasBar,
  };
}
