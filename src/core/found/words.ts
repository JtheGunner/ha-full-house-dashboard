import type { AbilityName, Question } from "../discovery/abilities";
import { MAX_PER_INTEGRATION, type Rated, type Reason } from "../discovery/rating";
import { t, type LocaleKey } from "../i18n";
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
  person: { text: "found_person", things: "people", icon: "mdi:account-outline" },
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
  is_program: { text: "found_ask_program", things: "devices" },
};

export const THINGS = Object.fromEntries(
  Object.entries(ABILITIES).map(([ability, { things }]) => [ability, things]),
) as Record<AbilityName, LocaleKey>;
export const PART_THINGS: LocaleKey = "found_parts";
export const SOCKET_ICON = "mdi:power-socket-eu";

const isMower = (entityId = ""): boolean => entityId.startsWith("lawn_mower.");

/** The same whatever the state is, because no state draws the page. */
export const abilityIcon = (ability: AbilityName, entityId?: string): string =>
  isMower(entityId) ? "mdi:robot-mower-outline" : ABILITIES[ability].icon;

export const abilityText = (hass: HomeAssistant, { ability, entities }: Rated): string =>
  t(hass, isMower(entities[0]) ? "found_mows" : ABILITIES[ability].text);

export const reasonText = (hass: HomeAssistant, reason: LeftReason): string =>
  t(hass, REASONS[reason]).replaceAll("{count}", String(MAX_PER_INTEGRATION));
