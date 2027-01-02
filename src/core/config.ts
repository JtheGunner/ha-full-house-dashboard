import { backgroundProblem, type Backgrounds } from "./background";
import { FIELD_NAMES, type FieldName } from "./discovery/meanings";
import { t, type LocaleKey } from "./i18n";
import { HOME_PATH, roomPath, TOPIC_PATHS } from "./navigate";
import { STYLE_NAMES, styleOf, type StyleName } from "./tokens";
import type { HomeAssistant, LovelaceCardConfig } from "./types";

/** In the order of the automatic content: the device and its readings first, the history last. */
export const BUILT_IN_SECTIONS = ["controls", "members", "upkeep", "device", "history"] as const;
export type BuiltInSection = (typeof BUILT_IN_SECTIONS)[number];

/** An entity of a list; Home Assistant's own cards accept both spellings, too. */
export type EntityItem = string | { entity: string };

export const entityIdOf = (item: EntityItem): string =>
  typeof item === "string" ? item : item.entity;

export const entityIdSet = (items: EntityItem[] = []): ReadonlySet<string> =>
  new Set(items.map(entityIdOf));

/** Content the user adds to a popup. It is shown inside the shared popup frame. */
export type CustomSection =
  | { type: "cards"; title?: string; cards: LovelaceCardConfig[] }
  | { type: "entities"; title?: string; entities: EntityItem[] }
  | { type: "text"; title?: string; text: string };

export type PopupSection = BuiltInSection | CustomSection;

export interface PopupConfig {
  title?: string;
  icon?: string;
  /** Replaces the automatic content. Built-in sections can be mixed with custom ones. */
  sections?: PopupSection[];
  /** Follows the automatic content (or `sections`). */
  add?: CustomSection[];
}

/** Popup changes: `entities` apply to one entity and win over `domains`, which apply to a kind. */
export interface PopupsConfig {
  domains?: Record<string, PopupConfig>;
  entities?: Record<string, PopupConfig>;
}

export interface RoomConfig {
  name?: string;
  icon?: string;
  /** "r, g, b" */
  color?: string;
  hide?: boolean;
}

/** A page of the user beside the automatic ones: a view as in any other dashboard. */
export interface ViewConfig {
  title: string;
  path?: string;
  icon?: string;
  subview?: boolean;
  visible?: boolean | { user: string }[];
  type?: string;
  cards?: LovelaceCardConfig[];
  sections?: object[];
  [key: string]: unknown;
}

const TOPIC_NAMES = ["today", "household", "security"] as const;
export type TopicName = (typeof TOPIC_NAMES)[number];
/** The fields of life with a page of their own. */
export const PAGE_FIELDS = [
  ...["development", "technology", "energy", "environment", "media"],
] as const satisfies FieldName[];
export type PageField = (typeof PAGE_FIELDS)[number];
/** The topics whose pages the user can name or hide. Activity is about health as well. */
export const NAMED_TOPICS = [...TOPIC_NAMES, ...PAGE_FIELDS, "activity"] as const;
export type NamedTopic = (typeof NAMED_TOPICS)[number];

const FIELD_CHOICES = ["show", "leave_out"] as const;
export type FieldChoice = (typeof FIELD_CHOICES)[number];
const SOURCE_CHOICES = [...FIELD_NAMES, "leave_out"] as const;
export type SourceChoice = FieldName | "leave_out";

/** Machines that the power of a plug tells apart; one that cools is a refrigerator or a freezer. */
export const PLUG_MACHINES = ["cooling", "dishwasher", "washing_machine"] as const;
export type PlugMachine = (typeof PLUG_MACHINES)[number];

