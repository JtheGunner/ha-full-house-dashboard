import {
  entityIdSet,
  WEEKDAYS,
  type FullHouseConfig,
  type MomentConfig,
  type MomentContent,
  type MomentItem,
  type MomentRule,
  type MomentWhen,
  type MomentWord,
} from "../config";
import type { Discovery } from "../discovery/discovery";
import type { Rated } from "../discovery/rating";
import type { Home, Room } from "../home-model";
import { t } from "../i18n";
import { areaIdOf } from "../assumed-rooms";
import { partsOfLight } from "../light-pairs";
import { withMainRoom } from "../main-room";
import { moveItem } from "../popup-edit";
import { domainOf } from "../state";
import type { HomeAssistant } from "../types";
import { LEAD_MINUTES } from "./engine";
import { hasContent, isTopicHidden, type TileContext } from "./tiles";

export type WhenType = MomentWhen["type"];

const MAX_SUGGESTED = 6;
/** Of one kind, so that many lights leave room for what else matters. */
const MAX_OF_KIND = 2;

const isEmpty = (value: unknown): boolean =>
  value === undefined ||
  value === null ||
  value === "" ||
  (typeof value === "object" && Object.keys(value).length === 0);

/** Without the parts that say nothing. */
const compact = <T extends object>(value: T): T =>
  Object.fromEntries(Object.entries(value).filter(([, part]) => !isEmpty(part))) as T;

/** The settings of the area with some of them changed; the usual height and "off" are not stored. */
export function changeMoment(moment: MomentConfig, change: MomentConfig): MomentConfig {
  const { enabled, height, ...others } = { ...moment, ...change };
  return compact({
    ...(enabled && { enabled }),
    ...(height !== "medium" && { height }),
    ...others,
  });
}

const changeRules = (
  moment: MomentConfig,
  change: (rules: MomentRule[]) => MomentRule[],
): MomentConfig => changeMoment(moment, { rules: change(moment.rules ?? []) });

/** The day where the browser is. */
const deviceDay = (): string => new Intl.DateTimeFormat("en-CA").format(new Date());

function newWhen(type: WhenType, calendar: string, today: string): MomentWhen {
  const day = today.slice("YYYY-".length);
  switch (type) {
    case "time":
      return { type, start: "08:00", end: "12:00" };
    case "date":
      return { type, from: day, to: day };
    case "calendar":
      return { type, calendar, before: LEAD_MINUTES, after: LEAD_MINUTES };
  }
}

/**
 * Adds a rule by time at the end. One by date or calendar is an exception from these and comes
 * first. `today` is the day at home.
 */
export function addRule(
  moment: MomentConfig,
  type: WhenType,
  name: string,
  calendar = "",
  today = deviceDay(),
): { moment: MomentConfig; index: number } {
  const rule: MomentRule = { name, when: newWhen(type, calendar, today) };
  const isLast = type === "time";
  return {
    moment: changeRules(moment, (rules) => (isLast ? [...rules, rule] : [rule, ...rules])),
    index: isLast ? (moment.rules ?? []).length : 0,
  };
}

/** Changes one rule; only an empty name stays, because a rule cannot do without. */
export const changeRule = (
  moment: MomentConfig,
  index: number,
  change: Partial<MomentRule>,
): MomentConfig =>
  changeRules(moment, (rules) =>
    rules.map((rule, other) => {
      if (other !== index) return rule;
      const next = { ...rule, ...change };
      return { ...compact(next), name: next.name };
    }),
  );

/** Changes when a rule applies; its kind stays. */
export function changeWhen(moment: MomentConfig, index: number, change: object): MomentConfig {
  const next: Record<string, unknown> = { ...moment.rules?.[index]?.when, ...change };
  if (Array.isArray(next.weekdays)) {
    const chosen: unknown[] = next.weekdays;
    const days = WEEKDAYS.filter((day) => chosen.includes(day));
    next.weekdays = days.length < WEEKDAYS.length ? days : undefined;
  }
  return changeRule(moment, index, { when: compact(next) as unknown as MomentWhen });
}

/** Another kind of rule, with the values of a new one; name, icon and content stay. */
export function changeKind(
  moment: MomentConfig,
  index: number,
  type: WhenType,
  calendar = "",
  today = deviceDay(),
): MomentConfig {
  if (moment.rules?.[index]?.when.type === type) return moment;
  return changeRule(moment, index, { when: newWhen(type, calendar, today) });
}

export const changeOtherwise = (moment: MomentConfig, change: MomentContent): MomentConfig =>
  changeMoment(moment, { otherwise: compact({ ...moment.otherwise, ...change }) });

export const moveRule = (moment: MomentConfig, from: number, to: number): MomentConfig =>
  changeRules(moment, (rules) => moveItem(rules, from, to));

