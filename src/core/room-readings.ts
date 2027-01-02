/**
 * What stands for a device that no other list of a room shows: a meter, a sensor for the air, a
 * button, a charger. Told by kind, class and unit, never by its name or by the integration.
 */
import {
  byWorth,
  COMPUTER_CLASSES,
  entityOf,
  isEverydaySetting,
  isOwnWarmth,
  isMainValue,
  isStandIn,
  isTechnical,
  rankOfValue,
  SUPPLY,
  valueOf,
  type Entity,
} from "./everyday-values";
import { domainOf } from "./state";
import type { HassEntityRegistryEntry, HomeAssistant } from "./types";

/** At most this many values stand on one card. */
const MAX_VALUES = 3;

/** Somebody's body and whereabouts belong to that person, not to a room. */
const PERSONAL_CLASSES = ["weight", "blood_glucose_concentration"];
const PERSONAL_UNITS = ["bpm", "steps"];
const BLOOD_PRESSURE = /(^|_)(blood|systolic|diastolic)(_|$)/;
/** The air outside is measured in mmHg as well, and then says so with its class. */
const isBloodPressure = ({ deviceClass, unit, words }: Entity): boolean =>
  unit === "mmHg" && (!deviceClass || BLOOD_PRESSURE.test(words));
const isOfPerson = (entity: Entity): boolean =>
  entity.domain === "sensor" &&
  (PERSONAL_CLASSES.includes(entity.deviceClass) ||
    PERSONAL_UNITS.includes(entity.unit) ||
    isBloodPressure(entity));
/** Kinds that one operates and that have no list of their own, the most telling first. */
const OPERATED = ["button", "scene", "select", "number", "remote", "input_button"];
/** Reports of a device that has nothing better to say. */
const TOLD_CLASSES = [
  "running",
  "problem",
  "safety",
  "lock",
  "vibration",
  "sound",
  "cold",
  "heat",
  "light",
  "plug",
  "moving",
  "power",
];
/** What a battery that stores power for the home measures besides its charge. */
const STORAGE_CLASSES = ["power", "energy", "energy_storage", "current"];

/** How far a vehicle still gets. */
const RANGE = /(^|_)range(_|$)/;

/** A setting of something else that an integration made a device of its own. */
const SETTING = /(^|_)(mute|offset|standby|setpoint|interval|delay|min|max|minimum|maximum)(_|$)/;
const SETTING_DOMAINS = ["switch", "number", "select"];

/**
 * Whether a device is no more than one setting, such as the mute of a single speaker. A name proves
 * nothing: "Max" may have a lamp.
 */
export const isOnlySetting = (hass: HomeAssistant, entries: HassEntityRegistryEntry[]): boolean => {
  const [only, ...others] = entries;
  if (!only || others.length > 0 || !hass.states[only.entity_id]) return false;
  const { domain, words, isNamed } = entityOf(hass, only);
  return SETTING_DOMAINS.includes(domain) && !isNamed && SETTING.test(words);
};

const SETTING_KINDS = ["switch", "select", "number", "button", "time"];
/** What only keeps the device itself going. */
const UPKEEP_CLASSES = ["restart", "update", "identify"];

/** What switches the whole device, although it is listed among its settings. */
const ONLY_SWITCH = /(^|_)(power|fan_mode|camera_shutter)$/;

/** A machine with a program says what it does; what it uses meanwhile is in its popup. */
const PROGRAM = /(^|_)(machine|operation|appliance|job)_state$/;

/** One value of each kind, the most wanted first. */
export function leadingValues(all: Entity[]): string[] {
  const isStorage = all.some(
    ({ deviceClass, words }) =>
      STORAGE_CLASSES.includes(deviceClass) || (deviceClass === "distance" && RANGE.test(words)),
  );
  const best = new Map<number, Entity>();
  const standIns: Entity[] = [];
  for (const entity of all) {
    const value = valueOf(entity);
    // The battery of anything else only says when to change it.
    if (value === undefined || (value === "charge" && !isStorage)) continue;
    if (isOwnWarmth(entity, all)) continue;
    if (isStandIn(value)) {
      standIns.push(entity);
      continue;
    }
    const rank = rankOfValue(value);
    const known = best.get(rank);
    if (!known || byWorth(entity, known) < 0) best.set(rank, entity);
  }
  const program = [...best.values()].find(({ words }) => PROGRAM.test(words));
  if (program) return [program.id];
  if (best.has(rankOfValue("charge"))) best.delete(rankOfValue("energy_storage"));
  if (best.size === 0)
    return standIns
      .sort((a, b) => rankOfValue(valueOf(a)!) - rankOfValue(valueOf(b)!) || byWorth(a, b))
      .slice(0, 1)
      .map(({ id }) => id);
  return [...best]
    .sort(([a], [b]) => a - b)
    .slice(0, MAX_VALUES)
    .map(([, { id }]) => id);
}

/** What the head of a room says already, or what nobody needs a card for beside it. */
const AIR_VALUES = ["temperature", "humidity", "atmospheric_pressure", "pressure", "illuminance"];

/**
 * What the thermometer of a room measures besides, such as the carbon dioxide in the air. One
 * without the humidity may be a detector for light that only happens to have a thermometer.
 */
export function readingsBesideAir(
  hass: HomeAssistant,
  entries: HassEntityRegistryEntry[],
): string[] {
  const all = entries.map((entry) => entityOf(hass, entry)).filter(({ category }) => !category);
  const isOfAir = all.some(({ deviceClass }) => deviceClass === "humidity");
  const values = all.filter(
    ({ deviceClass }) =>
      !AIR_VALUES.includes(deviceClass) || (deviceClass === "illuminance" && !isOfAir),
  );
  const known = leadingValues(values);
  if (known.length > 0) return known;
  const [alarm] = values.filter(({ deviceClass }) => deviceClass === "safety");
  return alarm ? [alarm.id] : [];
}