/** Corrections of what the dashboard decides by itself; they win over its points. */
export interface TopicsConfig {
  /** Shown although it was unsure or had too few points. */
  show?: EntityItem[];
  /** Levels that say what is used up, not what is left. */
  used?: EntityItem[];
  /** Wins over `show`. */
  leave_out?: EntityItem[];
  /** Switches that were taken for the socket of an appliance by mistake. */
  switchable?: EntityItem[];
  /** Which machine gets its power from a switch; false where there is none. */
  machines?: Record<string, PlugMachine | false>;
  /** Which entity tells whether a person is at home, by the id of the person. */
  presence?: Record<string, string>;
  fields?: Partial<Record<FieldName, FieldChoice>>;
  /** By integration, by the id of a device, or by an entity without one. */
  sources?: Record<string, SourceChoice>;
  /** Whose a watch, a phone or a scale is: the id of a person by that of the device. */
  owners?: Record<string, string>;
  /** Leaves the weight out of the page Activity. */
  hide_weight?: boolean;
  hide?: NamedTopic[];
  /** What the pages of these topics are called instead. */
  names?: Partial<Record<NamedTopic, string>>;
  /** Whether everybody sees Projects and Technology, not only administrators. This protects nothing. */
  show_to_everyone?: boolean;
}

/** What is left out of the hints, wherever they are shown. */
export interface HintsConfig {
  /** The entities that tell a problem: a battery, a part, a plant or a maintenance. Never a danger. */
  leave_out?: EntityItem[];
}

/** What differs in the bar at the bottom; pages are named by their paths. */
export interface BarConfig {
  hide?: string[];
  /** The others follow in their usual order. The home page is always the first. */
  order?: string[];
  /** What the home page is called in the bar. */
  home?: string;
}

/** What a tile of the moment area shows besides a single entity; none has a dot, as ids do. */
export const MOMENT_WORDS = ["events", "tasks", "weather", "lights", "openings"] as const;
export const MOMENT_HEIGHTS = ["small", "medium", "large"] as const;
export const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export type MomentWord = (typeof MOMENT_WORDS)[number];
export type MomentItem = MomentWord | EntityItem;

/** Either tiles or cards, never both. */
export interface MomentContent {
  tiles?: MomentItem[];
  cards?: LovelaceCardConfig[];
}

/** Times are "18:00", days "12-24" (every year) or "2026-12-24" (once), all of the home. */
export type MomentWhen =
  | { type: "time"; start: string; end: string; weekdays?: (typeof WEEKDAYS)[number][] }
  | { type: "date"; from: string; to: string; start?: string; end?: string }
  | { type: "calendar"; calendar: string; search?: string; before?: number; after?: number };

export interface MomentRule extends MomentContent {
  name: string;
  icon?: string;
  when: MomentWhen;
}

/** The area that changes with time, date and calendar. */
export interface MomentConfig {
  enabled?: boolean;
  height?: (typeof MOMENT_HEIGHTS)[number];
  /** The first one that applies wins. */
  rules?: MomentRule[];
  /** When no rule applies. */
  otherwise?: MomentContent;
}

/** Only what differs from the automatic dashboard; everything is optional. */
export interface FullHouseConfig {
  type: string;
  title?: string;
  /** How the dashboard looks, see DESIGN.md. */
  style?: StyleName | "air";
  /** What is on in the style `focus`, as "r, g, b". */
  accent_color?: string;
  /** In `lamplight`, lit rooms take the primary colour of the theme instead of that of their lamps. */
  theme_color?: boolean;
  /** Own backgrounds by style, instead of the built-in ones. */
  backgrounds?: Backgrounds;
  room_order?: string[];
  rooms?: Record<string, RoomConfig>;
  /** Entity ids that are left out everywhere. */
  hide?: EntityItem[];
  topics?: TopicsConfig;
  /** No link leads to "What was found". The page stays, and so do the choices in `topics`. */
  hide_found?: boolean;
  hints?: HintsConfig;
  /**
   * Lamps by the smart switches that give them their power; each pair is one light. `false` in place
   * of the lamp: that switch and its lamp stay two, and are not suggested again.
   */
  light_pairs?: Record<string, string | false>;
  /**
   * By the id of a device. `false`: no room is assumed for it, whatever its past tells. The id of an
   * area: that room was accepted, and this page has written it into Home Assistant. It means nothing
   * once Home Assistant has another area for the device, or none.
   */
  assumed_rooms?: Record<string, string | false>;
  weather?: string;
  popups?: PopupsConfig;
  /** Further pages. */
  views?: ViewConfig[];
  bar?: BarConfig;
  moment?: MomentConfig;
}