export const removeRule = (moment: MomentConfig, index: number): MomentConfig =>
  changeRules(moment, (rules) => rules.filter((_, other) => other !== index));

/** Morning, day and evening, with what the home has of what matters then. */
export function suggestRules(
  hass: HomeAssistant,
  config: FullHouseConfig,
  home: Home,
  discovery: Discovery,
): MomentRule[] {
  const { topics } = config;
  const context: TileContext = {
    hass,
    config,
    home,
    discovery,
    // Whether there is a source does not depend on what it says.
    events: { state: "loading", events: [] },
    now: new Date(),
    hasPage: () => false,
  };
  const word = (name: MomentWord): MomentItem[] =>
    !isTopicHidden(name, topics) && hasContent({ tiles: [name] }, context) ? [name] : [];
  const unwanted = new Set([...entityIdSet(config.hide), ...entityIdSet(topics?.leave_out)]);
  /** A lamp and its switch are one light, so neither of them may be left out. */
  const isUnwanted = (id: string): boolean =>
    partsOfLight(home, id).some((part) => part !== undefined && unwanted.has(part));
  const few = (ids: string[], count = MAX_OF_KIND): string[] =>
    [...new Set(ids)]
      .filter(
        (id) =>
          !isUnwanted(id) && !config.rooms?.[areaIdOf(hass, id, home.assumedAreas) ?? ""]?.hide,
      )
      .slice(0, count);
  const suggest = (
    key: "moment_morning" | "moment_day" | "moment_evening",
    [start, end]: [string, string],
    items: MomentItem[],
  ): MomentRule => {
    const tiles = items.slice(0, MAX_SUGGESTED);
    return {
      name: t(hass, key),
      when: { type: "time", start, end },
      tiles: tiles.length > 0 ? tiles : ["lights"],
    };
  };

  const rooms = withMainRoom(config, home.rooms);
  const main = rooms.find(({ wide }) => wide)?.room;
  const { household, security } = discovery.items;
  const machines = household.flatMap(({ program }) => program?.state ?? []);
  const vacuums = entitiesWith(household, "cleans");
  const locks = [
    ...entitiesWith(security, "opens"),
    ...rooms.flatMap(({ room }) => room.devices),
  ].filter((id) => domainOf(id) === "lock");
  return [
    suggest(
      "moment_morning",
      ["05:00", "10:00"],
      [
        ...word("events"),
        ...word("weather"),
        ...few(main?.covers ?? []),
        ...few(main?.lights ?? []),
      ],
    ),
    suggest(
      "moment_day",
      ["10:00", "18:00"],
      [
        ...word("tasks"),
        ...few(machines),
        ...few(vacuums),
        ...word("openings"),
        ...few(rooms.flatMap(({ room }) => room.climates)),
      ],
    ),
    suggest(
      "moment_evening",
      ["18:00", "05:00"],
      [
        ...few(main?.lights ?? []),
        ...few(televisionsOf(hass, main), 1),
        ...word("openings"),
        ...few(locks),
        ...few(scenesOf(hass, main)),
      ],
    ),
  ];
}

const entitiesWith = (items: Rated[], wanted: Rated["ability"]): string[] =>
  items.filter(({ ability }) => ability === wanted).flatMap(({ entities }) => entities);

/** Not every television says that it is one, so without any the first player stands for it. */
function televisionsOf(hass: HomeAssistant, room: Room | undefined): string[] {
  const players = room?.media ?? [];
  const televisions = players.filter((id) => hass.states[id]?.attributes.device_class === "tv");
  return televisions.length > 0 ? televisions : players;
}

/** Those of the main room first; scenes are in no list of the home model. */
function scenesOf(hass: HomeAssistant, main: Room | undefined): string[] {
  const scenes = Object.keys(hass.states)
    .filter((id) => domainOf(id) === "scene")
    .filter((id) => !hass.entities[id]?.hidden && !hass.entities[id]?.entity_category);
  const isInMain = (id: string): boolean => main !== undefined && areaIdOf(hass, id) === main.id;
  return [...scenes.filter(isInMain), ...scenes.filter((id) => !isInMain(id))];
}

/** Adds suggestions at the end, except where a rule of the same name and kind is already there. */
export function withSuggestions(
  moment: MomentConfig,
  rules: MomentRule[],
): { moment: MomentConfig; added: string[] } {
  const isThere = ({ name, when }: MomentRule): boolean =>
    (moment.rules ?? []).some((rule) => rule.name === name && rule.when.type === when.type);
  const missing = rules.filter((rule) => !isThere(rule));
  if (missing.length === 0) return { moment, added: [] };
  return {
    moment: changeRules(moment, (existing) => [...existing, ...missing]),
    added: missing.map(({ name }) => name),
  };
}
