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
  /** Missing on a dashboard without a bar that has pages. */
  start?: Page;
  /** In the order of the bar. */
  sorted: PageRow[];
  /** Automatic pages that the bar of a dashboard edited by hand lacks: nothing to sort or hide. */
  outside: PageRow[];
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
    pages: existingPages(config, automatic, () => true).map((page) => named(hass, config, page)),
    outside: [],
    own: own.filter(({ index }) => !views[index]!.subview),
    subviews: own.filter(({ index }) => views[index]!.subview),
    hasBar: true,
  });
}

/** What Home Assistant has saved decides, and not what the home has by now. */
function savedRows(hass: HomeAssistant, config: FullHouseConfig): PageRows | undefined {
  const shown = shownDashboard(hass);
  if (typeof shown !== "object" || !shown.bars) return undefined;
  const inBars = [...shown.bars.values()].flat();
  const paths = inBars.map(({ path }) => path);
  const pages = existingPages(
    config,
    // Every bar knows the same pages.
    inBars.filter(({ path }, index) => paths.indexOf(path) === index),
    shown.hasPage,
  ).map((page) => named(hass, config, page));
  const others = existingPages(
    config,
    PAGE_TOPICS.map((topic) => pageOfTopic(hass, topic)),
    (path) => shown.hasPage(path) && !paths.includes(path),
  ).map((page) => named(hass, config, page));
  const hasBar = pages.length > 0;
  return rowsOf(config, {
    pages: hasBar ? pages : others,
    outside: hasBar ? others : [],
    own: [],
    subviews: [],
    hasBar,
  });
}

function rowsOf(
  config: FullHouseConfig,
  {
    pages,
    outside,
    own,
    subviews,
    hasBar,
  }: { pages: Page[]; outside: Page[]; own: PageRow[]; subviews: PageRow[]; hasBar: boolean },
): PageRows {
  const automaticRow = (page: Page): PageRow => ({ page, topic: pageTopicAt(page.path) });
  const rows: PageRow[] = [
    ...pages.filter(({ path }) => path !== HOME_PATH).map(automaticRow),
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
    outside: outside.map(automaticRow),
    subviews,
    automatic: rows.map(({ page }) => page.path),
    hasBar,
  };
}