/** The paths of the pages in `views`. */
export const viewPath = (view: ViewConfig, index: number): string =>
  view.path ?? `page-${index + 1}`;

const DEFAULT_SECTIONS: readonly BuiltInSection[] = BUILT_IN_SECTIONS;

export interface ResolvedPopup {
  title?: string;
  icon?: string;
  sections: PopupSection[];
}

/** The list with more at its end, but above the history where that comes last. */
export function beforeHistory<T>(list: T[], more: T[], sectionOf: (item: T) => PopupSection): T[] {
  const last = list.at(-1);
  return last !== undefined && sectionOf(last) === "history"
    ? [...list.slice(0, -1), ...more, last]
    : [...list, ...more];
}

/** The popup of an entity: its own configuration, else that of its domain, else the default. */
export function resolvePopup(entityId: string, popups: PopupsConfig | undefined): ResolvedPopup {
  const domain = entityId.split(".")[0] ?? "";
  const byDomain = popups?.domains?.[domain];
  const own = popups?.entities?.[entityId];
  const sections = own?.sections ?? byDomain?.sections;
  const add = own?.add ?? byDomain?.add ?? [];
  return {
    title: own?.title ?? byDomain?.title,
    icon: own?.icon ?? byDomain?.icon,
    sections: sections
      ? [...sections, ...add]
      : beforeHistory<PopupSection>([...DEFAULT_SECTIONS], add, (section) => section),
  };
}

/**
 * A page's path becomes one part of the address. Home Assistant takes what looks like a number for
 * the position of a page.
 */
const isPathSegment = (path: unknown): boolean =>
  path === undefined ||
  (typeof path === "string" && /^[a-z0-9_-]+$/i.test(path) && Number.isNaN(Number(path)));

/**
 * Whether Home Assistant shows the content of a page, together with the bar: either sections, or
 * cards in a layout that has space for more than one.
 */
function hasFittingContent(view: Record<string, unknown>): boolean {
  const { cards, sections, type, panel, strategy } = view;
  if (strategy !== undefined || panel) return false;
  if (sections !== undefined)
    return Array.isArray(sections) && cards === undefined && (type ?? "sections") === "sections";
  return Array.isArray(cards) && type !== "panel" && type !== "sections";
}

/** "r, g, b" */
export const COLOR_PATTERN = /^\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}$/;

const isColor = (value: unknown): boolean =>
  COLOR_PATTERN.test(String(value)) &&
  String(value)
    .split(",")
    .every((channel) => Number(channel) <= 255);

type Fail = (path: string, key: LocaleKey) => never;

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export const isEntityItem = (item: unknown): boolean => {
  const id = isRecord(item) ? item.entity : item;
  return typeof id === "string" && /^[a-z0-9_]+\.[a-z0-9_]+$/.test(id);
};

function checkSection(section: unknown, path: string, fail: Fail): void {
  if (typeof section === "string") {
    if (!(BUILT_IN_SECTIONS as readonly string[]).includes(section))
      fail(path, "config_section_name");
    return;
  }
  if (!isRecord(section)) return fail(path, "config_section");
  switch (section.type) {
    case "cards":
      if (!Array.isArray(section.cards)) fail(path, "config_cards");
      return;
    case "entities":
      if (!Array.isArray(section.entities) || !section.entities.every(isEntityItem))
        fail(path, "config_entities");
      return;
    case "text":
      if (typeof section.text !== "string") fail(path, "config_text");
      return;
    default:
      fail(path, "config_section_type");
  }
}

