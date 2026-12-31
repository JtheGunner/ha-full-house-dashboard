import { deviceColor } from "../../core/accent";
import { colorText } from "../../core/card-options";
import { parseColor } from "../../core/color";
import { entityIdOf, isEntityItem, type EntityItem, type FullHouseConfig } from "../../core/config";
import { areaOfMachine, machinesOf } from "../../core/discovery/discovery";
import { areaName, areasInOrder, roomOf, type Home } from "../../core/home-model";
import { t, type LocaleKey } from "../../core/i18n";
import { shownState } from "../../core/light-pairs";
import { isPlain, modeOf } from "../../core/tokens";
import type { HomeAssistant } from "../../core/types";
import { discoveryFor } from "../base-card";
import { HOME_CHIPS, ROOM_CHIPS, type ChipName } from "../header-card";
import { automaticButtons } from "../room-card";
import type { EditorAction, CardDescription, CardField } from "./card-editor";
import { cleanEntries, type Values } from "./clean";

/** A room is not one device, so its tile has nothing to toggle. */
const ROOM_ACTIONS = ["more-info", "navigate", "url", "perform-action", "assist", "none"];
const DEVICE_ACTIONS = ["toggle", ...ROOM_ACTIONS];

const CHIP_LABELS: Record<ChipName, LocaleKey> = {
  weather: "weather",
  hints: "chip_hints",
  problems: "chip_problems",
  lights: "lights",
  openings: "chip_openings",
  device: "chip_device",
  batteries: "chip_batteries",
  temperature: "chip_temperature",
  humidity: "chip_humidity",
  presence: "chip_presence",
  all_good: "all_good",
  people: "chip_people",
  dark_mode: "chip_dark_mode",
};

const flag = (name: string, label: LocaleKey, helper?: LocaleKey): CardField => ({
  name,
  label,
  helper,
  selector: { boolean: {} },
});

const rooms = (home: Home): { value: string; label: string }[] =>
  home.rooms.map(({ id, name }) => ({ value: id, label: name }));

/** An entity, and one of its attributes once there is an entity. */
const valueFields = (
  config: Values,
  entity: string,
  attribute: string,
  label: LocaleKey,
  helper: LocaleKey,
): CardField[] => {
  const field: CardField = { name: entity, label, helper, selector: { entity: {} } };
  if (!config[entity]) return [field];
  return [
    field,
    {
      name: attribute,
      label: "attribute",
      helper: "attribute_note",
      selector: { attribute: {} },
      context: { filter_entity: entity },
    },
  ];
};

/** A list of devices. Home Assistant takes the texts of its fields from the selector itself. */
const deviceList = (
  hass: HomeAssistant,
  fields: Record<string, { label: LocaleKey; helper?: LocaleKey; selector: object }>,
): object => ({
  object: {
    multiple: true,
    label_field: "entity",
    fields: {
      entity: { label: t(hass, "entity"), selector: { entity: {} }, required: true },
      ...Object.fromEntries(
        Object.entries(fields).map(([name, { label, helper, selector }]) => [
          name,
          { label: t(hass, label), description: helper && t(hass, helper), selector },
        ]),
      ),
    },
  },
});

/** The field of a list shows entries only, so a plain id becomes one. */
const listToForm = (config: Values, name: string): Values => {
  const list = config[name];
  if (!Array.isArray(list)) return config;
  const entries = list.map((item: unknown) => (typeof item === "string" ? { entity: item } : item));
  return { ...config, [name]: entries };
};

/**
 * Home Assistant's colour field works with a list and cannot be emptied. Without a colour it would
 * be black, so it shows the automatic one.
 */
const colorToForm = (config: Values, automatic: string | undefined): Values => {
  const text = colorText((config.color ?? automatic) as string | number[] | undefined);
  return { ...config, color: typeof text === "string" ? parseColor(text) : undefined };
};
const colorFromForm = (changed: Values): Values =>
  "color" in changed
    ? { ...changed, color: colorText(changed.color as number[] | undefined) }
    : changed;
const colorActions = (config: Values): EditorAction[] =>
  config.color
    ? [
        {
          label: "automatic_color",
          icon: "mdi:palette-outline",
          change: { color: undefined },
        },
      ]
    : [];

/** Home Assistant's own field clears such an attribute, too, but the dialog brings it back. */
const withoutLostAttribute = (
  hass: HomeAssistant,
  changed: Values,
  config: Values,
  part: "value" | "subtitle",
): Values => {
  const [entity, attribute] = [`${part}_entity`, `${part}_attribute`];
  if (!(entity in changed)) return changed;
  const attributes = hass.states[String(changed[entity])]?.attributes ?? {};
  return String(config[attribute]) in attributes ? changed : { ...changed, [attribute]: undefined };
};

