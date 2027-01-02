/** Merges the user's own pages that two devices have changed at the same time, and the bar with them. */
import {
  isRecord,
  viewPath,
  type BarConfig,
  type FullHouseConfig,
  type ViewConfig,
} from "./config";
import { isSame, mergeEntries, mergeList, mergeOrder, placesByKey, type Entry } from "./list-merge";
import { HOME_PATH, TOPIC_PATHS } from "./navigate";

/** The settings as they are saved now, as they were before the changes, and as they were edited. */
export interface SettingsVersions {
  saved: FullHouseConfig;
  opened: FullHouseConfig;
  edited: FullHouseConfig;
}

/** For each own page as it was edited, its address before the changes; nothing for a new page. */
export type PageOrigins = (string | undefined)[];

/** New addresses by the former ones. */
export type Moved = ReadonlyMap<string, string>;

/** An own page under its addresses. */
export interface PageEntry {
  saved?: string;
  opened?: string;
  edited?: string;
  /** From now on; nothing when the page is gone. */
  path?: string;
}

export interface MergedPages {
  views: FullHouseConfig["views"];
  pages: PageEntry[];
  /** Pages edited here whose address another device has taken in the meantime. */
  moved: Moved;
}

const AUTOMATIC_PATHS: readonly string[] = [HOME_PATH, ...Object.values(TOPIC_PATHS)];

/** The keys under which a card may also have an address without the dashboard. */
const LINK_KEYS = ["navigation_path", "url_path"];

/** With the address that so far follows from the position; what is no page stays as it is. */
const withPath = (view: ViewConfig, index: number): ViewConfig =>
  isRecord(view) ? { ...view, path: viewPath(view, index) } : view;

const pathOf = (view: ViewConfig | undefined): string | undefined =>
  isRecord(view) ? (view.path as string) : undefined;

/** A list written by hand can be anything; then the one before the changes stands for it. */
export function listIn<T>(value: T[] | undefined, instead: T[] = []): T[] {
  if (Array.isArray(value)) return value;
  return value === undefined || value === null ? [] : instead;
}