const isPersonId = (value: unknown): boolean =>
  typeof value === "string" && value.startsWith("person.") && isEntityItem(value);

const isPresenceChoice = ([person, source]: [string, unknown]): boolean =>
  isPersonId(person) && typeof source === "string" && isEntityItem(source);

const isOneOf = (allowed: readonly string[], value: unknown): boolean =>
  typeof value === "string" && allowed.includes(value);

const isFilled = (value: unknown): boolean => typeof value === "string" && value.trim() !== "";

/** The parts of `topics` with a choice for each name. */
const TOPIC_CHOICES: [string, (entry: [string, unknown]) => boolean, LocaleKey][] = [
  ["presence", isPresenceChoice, "config_presence"],
  [
    "fields",
    ([name, choice]) => isOneOf(FIELD_NAMES, name) && isOneOf(FIELD_CHOICES, choice),
    "config_fields",
  ],
  ["sources", ([, choice]) => isOneOf(SOURCE_CHOICES, choice), "config_sources"],
  ["names", ([topic, name]) => isOneOf(NAMED_TOPICS, topic) && isFilled(name), "config_names"],
  ["owners", ([, person]) => isPersonId(person), "config_owners"],
  [
    "machines",
    ([id, machine]) =>
      id.startsWith("switch.") &&
      isEntityItem(id) &&
      (machine === false || isOneOf(PLUG_MACHINES, machine)),
    "config_machines",
  ],
];

function checkTopics(topics: unknown, fail: Fail): void {
  if (topics === undefined) return;
  if (!isRecord(topics)) return fail("topics", "config_topics");
  for (const key of ["show", "used", "leave_out", "switchable", "hide"]) {
    const list = topics[key];
    if (list === undefined) continue;
    if (!Array.isArray(list)) return fail(`topics.${key}`, "config_list");
    if (key === "hide") {
      if (!list.every((name) => isOneOf(NAMED_TOPICS, name))) fail("topics.hide", "config_topic");
    } else if (!list.every(isEntityItem)) fail(`topics.${key}`, "config_entities");
  }
  for (const [key, isChoice, message] of TOPIC_CHOICES) {
    const choices = topics[key];
    if (choices === undefined) continue;
    if (!isRecord(choices) || !Object.entries(choices).every(isChoice))
      fail(`topics.${key}`, message);
  }
  for (const key of ["show_to_everyone", "hide_weight"])
    if (topics[key] !== undefined && typeof topics[key] !== "boolean")
      fail(`topics.${key}`, "config_flag");
}

function checkHints(hints: unknown, fail: Fail): void {
  if (hints === undefined) return;
  if (!isRecord(hints)) return fail("hints", "config_hints");
  const { leave_out: list } = hints;
  if (list === undefined) return;
  if (!Array.isArray(list)) return fail("hints.leave_out", "config_list");
  if (!list.every(isEntityItem)) fail("hints.leave_out", "config_entities");
}

const isLight = (id: unknown): boolean =>
  typeof id === "string" && id.startsWith("light.") && isEntityItem(id);

function checkLightPairs(pairs: unknown, fail: Fail): void {
  if (pairs === undefined) return;
  if (!isRecord(pairs)) return fail("light_pairs", "config_light_pairs");
  const entries = Object.entries(pairs);
  if (!entries.every(([id, lamp]) => isLight(id) && (lamp === false || isLight(lamp))))
    fail("light_pairs", "config_light_pairs");
  const ids = entries.flat().filter((id) => id !== false);
  if (new Set(ids).size < ids.length) fail("light_pairs", "config_light_pair_twice");
}

function checkAssumedRooms(rooms: unknown, fail: Fail): void {
  if (rooms === undefined) return;
  if (!isRecord(rooms) || !Object.values(rooms).every((it) => it === false || isFilled(it)))
    fail("assumed_rooms", "config_assumed_rooms");
}

