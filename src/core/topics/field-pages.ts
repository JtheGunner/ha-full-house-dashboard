/** What the pages Projects and Technology have in common. */
import type { FullHouseConfig, NamedTopic, PageField } from "../config";
import type { FieldTopic, Origin } from "../discovery/field-topics";
import { integrationName } from "../found/rest";
import { languageOf, t } from "../i18n";
import { nameOfDevice } from "../names";
import { isUnavailable } from "../state";
import type { HomeAssistant } from "../types";
import type { Line } from "./household";

export const FIELD_TOPIC_ICONS: Record<FieldTopic, string> = {
  projects: "mdi:source-branch",
  technology: "mdi:server-network",
  projects_technology: "mdi:server-network",
};
export const FIELD_TOPICS = Object.keys(FIELD_TOPIC_ICONS) as FieldTopic[];

export const isFieldTopic = (topic: unknown): topic is FieldTopic =>
  typeof topic === "string" && Object.hasOwn(FIELD_TOPIC_ICONS, topic);

/** The fields that a page is about. */
export const fieldsOf = (topic: FieldTopic): PageField[] =>
  topic === "projects"
    ? ["development"]
    : topic === "technology"
      ? ["technology"]
      : ["development", "technology"];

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
  if (fields.length > 1 && !fields.some((name) => config.topics?.names?.[name]))
    return t(hass, "topic_projects_technology");
  const names = fields.map((name) => nameOfPageField(hass, config, name));
  return new Intl.ListFormat(languageOf(hass)).format(names);
}

/** This keeps the dashboard of others tidy. It protects nothing. */
export const maySeeFieldTopics = (hass: HomeAssistant, { topics }: FullHouseConfig): boolean =>
  topics?.show_to_everyone === true || hass.user?.is_admin === true;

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
  /** What a tap opens, if not `entity`; nothing for a whole integration. */
  opens?: string | string[] | false;
}

/** A large number with what it counts. */
export interface Figure {
  value: string;
  label: string;
}

/** Domains that only tell something. */
const READ_ONLY = ["sensor", "binary_sensor", "event", "image", "device_tracker"];

/**
 * Whether a device has anything to press or to set. The popup of the dashboard would offer that,
 * and a slip on a server costs too much, so such a device opens the details of Home Assistant.
 */
export const hasControls = (hass: HomeAssistant, entityId: string): boolean => {
  const device = hass.entities[entityId]?.device_id;
  return (
    device !== undefined &&
    device !== null &&
    Object.values(hass.entities).some(
      ({ entity_id, device_id }) =>
        device_id === device && !READ_ONLY.includes(entity_id.split(".")[0]!),
    )
  );
};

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

const relatives = new Map<string, Intl.RelativeTimeFormat>();

function relative(hass: HomeAssistant, value: number, unit: Intl.RelativeTimeFormatUnit): string {
  const language = languageOf(hass);
  const format =
    relatives.get(language) ?? new Intl.RelativeTimeFormat(language, { numeric: "auto" });
  relatives.set(language, format);
  return format.format(-value, unit);
}

/** Such as "today", "yesterday" or "3 days ago". */
export function dayText(hass: HomeAssistant, date: Date, now: Date): string {
  const count = daysBetween(hass, date, now);
  return count < 60
    ? relative(hass, count, "day")
    : relative(hass, Math.round(count / 30), "month");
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