function buttonActions(hass: HomeAssistant, config: Values, home: Home): EditorAction[] {
  if (Array.isArray(config.buttons) && config.buttons.length > 0)
    return [{ label: "buttons_automatic", icon: "mdi:restore", change: { buttons: undefined } }];
  const room = home.rooms.find(({ id }) => id === config.room);
  if (!room) return [];
  // A tile with own buttons has no fixed place for the presence, so it would be lost.
  const presence = room.presence.slice(0, 1).map((entity) => ({ entity }));
  const buttons = [...automaticButtons(hass, room, config.wide === true), ...presence];
  if (buttons.length === 0) return [];
  return [{ label: "buttons_take_over", icon: "mdi:playlist-edit", change: { buttons } }];
}

const room: CardDescription = {
  fields: (hass, config, home) => [
    {
      name: "room",
      label: "room",
      helper: "room_note",
      selector: { select: { mode: "dropdown", options: rooms(home) } },
      required: true,
    },
    flag("wide", "wide"),
    { name: "name", label: "name", helper: "as_room", selector: { text: {} } },
    { name: "icon", label: "icon", helper: "as_room", selector: { icon: {} } },
    { name: "color", label: "room_color", helper: "room_color_note", selector: { color_rgb: {} } },
    { name: "subtitle", label: "subtitle", helper: "subtitle_note", selector: { text: {} } },
    ...valueFields(
      config,
      "subtitle_entity",
      "subtitle_attribute",
      "subtitle_entity",
      "subtitle_entity_note",
    ),
    flag("hide_subtitle", "hide_subtitle"),
    ...valueFields(config, "value_entity", "value_attribute", "value_entity", "value_note"),
    flag("hide_value", "hide_value"),
    {
      name: "buttons",
      label: "buttons",
      selector: deviceList(hass, {
        icon: { label: "icon", helper: "as_device", selector: { icon: {} } },
        tap_action: {
          label: "tap",
          helper: "tap_button_note",
          selector: { ui_action: { actions: DEVICE_ACTIONS } },
        },
      }),
    },
    flag("hide_buttons", "hide_buttons"),
    {
      name: "tap_action",
      label: "tap",
      helper: "tap_room_note",
      selector: { ui_action: { actions: ROOM_ACTIONS } },
    },
  ],
  toForm: (_hass, config, home) =>
    colorToForm(
      listToForm(config, "buttons"),
      home.rooms.find(({ id }) => id === config.room)?.color,
    ),
  fromForm: (hass, changed, config) => {
    const withValue = withoutLostAttribute(hass, colorFromForm(changed), config, "value");
    return withoutLostAttribute(hass, withValue, config, "subtitle");
  },
  actions: (hass, config, home) => [...buttonActions(hass, config, home), ...colorActions(config)],
};

const entity: CardDescription = {
  fields: () => [
    { name: "entity", label: "entity", selector: { entity: {} }, required: true },
    { name: "name", label: "name", helper: "device_name_note", selector: { text: {} } },
    flag("full_name", "full_name", "full_name_note"),
    { name: "icon", label: "icon", helper: "as_device", selector: { icon: {} } },
    { name: "color", label: "color", helper: "device_color_note", selector: { color_rgb: {} } },
    flag("hide_control", "hide_control", "hide_control_note"),
    {
      name: "tap_action",
      label: "tap",
      helper: "tap_device_note",
      selector: { ui_action: { actions: DEVICE_ACTIONS, default_action: "more-info" } },
    },
  ],
  toForm: (hass, config, home, style) => {
    const id = String(config.entity);
    // A style with a single colour has no colours of devices.
    const shown = isPlain(style) ? "lamplight" : style;
    const state = shownState(hass, home, id);
    const color = deviceColor(state, shown, modeOf(hass), roomOf(hass, home, id));
    return colorToForm(config, color);
  },
  fromForm: (_hass, changed) => colorFromForm(changed),
  actions: (_hass, config) => colorActions(config),
};

const isOnlyEntity = (entry: unknown): entry is { entity: string } =>
  typeof entry === "object" && entry !== null && Object.keys(entry).join() === "entity";

/** Devices that were chosen win over the robots, see the card. */
const hasRobots = ({ robots, entities }: Values): boolean => robots === true && !entities;