function checkBar(bar: unknown, fail: Fail): void {
  if (bar === undefined) return;
  if (!isRecord(bar)) return fail("bar", "config_bar");
  for (const key of ["hide", "order"]) {
    const list = bar[key];
    if (list === undefined) continue;
    if (!Array.isArray(list) || !list.every((path) => typeof path === "string"))
      fail(`bar.${key}`, "config_paths");
  }
  if (bar.home !== undefined && !isFilled(bar.home)) fail("bar.home", "config_text");
}

const isClockTime = (value: unknown): boolean =>
  typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

/** "MM-DD" or "YYYY-MM-DD" of a day that exists; without a year, 29 February does. */
function isDayWithOptionalYear(value: unknown): value is string {
  if (typeof value !== "string" || !/^(\d{4}-)?\d{2}-\d{2}$/.test(value)) return false;
  const full = value.length === 5 ? `2000-${value}` : value;
  const date = new Date(`${full}T00:00:00Z`);
  // A day that does not exist is invalid or rolls over into the next month.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(full);
}

const isLead = (value: unknown): boolean => typeof value === "number" && value >= 0 && value <= 180;

function checkDateSpan(when: Record<string, unknown>, path: string, fail: Fail): void {
  const { from, to, start, end } = when;
  if (!isDayWithOptionalYear(from)) return fail(`${path}.from`, "config_date");
  if (!isDayWithOptionalYear(to)) return fail(`${path}.to`, "config_date");
  const hasYear = from.length === 10;
  if (from.length !== to.length || (hasYear && to < from)) fail(`${path}.to`, "config_date_end");
  if (start === undefined && end === undefined) return;
  if (!isClockTime(start)) fail(`${path}.start`, "config_time");
  if (!isClockTime(end)) fail(`${path}.end`, "config_time");
}

function checkWhen(when: unknown, path: string, fail: Fail): void {
  if (!isRecord(when)) return fail(path, "config_when");
  switch (when.type) {
    case "time": {
      for (const key of ["start", "end"]) {
        if (!isClockTime(when[key])) fail(`${path}.${key}`, "config_time");
      }
      const { weekdays } = when;
      if (
        weekdays !== undefined &&
        !(Array.isArray(weekdays) && weekdays.every((day) => isOneOf(WEEKDAYS, day)))
      )
        fail(`${path}.weekdays`, "config_weekdays");
      return;
    }
    case "date":
      return checkDateSpan(when, path, fail);
    case "calendar":
      if (!String(when.calendar).startsWith("calendar.") || !isEntityItem(when.calendar))
        fail(`${path}.calendar`, "config_calendar");
      if (when.search !== undefined && typeof when.search !== "string")
        fail(`${path}.search`, "config_text");
      for (const key of ["before", "after"]) {
        if (when[key] !== undefined && !isLead(when[key])) fail(`${path}.${key}`, "config_minutes");
      }
      return;
    default:
      fail(path, "config_when");
  }
}

const isMomentItem = (item: unknown): boolean => isOneOf(MOMENT_WORDS, item) || isEntityItem(item);

function checkMomentContent(content: Record<string, unknown>, path: string, fail: Fail): void {
  const { tiles, cards } = content;
  if (tiles !== undefined && cards !== undefined) fail(path, "config_moment_content");
  if (tiles !== undefined && !(Array.isArray(tiles) && tiles.every(isMomentItem)))
    fail(`${path}.tiles`, "config_moment_tiles");
  if (cards !== undefined && !Array.isArray(cards)) fail(`${path}.cards`, "config_cards");
}

function checkMomentRule(rule: unknown, path: string, fail: Fail): void {
  if (!isRecord(rule) || typeof rule.name !== "string" || !rule.name.trim())
    return fail(`${path}.name`, "config_name");
  if (rule.icon !== undefined && typeof rule.icon !== "string") fail(`${path}.icon`, "config_text");
  checkMomentContent(rule, path, fail);
  checkWhen(rule.when, `${path}.when`, fail);
}

