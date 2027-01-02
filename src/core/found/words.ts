import type { FullHouseConfig } from "../config";
import type { AbilityName, Question } from "../discovery/abilities";
import type { FieldName } from "../discovery/meanings";
import { MAX_PER_INTEGRATION, type Rated, type Reason } from "../discovery/rating";
import { languageOf, t, type LocaleKey } from "../i18n";
import { nameOfTopic } from "../page-names";
import type { HomeAssistant } from "../types";

/** Why something is not shown. */
export type LeftReason =
  | Extract<
      Reason,
      "left_out" | "too_many" | "only_counts" | "device_schedule" | "mirror" | "service"
    >
  | "default_list"
  | "today_gone";

const ABILITIES: Record<AbilityName, { text: LocaleKey; things: LocaleKey; icon: string }> = {
  program: { text: "found_program", things: "found_programs", icon: "mdi:washing-machine" },
  cleans: { text: "found_cleans", things: "found_cleaners", icon: "mdi:robot-vacuum" },
  wears: { text: "found_wears", things: "found_worn", icon: "mdi:progress-wrench" },
  opens: { text: "found_opens", things: "found_openings", icon: "mdi:door" },
  guards: { text: "found_guards", things: "found_alarms", icon: "mdi:shield-home-outline" },
  danger: { text: "found_danger", things: "found_detectors", icon: "mdi:alert-outline" },
  care: { text: "found_care", things: "found_plants", icon: "mdi:flower-outline" },
  events: { text: "found_events", things: "found_calendars", icon: "mdi:calendar-outline" },
  tasks: { text: "found_tasks", things: "found_lists", icon: "mdi:format-list-checks" },
  collection: {
    text: "waste_collection",
    things: "found_collections",
    icon: "mdi:trash-can-outline",
  },
  departure: { text: "departures", things: "found_departures", icon: "mdi:bus-clock" },
  person: { text: "found_person", things: "found_people", icon: "mdi:account-outline" },
};

const REASONS: Record<LeftReason, LocaleKey> = {
  left_out: "found_by_user",
  too_many: "found_too_many",
  only_counts: "found_only_counts",
  device_schedule: "found_schedule",
  mirror: "found_mirror",
  service: "found_service",
  default_list: "found_default_list",
  today_gone: "found_today_gone",
};

/** What a doubt leaves open, and what several of them are together. */
export const QUESTIONS: Record<Question, { text: LocaleKey; things: LocaleKey }> = {
  left_or_used: { text: "found_ask_level", things: "found_parts" },
  part_of_building: { text: "found_ask_building", things: "found_contacts" },
  is_program: { text: "found_ask_program", things: "found_devices" },
};

export const THINGS = Object.fromEntries(
  Object.entries(ABILITIES).map(([ability, { things }]) => [ability, things]),
) as Record<AbilityName, LocaleKey>;
export const PART_THINGS: LocaleKey = "found_parts";
export const SOCKET_ICON = "mdi:power-socket-eu";

/** The fields of life. */
export const FIELDS: Record<FieldName, { name: LocaleKey; icon: string }> = {
  activity: { name: "field_activity", icon: "mdi:walk" },
  health: { name: "field_health", icon: "mdi:heart-outline" },
  technology: { name: "field_technology", icon: "mdi:lan" },
  development: { name: "field_development", icon: "mdi:source-branch" },
  energy: { name: "field_energy", icon: "mdi:lightning-bolt-outline" },
  media: { name: "field_media", icon: "mdi:play-circle-outline" },
  environment: { name: "field_environment", icon: "mdi:leaf" },
};
export const SOURCE_ICON = "mdi:gauge";
export const BROWSER_ICON = "mdi:monitor";

/** What something without a field measures, by its class. */
const CLASSES: Record<string, LocaleKey> = {
  volume_storage: "class_volume_storage",
  volume: "class_volume",
  volume_flow_rate: "class_volume_flow_rate",
  water: "class_water",
  gas: "class_gas",
  monetary: "class_monetary",
  ph: "class_ph",
  precipitation: "class_precipitation",
  pressure: "class_pressure",
};

export function measuresText(hass: HomeAssistant, classes: string[]): string {
  const names = classes.flatMap((name) => CLASSES[name] ?? []).map((key) => t(hass, key));
  const list = new Intl.ListFormat(languageOf(hass), { type: "conjunction" });
  return t(hass, "found_measures", { what: list.format(names) });
}

const isMower = (entityId = ""): boolean => entityId.startsWith("lawn_mower.");

/** The same whatever the state is, because no state draws the page. */
export const abilityIcon = (ability: AbilityName, entityId?: string): string =>
  isMower(entityId) ? "mdi:robot-mower-outline" : ABILITIES[ability].icon;

export const abilityText = (hass: HomeAssistant, { ability, entities }: Rated): string =>
  t(hass, isMower(entities[0]) ? "found_mows" : ABILITIES[ability].text);

export const reasonText = (
  hass: HomeAssistant,
  config: FullHouseConfig,
  reason: LeftReason,
): string =>
  t(hass, REASONS[reason], {
    count: MAX_PER_INTEGRATION,
    today: nameOfTopic(hass, config, "today"),
  });

const MAX_NAMES = 4;

/** The first names of a list, and how many more there are. */
export function firstOf(hass: HomeAssistant, names: string[], more: LocaleKey): string {
  const first = names.slice(0, MAX_NAMES).join(", ");
  const count = names.length - MAX_NAMES;
  return count > 0 ? t(hass, more, { first, count }) : first;
}
