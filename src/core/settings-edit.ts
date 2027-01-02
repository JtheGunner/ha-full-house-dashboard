import type { StyleBackground } from "./background";
import {
  entityIdOf,
  isRecord,
  viewPath,
  type EntityItem,
  type BarConfig,
  type FullHouseConfig,
  type PopupConfig,
  type PopupsConfig,
  type RoomConfig,
  type ViewConfig,
} from "./config";
import { buildHome } from "./home-model";
import { HOME_PATH, TOPIC_PATHS } from "./navigate";
import type { EditScope } from "./popup-edit";
import { relationsOf } from "./relations/store";
import { STYLE_NAMES, type StyleName } from "./tokens";
import type { HomeAssistant } from "./types";

/** A room as the settings list it, also when it is hidden. */
export interface RoomEntry {
  id: string;
  name: string;
  icon: string;
  /** "r, g, b", its own or the automatic one. */
  color: string;
  isHidden: boolean;
}

type Values = Record<string, unknown>;

const isEmpty = (value: unknown): boolean =>
  value === undefined ||
  value === null ||
  value === "" ||
  value === false ||
  (typeof value === "object" && Object.keys(value).length === 0);

/** Without the entries that say nothing; only what differs from the automatic result is stored. */
function compact<T extends object>(value: T): T {
  return Object.fromEntries(Object.entries(value).filter(([, item]) => !isEmpty(item))) as T;
}

/** The configuration with some settings changed; an empty value removes the setting. */
export function changeSettings(
  config: FullHouseConfig,
  change: Partial<FullHouseConfig>,
): FullHouseConfig {
  const next: FullHouseConfig = { ...config, ...change };
  for (const key of Object.keys(change) as (keyof FullHouseConfig)[])
    if (isEmpty(next[key])) delete next[key];
  return next;
}

/** All rooms in the order of the dashboard, the hidden ones included. */
export function roomEntries(hass: HomeAssistant, config: FullHouseConfig): RoomEntry[] {
  const visible = Object.fromEntries(
    Object.entries(config.rooms ?? {}).map(([id, room]) => [id, { ...room, hide: false }]),
  );
  // The automatic colours go by place, and a hidden room has none on the dashboard.
  const relations = relationsOf(hass);
  const roomsOf = (settings: FullHouseConfig) => buildHome(hass, settings, relations).rooms;
  const shown = new Map(roomsOf(config).map(({ id, color }) => [id, color]));
  return roomsOf({ ...config, rooms: visible }).map(({ id, name, icon, color }) => ({
    id,
    name,
    icon,
    color: shown.get(id) ?? color,
    isHidden: config.rooms?.[id]?.hide === true,
  }));
}

/** Stores the order of the rooms. Rooms that are not there right now keep their place at the end. */
export function orderRooms(config: FullHouseConfig, ids: string[]): FullHouseConfig {
  const others = (config.room_order ?? []).filter((id) => !ids.includes(id));
  return changeSettings(config, { room_order: [...ids, ...others] });
}

export function changeRoom(
  config: FullHouseConfig,
  id: string,
  change: Partial<RoomConfig>,
): FullHouseConfig {
  const room: RoomConfig = { ...config.rooms?.[id], ...change };
  for (const key of ["name", "icon", "color", "hide"] as const)
    if (isEmpty(room[key])) delete room[key];
  return changeSettings(config, { rooms: compact({ ...config.rooms, [id]: room }) });
}

/** Gives a style its own background, or with nothing the one that is built in. */
export const changeBackground = (
  config: FullHouseConfig,
  style: StyleName,
  value: StyleBackground | undefined,
): FullHouseConfig =>
  changeSettings(config, { backgrounds: compact({ ...config.backgrounds, [style]: value }) });

/** The entities with these ids; entries that stay keep the way they were written. */
const chosen = (ids: string[], before: EntityItem[] = []): EntityItem[] =>
  ids.map((id) => before.find((item) => entityIdOf(item) === id) ?? id);

export const hideEntities = (config: FullHouseConfig, ids: string[]): FullHouseConfig =>
  changeSettings(config, { hide: chosen(ids, config.hide) });

/** Sets the entities about which there are no hints. */
export const leaveOutHints = (config: FullHouseConfig, ids: string[]): FullHouseConfig =>
  changeSettings(config, {
    hints: compact({ ...config.hints, leave_out: chosen(ids, config.hints?.leave_out) }),
  });

/**
 * Writes down the paths that follow from the position of a page. Without it, a page would get
 * another address when the pages before it change.
 */
