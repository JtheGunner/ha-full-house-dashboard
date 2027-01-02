import { COLOR_PATTERN, isEntityItem, isRecord } from "./config";
import { t, type LocaleKey } from "./i18n";
import { shownState, type WithPairs } from "./light-pairs";
import { writtenState } from "./state";
import type { HomeAssistant } from "./types";

export type OptionKind =
  "text" | "flag" | "entity" | "entities" | "devices" | "color" | "areas" | "action" | "buttons";

/** A list whose items are all among these. */
type ListRule = { listOf: readonly string[] };

/** YAML allows a colour as a list, too. */
export const colorText = (color: string | number[] | undefined): string | undefined =>
  Array.isArray(color) ? color.join(", ") : color;

const isAbsent = (value: unknown): boolean => value === undefined || value === null;

const isText = (value: unknown): boolean => typeof value === "string";

const isEntityId = (value: unknown): boolean => isText(value) && isEntityItem(value);

const isListOf = (value: unknown, isItem: (item: unknown) => boolean): boolean =>
  Array.isArray(value) && value.every(isItem);

const isColor = (value: unknown): boolean => {
  if (Array.isArray(value) && !value.every((channel) => typeof channel === "number")) return false;
  const text = colorText(value as string | number[]);
  return typeof text === "string" && COLOR_PATTERN.test(text);
};

const isAction = (value: unknown): boolean => isRecord(value) && isText(value.action);

/** An id, or an entry that may name itself. */
const isDevice = (value: unknown): boolean =>
  isEntityItem(value) &&
  (!isRecord(value) || [value.name, value.icon].every((text) => isAbsent(text) || isText(text)));

/** An id, or an entry that may have an icon and an action. */
const isButton = (value: unknown): boolean =>
  isEntityItem(value) &&
  (!isRecord(value) ||
    ((isAbsent(value.icon) || isText(value.icon)) &&
      (isAbsent(value.tap_action) || isAction(value.tap_action))));

const KINDS: Record<OptionKind, { isValid: (value: unknown) => boolean; reason: LocaleKey }> = {
  text: { isValid: isText, reason: "config_text" },
  flag: { isValid: (value) => typeof value === "boolean", reason: "config_flag" },
  entity: { isValid: isEntityId, reason: "config_entity" },
  entities: { isValid: (value) => isListOf(value, isEntityItem), reason: "config_entities" },
  devices: { isValid: (value) => isListOf(value, isDevice), reason: "config_entities" },
  color: { isValid: isColor, reason: "config_color" },
  areas: { isValid: (value) => isListOf(value, isText), reason: "config_areas" },
  action: { isValid: isAction, reason: "config_action" },
  buttons: { isValid: (value) => isListOf(value, isButton), reason: "config_buttons" },
};

// setConfig runs before the card knows the user, so only the page tells the language.
const fail = (option: string, reason: LocaleKey, detail = ""): never => {
  const page = { language: document.documentElement.lang };
  throw new Error(`Full House: ${option} ${t(page, reason)}${detail}`);
};

/** For what a card cannot do without; `checkOptions` passes over absent options. */
export function requireOption(config: object, option: string, known?: readonly string[]): void {
  const value = (config as Record<string, unknown>)[option];
  const isKnown = !known || known.includes(value as string);
  if (isAbsent(value) || !isKnown) fail(option, "config_required");
}

/** Throws "Full House: <option> <reason>" in the language of the page. */
export function checkOptions(config: object, rules: Record<string, OptionKind | ListRule>): void {
  const values = config as Record<string, unknown>;
  for (const [option, rule] of Object.entries(rules)) {
    const value = values[option];
    if (isAbsent(value)) continue;
    if (typeof rule === "string") {
      const { isValid, reason } = KINDS[rule];
      if (!isValid(value)) fail(option, reason);
    } else if (!isListOf(value, (item) => (rule.listOf as readonly unknown[]).includes(item))) {
      fail(option, "config_list_of", ` ${rule.listOf.join(", ")}`);
    }
  }
}

/**
 * The state of an entity, or one of its attributes, as Home Assistant writes it. Both ids of a lamp
 * with a switch say what their light does.
 */
export function valueText(
  hass: HomeAssistant,
  home: WithPairs,
  entityId: string,
  attribute?: string,
): string {
  const state = shownState(hass, home, entityId);
  if (!state) return "–";
  if (!attribute && state.state === "on" && state.lamp?.is === "away")
    return t(hass, "lamp_not_reachable");
  if (!attribute) return writtenState(hass, state);
  const value = state.attributes[attribute];
  if (value === undefined || value === null) return "–";
  return hass.formatEntityAttributeValue?.(state, attribute) ?? String(value);
}