const devices: CardDescription = {
  fields: (hass, config) => [
    {
      name: "entities",
      label: "devices",
      selector: deviceList(hass, {
        name: { label: "name", helper: "device_name_note", selector: { text: {} } },
        icon: { label: "icon", helper: "as_device", selector: { icon: {} } },
      }),
      required: !hasRobots(config),
    },
    flag("robots", "robots", "robots_note"),
    flag("full_name", "full_name", "full_name_note"),
  ],
  toForm: (_hass, config) => ({ ...listToForm(config, "entities"), robots: hasRobots(config) }),
  // Only one of the two applies, so choosing one gives up the other where it can be seen.
  fromForm: (_hass, changed, config) => {
    if ("robots" in changed)
      return { ...changed, entities: changed.robots ? undefined : (config.entities ?? []) };
    if (!("entities" in changed)) return changed;
    const entries = Array.isArray(changed.entities) ? cleanEntries(changed.entities) : [];
    if (entries.length === 0 && hasRobots(config)) return { ...changed, entities: undefined };
    return {
      ...changed,
      robots: undefined,
      entities: entries.map((entry) => (isOnlyEntity(entry) ? entry.entity : entry)),
    };
  },
};

const excluded = ({ exclude }: Values): EntityItem[] =>
  Array.isArray(exclude) ? exclude.filter(isEntityItem) : [];

/** The rooms, and the areas that have only a machine, which "Active now" lists as well. */
function areasWithDevices(
  hass: HomeAssistant,
  home: Home,
  dashboard: FullHouseConfig,
): { value: string; label: string }[] {
  const known = new Set([
    ...home.rooms.map(({ id }) => id),
    ...machinesOf(discoveryFor(hass, dashboard)).map(areaOfMachine),
  ]);
  return areasInOrder(hass, dashboard)
    .filter(({ area_id }) => known.has(area_id))
    .map((area) => ({ value: area.area_id, label: areaName(dashboard, area) }));
}

const active: CardDescription = {
  fields: (hass, _config, home, dashboard) => [
    {
      name: "areas",
      label: "rooms",
      helper: "areas_note",
      selector: {
        select: {
          mode: "dropdown",
          multiple: true,
          options: areasWithDevices(hass, home, dashboard),
        },
      },
    },
    {
      name: "exclude",
      label: "exclude",
      selector: { entity: { multiple: true } },
    },
    flag("row", "active_row", "active_row_note"),
  ],
  toForm: (_hass, config) => ({ ...config, exclude: excluded(config).map(entityIdOf) }),
  fromForm: (_hass, changed, config) => {
    if (!Array.isArray(changed.exclude)) return changed;
    // The field knows ids only; an entry with more than that stays as it is.
    const entries = new Map(excluded(config).map((entry) => [entityIdOf(entry), entry]));
    return {
      ...changed,
      exclude: changed.exclude.map((id: string) => entries.get(id) ?? id),
    };
  },
};

const header: CardDescription = {
  fields: (hass, config, home) => {
    const isOfRoom = Boolean(config.room);
    const parts: ChipName[] = [...(isOfRoom ? ROOM_CHIPS : HOME_CHIPS), "dark_mode"];
    const options = parts.map((value) => ({ value, label: t(hass, CHIP_LABELS[value]) }));
    return [
      {
        name: "room",
        label: "room",
        helper: "header_room_note",
        selector: { select: { mode: "dropdown", options: rooms(home) } },
      },
      {
        name: "title",
        label: "title",
        helper: isOfRoom ? "as_room" : "greeting_note",
        selector: { text: {} },
      },
      // Only the header of the home has a date.
      ...(isOfRoom ? [] : [flag("hide_date", "hide_date")]),
      ...(isOfRoom || config.hide_date
        ? []
        : [flag("next_event", "next_event", "next_event_note")]),
      {
        name: "hide_chips",
        label: "hide",
        helper: "hide_chips_note",
        selector: { select: { mode: "list", multiple: true, options } },
      },
    ];
  },
};

const heading: CardDescription = {
  fields: () => [
    { name: "heading", label: "heading", selector: { text: {} }, required: true },
    { name: "icon", label: "icon", selector: { icon: {} } },
  ],
};

const hints: CardDescription = { note: "hints_card_note", fields: () => [] };

export const DESCRIPTIONS: Record<
  "room" | "entity" | "devices" | "active" | "header" | "heading" | "hints",
  CardDescription
> = { room, entity, devices, active, header, heading, hints };
