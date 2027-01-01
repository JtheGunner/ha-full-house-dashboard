import { isRecord } from "../../core/config";

export type Values = Record<string, unknown>;

/** The options of all cards. Other keys belong to Home Assistant or to the user and stay as they are. */
const OPTIONS = new Set([
  "areas",
  "buttons",
  "color",
  "entities",
  "entity",
  "exclude",
  "full_name",
  "heading",
  "hide_buttons",
  "hide_chips",
  "hide_control",
  "hide_date",
  "hide_subtitle",
  "hide_value",
  "icon",
  "machines",
  "name",
  "next_event",
  "robots",
  "room",
  "row",
  "subtitle",
  "subtitle_attribute",
  "subtitle_entity",
  "tap_action",
  "title",
  "value_attribute",
  "value_entity",
  "wide",
]);

const ENTRY_OPTIONS = new Set(["entity", "name", "icon", "tap_action"]);

/** The lists whose entries have options of their own. */
const LISTS = ["buttons", "entities"];

const saysNothing = (value: unknown): boolean =>
  value === undefined ||
  value === null ||
  value === false ||
  (typeof value === "string" && value.trim() === "") ||
  (Array.isArray(value) && value.length === 0);

const withoutEmpty = (values: Values, options: Set<string>): Values =>
  Object.fromEntries(
    Object.entries(values).filter(([name, value]) => !options.has(name) || !saysNothing(value)),
  );

/** The entries of a list without what is empty, and without those that name no entity. */
export const cleanEntries = (entries: unknown[]): unknown[] =>
  entries
    .map((entry) => (isRecord(entry) ? withoutEmpty(entry, ENTRY_OPTIONS) : entry))
    .filter((entry) => !saysNothing(isRecord(entry) ? entry.entity : entry));

/** Only what differs from the automatic result is worth storing. */
export function cleanConfig(config: Values): Values {
  const lists = LISTS.filter((name) => Array.isArray(config[name])).map((name) => [
    name,
    cleanEntries(config[name] as unknown[]),
  ]);
  return withoutEmpty({ ...config, ...Object.fromEntries(lists) }, OPTIONS);
}