function checkMoment(moment: unknown, fail: Fail): void {
  if (moment === undefined) return;
  if (!isRecord(moment)) return fail("moment", "config_moment");
  const { enabled, height, rules, otherwise } = moment;
  if (enabled !== undefined && typeof enabled !== "boolean") fail("moment.enabled", "config_flag");
  if (height !== undefined && !isOneOf(MOMENT_HEIGHTS, height))
    fail("moment.height", "config_height");
  if (rules !== undefined) {
    if (!Array.isArray(rules)) return fail("moment.rules", "config_list");
    rules.forEach((rule, index) => checkMomentRule(rule, `moment.rules[${index}]`, fail));
  }
  if (otherwise === undefined) return;
  if (!isRecord(otherwise)) return fail("moment.otherwise", "config_moment_content");
  checkMomentContent(otherwise, "moment.otherwise", fail);
}

/** Throws a readable error for the parts of the configuration a user writes by hand. */
export function validateConfig(
  config: FullHouseConfig,
  hass: Pick<HomeAssistant, "locale" | "language"> = {},
): void {
  const fail: Fail = (path, key) => {
    throw new Error(`Full House Dashboard: ${path} ${t(hass, key)}`);
  };
  if (config.style !== undefined && !STYLE_NAMES.includes(styleOf(config)))
    fail("style", "config_style");
  if (config.accent_color !== undefined && !isColor(config.accent_color))
    fail("accent_color", "config_color");
  const background = backgroundProblem(config.backgrounds);
  if (background)
    fail(["backgrounds", background.path].filter(Boolean).join("."), background.message);
  for (const key of ["theme_color", "hide_found"] as const) {
    if (config[key] !== undefined && typeof config[key] !== "boolean") fail(key, "config_flag");
  }
  for (const key of ["hide", "room_order", "views"] as const) {
    if (config[key] !== undefined && !Array.isArray(config[key])) fail(key, "config_list");
  }
  if (config.hide && !config.hide.every(isEntityItem)) fail("hide", "config_entities");
  checkTopics(config.topics, fail);
  checkHints(config.hints, fail);
  checkLightPairs(config.light_pairs, fail);
  checkAssumedRooms(config.assumed_rooms, fail);
  checkBar(config.bar, fail);
  checkMoment(config.moment, fail);
  for (const [areaId, room] of Object.entries(config.rooms ?? {})) {
    if (room?.color !== undefined && !COLOR_PATTERN.test(room.color))
      fail(`rooms.${areaId}.color`, "config_color");
  }
  const reserved: string[] = Object.values(TOPIC_PATHS);
  const paths = new Set([HOME_PATH]);
  (config.views ?? []).forEach((view: unknown, index) => {
    const path = `views[${index}]`;
    if (!isRecord(view) || typeof view.title !== "string" || !view.title.trim())
      return fail(path, "config_view");
    if (!hasFittingContent(view)) return fail(path, "config_view_content");
    if (!isPathSegment(view.path ?? undefined)) fail(`${path}.path`, "config_view_segment");
    const own = viewPath(view as unknown as ViewConfig, index);
    if (own.startsWith(roomPath("")) || reserved.includes(own))
      fail(`${path}.path`, "config_view_reserved");
    if (paths.has(own)) fail(`${path}.path`, "config_view_path");
    paths.add(own);
  });
  for (const scope of ["domains", "entities"] as const) {
    for (const [id, popup] of Object.entries(config.popups?.[scope] ?? {})) {
      for (const key of ["sections", "add"] as const) {
        const list: unknown = popup?.[key];
        if (list === undefined) continue;
        const path = `popups.${scope}.${id}.${key}`;
        if (!Array.isArray(list)) return fail(path, "config_list");
        list.forEach((section, index) => checkSection(section, `${path}[${index}]`, fail));
      }
    }
  }
}
