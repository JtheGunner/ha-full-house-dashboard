import {
  entityIdOf,
  isRecord,
  viewPath,
  type EntityItem,
  type FullHouseConfig,
  type PopupConfig,
  type PopupsConfig,
  type RoomConfig,
  type ViewConfig,
} from "./config";
import { buildHome } from "./home-model";
import type { EditScope } from "./popup-edit";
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
  const shown = new Map(buildHome(hass, config).rooms.map(({ id, color }) => [id, color]));
  return buildHome(hass, { ...config, rooms: visible }).rooms.map(({ id, name, icon, color }) => ({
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

export function addPage(config: FullHouseConfig, title: string): FullHouseConfig {
  const views = withPaths(config.views);
  const paths = views.map(({ path }) => path);
  let number = views.length + 1;
  while (paths.includes(`page-${number}`)) number += 1;
  return changeSettings(config, {
    views: [...views, { title, path: `page-${number}`, cards: [] }],
  });
}

/** Changes, sorts or removes pages while every page keeps its address. */
export function changePages(
  config: FullHouseConfig,
  change: (views: ViewConfig[]) => ViewConfig[],
): FullHouseConfig {
  return changeSettings(config, { views: change(withPaths(config.views)) });
}

/** Changes one page in its place; everything it does not know stays. */
export function changePage(
  config: FullHouseConfig,
  index: number,
  change: Partial<ViewConfig>,
): FullHouseConfig {
  const views = (config.views ?? []).map((view, other) => {
    if (other !== index) return view;
    const next = { ...view, ...change };
    if (!next.icon) delete next.icon;
    return next;
  });
  return { ...config, views };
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

/**
 * Applies to `saved` what was changed between `opened` and `edited`. Whatever else has been saved
 * in the meantime stays.
 */
export const mergeSettings = (
  saved: FullHouseConfig,
  opened: FullHouseConfig,
  edited: FullHouseConfig,
): FullHouseConfig => mergeValue(saved, opened, edited) as FullHouseConfig;