const withPaths = (views: ViewConfig[] = []): ViewConfig[] =>
  views.map((view, index) => ({ ...view, path: viewPath(view, index) }));

/** Adds a page with an address that is free, also in the bar, which knows the own pages as `known`. */
export function addPage(
  config: FullHouseConfig,
  title: string,
  known = ownPaths(config),
): FullHouseConfig {
  const views = withPaths(config.views);
  const paths = [...ownPaths(config), ...known];
  let number = views.length + 1;
  while (paths.includes(`page-${number}`)) number += 1;
  return changeSettings(config, {
    views: [...views, { title, path: `page-${number}`, cards: [] }],
  });
}

/** Changes or removes pages while every other page keeps its address. */
export function changePages(
  config: FullHouseConfig,
  change: (views: ViewConfig[]) => ViewConfig[],
): FullHouseConfig {
  return changeSettings(config, { views: change(withPaths(config.views)) });
}

const changeBar = (config: FullHouseConfig, change: BarConfig): FullHouseConfig =>
  changeSettings(config, { bar: compact({ ...config.bar, ...change }) });

export function hideInBar(
  config: FullHouseConfig,
  path: string,
  isHidden: boolean,
): FullHouseConfig {
  const others = (config.bar?.hide ?? []).filter((other) => other !== path);
  return changeBar(config, { hide: isHidden ? [...others, path] : others });
}

/**
 * Stores the order of the bar, up to where the rest follows as in `automatic`. Pages that are not
 * there right now stay in the list.
 */
export function orderBar(
  config: FullHouseConfig,
  paths: string[],
  automatic: string[],
): FullHouseConfig {
  const isRest = (count: number): boolean => {
    const first = paths.slice(0, count);
    return isSame(
      paths.slice(count),
      automatic.filter((path) => !first.includes(path)),
    );
  };
  const count = paths.findIndex((_, index) => isRest(index));
  const others = (config.bar?.order ?? []).filter((path) => !paths.includes(path));
  return changeBar(config, { order: [...paths.slice(0, count), ...others] });
}

export const resetBarOrder = (config: FullHouseConfig): FullHouseConfig =>
  changeBar(config, { order: undefined });

/** The addresses of the user's own pages. */
export const ownPaths = ({ views = [] }: FullHouseConfig): string[] => views.map(viewPath);

/** Whether another page has this path. */
const isPathTaken = (paths: string[], index: number, path: string): boolean =>
  [HOME_PATH, ...Object.values<string>(TOPIC_PATHS)].includes(path) ||
  paths.some((other, place) => place !== index && other === path);

/** The configuration after a change of a page, and how the bar knows each own page from now on. */
export interface ChangedPages {
  config: FullHouseConfig;
  paths: string[];
}

/**
 * How the bar knows each own page after a change; `known` is how it did before. It follows an
 * address, except to one that another page has: that cannot be saved, and nothing could tell the
 * two apart afterwards.
 */
function pathsInBar(config: FullHouseConfig, known: string[]): string[] {
  const paths = ownPaths(config);
  let next = paths.map((path, index) => (isPathTaken(paths, index, path) ? known[index]! : path));
  // A page that keeps its former path can make another one keep its own, and so on.
  for (let round = 1; round < paths.length; round += 1) {
    const now = next;
    next = now.map((path, index) => (isPathTaken(now, index, path) ? known[index]! : path));
  }
  return next;
}

/** Changes the paths of own pages in the bar from `known` to what they are now. */
function followPages(config: FullHouseConfig, known: string[]): ChangedPages {
  const next = pathsInBar(config, known);
  if (!config.bar || next.every((path, index) => path === known[index]))
    return { config, paths: next };
  // An entry of a page that is not there would speak for the one that now has its address.
  const isLeftOver = (path: string): boolean => next.includes(path) && !known.includes(path);
  const renamed = (paths: string[] = []): string[] =>
    paths.filter((path) => !isLeftOver(path)).map((path) => next[known.indexOf(path)] ?? path);
  const { hide, order } = config.bar;
  return {
    config: changeBar(config, { hide: renamed(hide), order: renamed(order) }),
    paths: next,
  };
}