/** The value with every link to a page that got another address; what is as `before` stays. */
export function moveLinks<T>(value: T, moved: Moved, dashboard: string, before?: unknown): T {
  const move = (item: unknown, former: unknown, key?: string): unknown => {
    if (former !== undefined && isSame(item, former)) return item;
    if (typeof item === "string") {
      const [, path = "", rest = ""] = /^([\w-]+)([?#].*)?$/.exec(item) ?? [];
      if (key && LINK_KEYS.includes(key) && moved.has(path)) return `${moved.get(path)}${rest}`;
      return item.replace(
        /(^|[^\w.-])\/([\w-]+)\/([\w-]+)/g,
        (link: string, start: string, other: string, target: string) =>
          other === dashboard && moved.has(target)
            ? `${start}/${other}/${moved.get(target)}`
            : link,
      );
    }
    if (Array.isArray(item)) {
      const known = Array.isArray(former) ? former : [];
      return item.map((part, index) =>
        known.some((other) => isSame(other, part)) ? part : move(part, known[index]),
      );
    }
    if (!isRecord(item)) return item;
    const known = isRecord(former) ? former : {};
    return Object.fromEntries(
      Object.entries(item).map(([name, part]) => [name, move(part, known[name], name)]),
    );
  };
  return move(value, before) as T;
}

/** The next address that is free: after `page-3`, `page-4`; after `garden`, `garden-2`. */
function freePath(path: string, isTaken: (path: string) => boolean): string {
  const [, name = path, number] = /^(.+)-(\d+)$/.exec(path) ?? [];
  let next = number === undefined ? 2 : Number(number) + 1;
  while (isTaken(`${name}-${next}`)) next += 1;
  return `${name}-${next}`;
}

/** The addresses of pages edited here that belong to another page by now, with free ones instead. */
function movedPages(entries: Entry<ViewConfig>[], { saved, edited }: SettingsVersions): Moved {
  const moved = new Map<string, string>();
  const isHeld = ({ saved: theirs, merged }: Entry<ViewConfig>): boolean =>
    theirs !== undefined && pathOf(theirs) === pathOf(merged);
  const taken = new Set(entries.filter(isHeld).map(({ merged }) => pathOf(merged)));
  const bars = [saved.bar, edited.bar].flatMap((bar) => [
    ...listIn(bar?.hide),
    ...listIn(bar?.order),
  ]);
  const inUse = new Set([
    ...AUTOMATIC_PATHS,
    ...bars,
    ...entries.flatMap((entry) => [pathOf(entry.saved), pathOf(entry.edited)]),
  ]);
  for (const entry of entries) {
    const path = pathOf(entry.edited);
    if (path === undefined || entry.merged === undefined) continue;
    if (isHeld(entry)) {
      // Added on both sides, a page can already be there under another address.
      if (pathOf(entry.merged) !== path) moved.set(path, pathOf(entry.merged)!);
    } else if (taken.has(path)) {
      const next = freePath(path, (other) => taken.has(other) || inUse.has(other));
      taken.add(next);
      moved.set(path, next);
    } else taken.add(path);
  }
  return moved;
}

/**
 * Merges `views`. A page is known by its address before the changes. One that was removed on one
 * side and changed on the other stays.
 */
export function mergePages(
  versions: SettingsVersions,
  origins: PageOrigins | undefined,
  dashboard: string,
  merge: (saved: ViewConfig, opened: ViewConfig, edited: ViewConfig) => ViewConfig,
): MergedPages {
  const opened = listIn(versions.opened.views).map(withPath);
  const edited = listIn(versions.edited.views).map(withPath);
  const saved = listIn(versions.saved.views, opened).map(withPath);
  const openedPaths = opened.map(pathOf);
  const savedPaths = saved.map(pathOf);
  const placeOf = (origin: string | undefined): number | undefined => {
    const place = origin === undefined ? -1 : openedPaths.indexOf(origin);
    return place < 0 ? undefined : place;
  };
  const editedPaths = edited.map(pathOf);
  const former = origins ?? editedPaths;
  /** Saved again after an answer that was lost, a page already has the address it got here. */
  const formerPath = (path: string | undefined): string | undefined => {
    const origin = former[editedPaths.indexOf(path)];
    const isOurs = origin && !openedPaths.includes(path) && !savedPaths.includes(origin);
    return isOurs ? origin : path;
  };
  const entries = mergeEntries(
    { saved, opened, edited },
    {
      places: {
        saved: placesByKey(openedPaths, savedPaths.map(formerPath), (path) => path),
        edited: former.map(placeOf),
      },
      // Saved again after an answer that was lost, a new page can have got another address.
      isTwin: (theirs, mine) => {
        const [path, other] = [pathOf(mine), pathOf(theirs)];
        if (path === undefined || other === undefined || !savedPaths.includes(path)) return false;
        const same = { ...moveLinks(mine, new Map([[path, other]]), dashboard), path: other };
        return isSame(theirs, same);
      },
      isChanged: (before, after) => !isSame(before, after),
      merge,
    },
  );
  const isUntouched = isSame(versions.opened.views, versions.edited.views);
  const isAlone = isSame(versions.saved.views, versions.opened.views);
  const merged = entries.flatMap((entry) => (entry.merged === undefined ? [] : [entry.merged]));
  return {
    // What nobody else has changed is saved as it was edited.
    views: isUntouched ? versions.saved.views : isAlone ? versions.edited.views : merged,
    pages: entries.map((entry) => ({
      saved: pathOf(entry.saved),
      opened: pathOf(entry.opened),
      edited: pathOf(entry.edited),
      path: pathOf(entry.merged),
    })),
    moved: isUntouched ? new Map() : movedPages(entries, versions),
  };
}

/** What was edited here, with other addresses for some pages and everything that leads to them. */
export function movePages(
  edited: FullHouseConfig,
  opened: FullHouseConfig,
  moved: Moved,
  dashboard: string,
): FullHouseConfig {
  const rename = (paths: string[]): string[] => paths.map((path) => moved.get(path) ?? path);
  const next = moveLinks(edited, moved, dashboard, opened);
  const { hide, order } = edited.bar ?? {};
  return {
    ...next,
    views: listIn(next.views).map((view, index) => {
      const path = moved.get(viewPath(view, index));
      return path === undefined ? view : { ...view, path };
    }),
    ...(edited.bar && {
      bar: {
        ...next.bar,
        ...(hide && { hide: rename(hide) }),
        ...(order && { order: rename(order) }),
      },
    }),
  };
}

type Side = "saved" | "opened" | "edited";

/**
 * The pages that a list of the bar names, under their addresses from now on and without those that
 * are gone. An entry without a page would speak for the one that now has its address.
 */
function named(paths: string[], pages: PageEntry[], side: Side): string[] {
  const next = new Map(
    pages.flatMap((page) => {
      const path = page[side];
      return path === undefined ? [] : [[path, page.path] as const];
    }),
  );
  const inUse = new Set(pages.map(({ path }) => path));
  return paths.flatMap((path) => {
    if (!next.has(path)) return inUse.has(path) ? [] : [path];
    return next.get(path) ?? [];
  });
}

const byName = (versions: { saved: string[]; opened: string[]; edited: string[] }): string[] =>
  mergeList(versions, {
    places: {
      saved: placesByKey(versions.opened, versions.saved, (path) => path),
      edited: placesByKey(versions.opened, versions.edited, (path) => path),
    },
    isTwin: isSame,
    isChanged: () => false,
    merge: (saved) => saved,
  });

/** Merges what the bar hides and sorts; it follows the pages. */
export function mergeBar(
  { saved, opened, edited }: SettingsVersions,
  pages: PageEntry[],
): Pick<BarConfig, "hide" | "order"> {
  /** Removed on one side only, a page is as if the other one had just added it. */
  const isHalf = (path: string): boolean =>
    pages.some((page) => page.path === path && !(page.saved && page.edited));
  /** Removed elsewhere, and here again because it was changed here. */
  const isBack = (path: string): boolean =>
    pages.some(
      (page) => page.path === path && page.saved === undefined && page.opened !== undefined,
    );
  const versionsOf = (key: "hide" | "order"): Record<Side, string[]> => ({
    saved: named(listIn(saved.bar?.[key]), pages, "saved"),
    opened: named(listIn(opened.bar?.[key]), pages, "opened").filter((path) => !isHalf(path)),
    edited: named(listIn(edited.bar?.[key]), pages, "edited"),
  });

  const order = versionsOf("order");
  const isSorted = !isSame(
    order.opened,
    order.edited.filter((path) => !isBack(path)),
  );
  const isUnknown = (path: string): boolean =>
    !AUTOMATIC_PATHS.includes(path) &&
    !listIn(opened.bar?.order).includes(path) &&
    !pages.some((page) => page.path === path && (page.opened ?? page.edited) !== undefined);
  const sorted = (): string[] => {
    if (!isSorted) return mergeOrder(order.edited, order.saved, isBack);
    // The usual order is a choice, too.
    return edited.bar?.order ? mergeOrder(order.saved, order.edited, isUnknown) : [];
  };
  /** What was written by hand and is no list stays, so that the check can name it. */
  const keep = (key: "hide" | "order", paths: () => string[]): string[] => {
    const now = saved.bar?.[key];
    const isList = now === undefined || Array.isArray(now);
    return isList || !isSame(opened.bar?.[key], edited.bar?.[key]) ? paths() : now;
  };
  return { hide: keep("hide", () => byName(versionsOf("hide"))), order: keep("order", sorted) };
}