/**
 * The values of a device whose switch, lamp or thermostat the room lists already, but that is there
 * for something else, such as the charge of a storage; else nothing.
 */
export function mainValues(
  hass: HomeAssistant,
  entries: HassEntityRegistryEntry[],
  { isOnlyCharge, hasDetector }: { isOnlyCharge: boolean; hasDetector: boolean },
): string[] {
  const all = entries
    .map((entry) => entityOf(hass, entry))
    .filter(({ category, deviceClass }) =>
      // The battery of a detector for doors or movement only runs the detector.
      deviceClass === "battery" ? !hasDetector : !category,
    );
  const values = leadingValues(all);
  const isMain = all.some((entity) => {
    const value = values.includes(entity.id) ? valueOf(entity) : undefined;
    if (value === undefined) return false;
    return isOnlyCharge ? value === "charge" : isMainValue(value);
  });
  return isMain ? values : [];
}

/** They move as well, but on their own and only at home. */
const ROBOTS = ["lawn_mower", "vacuum"];
/** The app of Home Assistant on a phone or computer. Its entities say nothing else that tells it. */
const COMPANION_APP = "mobile_app";

/**
 * Whether somebody carries the device: a phone, or a tag on a bag. Only a router also tracks what
 * stays in its place, such as a printer; a tracker that cannot be reached does not say who follows
 * it, and may be a phone. `entries` are all of the device, because hiding may never show more.
 */
export const isCarried = (hass: HomeAssistant, entries: HassEntityRegistryEntry[]): boolean =>
  !entries.some(({ entity_id: id }) => ROBOTS.includes(domainOf(id))) &&
  entries.some(
    ({ entity_id: id, platform }) =>
      platform === COMPANION_APP ||
      (domainOf(id) === "device_tracker" && hass.states[id]?.attributes.source_type !== "router"),
  );

/**
 * The values that stand for a device, the first of which leads to its popup; empty when it says
 * nothing to the people in the room.
 */
export function readingsOfDevice(
  hass: HomeAssistant,
  entries: HassEntityRegistryEntry[],
): string[] {
  if (isOnlySetting(hass, entries)) return [];
  const everything = entries.map((entry) => entityOf(hass, entry));
  const isPressed = everything.some(({ domain, category }) => domain === "button" && !category);
  const isPersonal = everything.some((entity) => !entity.category && isOfPerson(entity));
  // What one also presses, such as a toilet for a cat, is a device of the home; its weights are not
  // the business of the room.
  if (isPersonal && !isPressed) return [];
  const all = everything.filter((entity) => !isOfPerson(entity));
  const main = all.filter(({ category }) => !category);
  if (main.some(({ deviceClass }) => COMPUTER_CLASSES.includes(deviceClass))) return [];

  const presses = main.filter(({ domain }) => domain === "event").sort(byWorth);
  // The charge of a storage counts, even where the integration calls it a diagnostic.
  const values = main.some((entity) => valueOf(entity) !== undefined)
    ? leadingValues(
        all.filter(({ category, deviceClass }) => !category || deviceClass === "battery"),
      )
    : [];
  const isStandInOnly = all.some((e) => e.id === values[0] && isStandIn(valueOf(e)!));
  const isButton = presses.some(({ deviceClass }) => deviceClass);
  if (values.length > 0 && !(isStandInOnly && isButton)) return values;
  if (isButton) return [presses[0]!.id];

  for (const domain of OPERATED) {
    const [first] = main
      .filter(
        (entity) => entity.domain === domain && (!isTechnical(entity) || isEverydaySetting(entity)),
      )
      .sort(byWorth);
    if (first) return [first.id];
  }
  if (presses.length > 0) return [presses[0]!.id];
  const classOrder = (entity: Entity): number => TOLD_CLASSES.indexOf(entity.deviceClass);
  const told = main
    .filter(
      (entity) =>
        !isTechnical(entity) &&
        entity.domain === "binary_sensor" &&
        (!entity.deviceClass || TOLD_CLASSES.includes(entity.deviceClass)),
    )
    .sort((a, b) => classOrder(a) - classOrder(b) || byWorth(a, b));
  if (told.length > 0) return [told[0]!.id];
  // Some integrations keep all that a device knows among its diagnostics, or its one switch among
  // the settings.
  const reported = all.filter(({ category }) => category === "diagnostic");
  const known = leadingValues(reported.filter((entity) => valueOf(entity) !== "report"));
  if (known.length > 0) return known;
  const problems = reported.filter(
    ({ deviceClass, words }) => deviceClass === "problem" && SUPPLY.test(words),
  );
  const settings = all.filter(
    ({ category, domain }) => category !== "diagnostic" && SETTING_KINDS.includes(domain),
  );
  const switches = settings.filter(({ words }) => ONLY_SWITCH.test(words));
  const [first] = [switches, problems].find((list) => list.length > 0)?.sort(byWorth) ?? [];
  if (first) return [first.id];
  // A device that one can only set up has at least its popup; a lone setting belongs to another one.
  const changed = settings.filter(({ deviceClass }) => !UPKEEP_CLASSES.includes(deviceClass));
  const everyday = (entity: Entity): number => Number(isEverydaySetting(entity));
  const [last] = changed.sort((a, b) => everyday(b) - everyday(a) || byWorth(a, b));
  return last && changed.length > 1 ? [last.id] : [];
}