/** Removes a page, also from the bar, which knows the own pages as `known`. */
export function removePage(
  config: FullHouseConfig,
  index: number,
  known = ownPaths(config),
): ChangedPages {
  const isOther = (_: unknown, other: number): boolean => other !== index;
  const without = (paths: string[] = []): string[] => paths.filter((path) => path !== known[index]);
  const next = changePages(config, (views) => views.filter(isOther));
  return followPages(
    changeBar(next, { hide: without(config.bar?.hide), order: without(config.bar?.order) }),
    known.filter(isOther),
  );
}

/**
 * Changes one page in its place; everything it does not know stays. The bar knows the own pages as
 * `known` and follows their paths.
 */
export function changePage(
  config: FullHouseConfig,
  index: number,
  change: Partial<ViewConfig>,
  known = ownPaths(config),
): ChangedPages {
  const views = (config.views ?? []).map((view, other) => {
    if (other !== index) return view;
    const next = { ...view, ...change };
    if (!next.icon) delete next.icon;
    return next;
  });
  return followPages({ ...config, views }, known);
}

/** The popups with changes of their own, those of a whole kind first. */
export function popupEntries(
  popups: PopupsConfig | undefined,
): { scope: EditScope; id: string; popup: PopupConfig }[] {
  return (["domains", "entities"] as const).flatMap((scope) =>
    Object.entries(popups?.[scope] ?? {}).map(([id, popup]) => ({ scope, id, popup: popup ?? {} })),
  );
}

/** Changes one popup; it stays in the list when nothing is left, so that it can be filled in. */
export function changePopup(
  config: FullHouseConfig,
  scope: EditScope,
  id: string,
  change: Partial<PopupConfig>,
): FullHouseConfig {
  const popup: PopupConfig = { ...config.popups?.[scope]?.[id], ...change };
  if (!popup.title) delete popup.title;
  if (!popup.icon) delete popup.icon;
  // An empty list is a choice, too: a popup without content.
  if (!popup.sections) delete popup.sections;
  if (!popup.add) delete popup.add;
  return {
    ...config,
    popups: { ...config.popups, [scope]: { ...config.popups?.[scope], [id]: popup } },
  };
}

export function removePopup(
  config: FullHouseConfig,
  scope: EditScope,
  id: string,
): FullHouseConfig {
  const list = { ...config.popups?.[scope] };
  delete list[id];
  return withoutEmptyPopups({ ...config, popups: { ...config.popups, [scope]: list } });
}

/** Popups that have been added but not filled in are not worth saving. */
export function withoutEmptyPopups(config: FullHouseConfig): FullHouseConfig {
  if (!config.popups) return config;
  const popups: PopupsConfig = { ...config.popups };
  for (const scope of ["domains", "entities"] as const) {
    const filled = compact(popups[scope] ?? {});
    if (isEmpty(filled)) delete popups[scope];
    else popups[scope] = filled;
  }
  return changeSettings(config, { popups });
}

const isSame = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

function mergeValue(saved: unknown, opened: unknown, edited: unknown): unknown {
  if (isSame(opened, edited)) return saved;
  const isRemoved = edited === undefined && isRecord(opened);
  if (!isRecord(edited) && !isRemoved) return edited;
  const [from, before, after] = [saved, opened, edited].map((value) =>
    isRecord(value) ? value : {},
  ) as [Values, Values, Values];
  const merged = Object.fromEntries(
    Object.keys({ ...from, ...after })
      .map((key) => [key, mergeValue(from[key], before[key], after[key])] as const)
      .filter(([, value]) => value !== undefined),
  );
  return isRemoved && isEmpty(merged) ? undefined : merged;
}

/** One per style as a whole: parts of two versions can make one that cannot be shown. */
function mergeBackgrounds(
  { backgrounds: saved = {} }: FullHouseConfig,
  { backgrounds: opened = {} }: FullHouseConfig,
  { backgrounds: edited = {} }: FullHouseConfig,
): FullHouseConfig["backgrounds"] {
  const changed = STYLE_NAMES.filter((style) => !isSame(opened[style], edited[style]));
  return { ...saved, ...Object.fromEntries(changed.map((style) => [style, edited[style]])) };
}

/**
 * Applies to `saved` what was changed between `opened` and `edited`. Whatever else has been saved
 * in the meantime stays.
 */
export function mergeSettings(
  saved: FullHouseConfig,
  opened: FullHouseConfig,
  edited: FullHouseConfig,
): FullHouseConfig {
  const merged = mergeValue(saved, opened, edited) as FullHouseConfig;
  if (isSame(opened.backgrounds, edited.backgrounds)) return merged;
  return changeSettings(merged, { backgrounds: compact(mergeBackgrounds(saved, opened, edited)!) });
}
