/** What the pages of fields of life have in common: Projects, Technology, what is good to know. */
import { relative } from "../ago";
import type { FullHouseConfig, NamedTopic, PageField } from "../config";
import { NOTE_FIELDS } from "../discovery/notes";
import type { FieldTopic, Origin } from "../discovery/field-topics";
import { integrationName } from "../found/rest";
import { languageOf, t } from "../i18n";
import { nameOfDevice, nameOnDevice } from "../names";
import { domainOf, isUnavailable, reportedState, stateText } from "../state";
import type { HomeAssistant } from "../types";
import type { Line } from "./household";

export const FIELD_TOPIC_ICONS: Record<FieldTopic, string> = {
  projects: "mdi:source-branch",
  technology: "mdi:server-network",
  projects_technology: "mdi:server-network",
  good_to_know: "mdi:information-outline",
};
export const FIELD_TOPICS = Object.keys(FIELD_TOPIC_ICONS) as FieldTopic[];

export const isFieldTopic = (topic: unknown): topic is FieldTopic =>
  typeof topic === "string" && Object.hasOwn(FIELD_TOPIC_ICONS, topic);

/** The fields that a page is about. */
const FIELDS_OF: Record<FieldTopic, PageField[]> = {
  projects: ["development"],
  technology: ["technology"],
  projects_technology: ["development", "technology"],
  good_to_know: [...NOTE_FIELDS],
};
export const fieldsOf = (topic: FieldTopic): PageField[] => FIELDS_OF[topic];

export const nameOfPageField = (
  hass: HomeAssistant,
  { topics }: FullHouseConfig,
  name: NamedTopic,
): string => topics?.names?.[name]?.trim() || t(hass, `field_${name}`);

export function nameOfFieldTopic(
  hass: HomeAssistant,
  config: FullHouseConfig,
  topic: FieldTopic,
): string {
  const fields = fieldsOf(topic);
  // Three names would not fit, and each stands above its own part of the page.
  if (topic === "good_to_know") return t(hass, "topic_good_to_know");
  if (fields.length > 1 && !fields.some((name) => config.topics?.names?.[name]))
    return t(hass, "topic_projects_technology");
  const names = fields.map((name) => nameOfPageField(hass, config, name));
  return new Intl.ListFormat(languageOf(hass)).format(names);
}

/**
 * Prices and the air outside concern everybody, servers only those who look after them. This keeps
 * the dashboard of others tidy. It protects nothing.
 */
export const maySeeField = (
  hass: HomeAssistant,
  { topics }: FullHouseConfig,
  name: PageField,
): boolean =>
  NOTE_FIELDS.some((field) => field === name) ||
  topics?.show_to_everyone === true ||
  hass.user?.is_admin === true;

export const maySeeFieldTopic = (
  hass: HomeAssistant,
  config: FullHouseConfig,
  topic: FieldTopic,
): boolean => fieldsOf(topic).every((name) => maySeeField(hass, config, name));

/** A line of these pages. */
export interface FieldLine extends Line {
  /** What is wrong, for the tile, which adds the name. */
  need?: string;
  /** What is meant then, if not `name`. */
  about?: string;
  /** What the line is about, if not `entity`, so that it keeps its place while that changes. */
  key?: string;
  /**
   * What is so once the line no longer needs the user: `done`, `silent` where nobody knows, or
   * `running`. Without it, the line is done when what a tap opens has a state.
   */
  after?: (hass: HomeAssistant) => "done" | "silent" | "running";
  /**
   * What a tap opens, if not `entity`: one value, or the values of a device, the most important
   * first. Those of several devices stand for one device each. Nothing for a whole integration.
   */
  opens?: string | string[] | false;
}

/** A large number with what it counts. */
export interface Figure {
  value: string;
  label: string;
}

const DAY = 86_400_000;

const days = new Map<string, Intl.DateTimeFormat>();

/** How many midnights at home lie between. */
function daysBetween(hass: HomeAssistant, date: Date, now: Date): number {
  const timeZone = hass.config?.time_zone;
  const key = timeZone ?? "";
  const format = days.get(key) ?? new Intl.DateTimeFormat("en-CA", { timeZone });
  days.set(key, format);
  const numberOf = (time: Date): number => Date.parse(format.format(time)) / DAY;
  return Math.max(0, Math.round(numberOf(now) - numberOf(date)));
}

/** Such as "today", "yesterday" or "3 days ago". */
export function dayText(hass: HomeAssistant, date: Date, now: Date): string {
  const count = daysBetween(hass, date, now);
  return count < 60
    ? relative(hass, count, "day")
    : relative(hass, Math.round(count / 30), "month");
}

/** What an entity says: a time as the day it was. */
function valueText(hass: HomeAssistant, id: string): string {
  const state = hass.states[id];
  const date = state?.attributes.device_class === "timestamp" ? new Date(state.state) : undefined;
  return date && !Number.isNaN(date.getTime())
    ? dayText(hass, date, new Date())
    : stateText(hass, state);
}

/** The values of a device on one line. Of several, each has its name, and what is unknown none. */
export function valuesText(hass: HomeAssistant, ids: string[]): string {
  const known = ids.filter((id) => reportedState(hass, id) !== undefined);
  const told = known.length > 0 ? known : ids.slice(0, 1);
  return told
    .map((id) => {
      const text = valueText(hass, id);
      // A switch alone would read as if the whole device was off.
      const isNamed = told.length > 1 || domainOf(id) === "switch";
      return isNamed ? `${nameOnDevice(hass, id)}: ${text}` : text;
    })
    .join(" · ");
}

export const isSilent = (hass: HomeAssistant, { probes }: Origin): boolean =>
  probes.every((id) => isUnavailable(hass.states[id]));

/** What stands for the integrations that say nothing at all, each of which is one line. */
export const silentIds = (hass: HomeAssistant, origins: Origin[]): ReadonlySet<string> =>
  new Set(origins.filter((origin) => isSilent(hass, origin)).flatMap(({ probes }) => probes));

/** One line for everything that an integration no longer tells. */
export const silentLines = (hass: HomeAssistant, origins: Origin[]): FieldLine[] =>
  origins
    .filter((origin) => isSilent(hass, origin))
    .map(({ platform, thing, probes: [entity] }) => ({
      entity: entity!,
      name: thing ? nameOfDevice(hass, entity!) : integrationName(hass, platform),
      // Not since when: with every start of Home Assistant, a state begins anew.
      text: t(hass, "device_not_reachable"),
      need: t(hass, "device_not_reachable"),
      icon: "mdi:lan-disconnect",
      isWarning: true,
      // Any answer ends the silence, also where this entity still has none.
      after: () => "done" as const,
      ...(!thing && { opens: false as const }),
    }));
