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
  /**
   * Automatic pages that the bar lacks, with nothing to sort or hide: on a dashboard edited by hand,
   * and Activity while there is no page of it.
   */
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
  const rows = isTakenOver ? savedRows(hass, config) : ownRows(hass, config, paths);
  return rows && withActivity(hass, config, rows);
}

/** Those of a dashboard that builds itself. */
function ownRows(hass: HomeAssistant, config: FullHouseConfig, paths: string[]): PageRows {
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

/**
 * Activity also has a row where a device tells about somebody, or where its settings were changed:
 * it can be named and lose the weight before the device belongs to anybody.
 */
function withActivity(hass: HomeAssistant, config: FullHouseConfig, rows: PageRows): PageRows {
  if ([...rows.sorted, ...rows.outside].some(({ topic }) => topic === "activity")) return rows;
  const { names, hide_weight } = config.topics ?? {};
  const isChanged = hide_weight === true || names?.activity !== undefined;
  if (!isChanged && discoveryFor(hass, config).personal.length === 0) return rows;
  const page = named(hass, config, pageOfTopic(hass, "activity"));
  return { ...rows, outside: [...rows.outside, { page, topic: "activity" }] };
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
