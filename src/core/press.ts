import { groupMembers } from "./groups";
import { domainOf } from "./state";
import type { HassEntityState, HomeAssistant } from "./types";

/** A restart or an update takes the device away for a while. */
const ASKING_CLASSES = ["restart", "update"];
/** What a button does that cannot be undone, or that opens the home, as its keys name it. */
const ASKING_WORDS =
  /(^|_)(reset|factory|erase|delete|clear|remove|wipe|format|prune|kill|recreate|empty_trash|restart|reboot|shut_?down|hibernate|power_?off|unlock|open|homelink|garage|gate|keyless|disarm|bypass|unpair|calibrate|calibration)(_|$)/;

/** What wakes the neighbours, starts an engine or ends what has been running for hours. */
const STARTLING_WORDS =
  /(^|_)(alarm|siren|panic|sos|emergency|smoke_test|honk|horn|engine|ignition|remote_start|remote_stop|cancel_and_drain)(_|$)|(^|_)(stop|cancel|abort)_(\w+_)?(job|print|printing|program|programme|cycle|cooking|cleaning|charging|charge|server|container)(_|$)|(^|_)(job|print|program|programme|cycle)_(stop|cancel|abort)(_|$)|(^|_)(stop|suspend)_all$|(^|_)\w*(generator|genset)_(\w+_)?start$/;

/** What ends a program, if the device has one; of a player or a blind it is pressed at once. */
const ENDING = /(^|_)(stop|cancel|abort)$/;
const OF_PROGRAM =
  /(^|_)(state|status|phase|program|programme|cycle|course|job|remaining|time_left|completion_time)(_|$)/;
const STOPPED_AT_ONCE = ["climate", "cover", "lawn_mower", "media_player", "vacuum"];

/** Whether the device of a button says what it is doing, such as a dishwasher. */
function runsProgram(hass: HomeAssistant, id: string): boolean {
  const device = hass.entities[id]?.device_id;
  if (!device) return false;
  const beside = Object.values(hass.entities).filter(({ device_id }) => device_id === device);
  if (beside.some(({ entity_id }) => STOPPED_AT_ONCE.includes(domainOf(entity_id)))) return false;
  return beside.some(
    ({ entity_id, translation_key: key }) =>
      ["sensor", "binary_sensor"].includes(domainOf(entity_id)) &&
      OF_PROGRAM.test(key || entity_id.slice(domainOf(entity_id).length + 1)),
  );
}

const ENTRANCES = ["garage", "gate", "door"];
/** What a cover or a switch without a class or a key is, where its id ends with it. */
const ENTRANCE_AT_END =
  /(^|_)(garage|gate|garage_door|front_door|garagentor|hoftor|einfahrtstor)(_\d+)?$/;
/** Whether a cover lets somebody into the home; a blind or a window does not. */
export const isEntrance = ({ entity_id: id, attributes }: HassEntityState): boolean =>
  domainOf(id) === "cover" &&
  (attributes.device_class
    ? ENTRANCES.includes(String(attributes.device_class))
    : ENTRANCE_AT_END.test(id.slice(id.indexOf(".") + 1)));

/**
 * Whether the same device has such a cover, whose other ways to move it open it as well. The doors of
 * a car or a stove have buttons beside them that open nothing.
 */
const isOnEntrance = (hass: HomeAssistant, id: string): boolean => {
  const device = hass.entities[id]?.device_id;
  return (
    !!device &&
    Object.values(hass.entities).some(({ entity_id: other, device_id }) => {
      const state = device_id === device ? hass.states[other] : undefined;
      return state !== undefined && isEntrance(state) && state.attributes.device_class !== "door";
    })
  );
};
/** What does not open it. */
const NO_OPENING = /(^|_)(close|closed|stop|identify|refresh|ping|light|lamp)(_|$)/;

/** Whether it is open or about to be. */
export const isOpening = ({ state }: Pick<HassEntityState, "state">): boolean =>
  ["open", "opening"].includes(state);

/**
 * Whether a button does something that one tap must not do by accident. Where neither a class nor a
 * key of the integration says what it does, only its name could, in any language; it may open a
 * gate, so it asks as well. A helper never has either, and who made it wants it pressed.
 */
export function asksToPress(hass: HomeAssistant, state: HassEntityState): boolean {
  const { entity_id: id } = state;
  const key = hass.entities[id]?.translation_key;
  const { device_class: deviceClass } = state.attributes;
  const keys = [key, id.slice(domainOf(id).length + 1)];
  return (
    (domainOf(id) === "button" && !key && !deviceClass) ||
    ASKING_CLASSES.includes(String(deviceClass)) ||
    (domainOf(id) === "button" && ENDING.test(key ?? "") && runsProgram(hass, id)) ||
    (domainOf(id) === "button" &&
      deviceClass !== "identify" &&
      !NO_OPENING.test(key ?? "") &&
      isOnEntrance(hass, id)) ||
    keys.some((key) => key !== undefined && (ASKING_WORDS.test(key) || STARTLING_WORDS.test(key)))
  );
}

/** What is there beside a gate or an engine, and harmless. */
const HARMLESS = "(?!_(light|lights|lamp|led|heat|heater|heating|sound|volume|enabled|window))";
/** Also at the end of a longer word, and with a number, but not in `ventilation`. */
const VALVE =
  /((valves?|ventil(e|schalter|steuerung)?)|(absperr|haupt|wasser|gas|garten|kugel)hahn|absperrung|(^|_)(water|gas)_shut_?off)\d*(_|$)/;
/** What is set up at a valve and lets nothing flow, by what its key or id ends with. */
const OF_VALVE_SETTING =
  /(^|_)(calibration|(child|auto|key)?lock|kindersicherung|\w*detection|\w*mode|modus|protection|schedule|zeitplan|type|duration|dauer|interval|boost|eco|light|lights|lamp|led|sound|volume|enabled?)(_\d+)?$/;

/**
 * Whether a switch or a list is a valve, which some integrations have only as such. A key that names
 * the valve or its setting decides alone, because anybody can change an id. Any other
 * leaves it to the id, except that a switch that is just called `water` is the supply of a home.
 */
function isValve(hass: HomeAssistant, id: string): boolean {
  const entry = hass.entities[id];
  const key = entry?.translation_key ?? "";
  if (entry?.entity_category || OF_VALVE_SETTING.test(key)) return false;
  const name = id.slice(domainOf(id).length + 1);
  const isSupply = key === "water" && domainOf(id) === "switch";
  return VALVE.test(key) || isSupply || (VALVE.test(name) && !OF_VALVE_SETTING.test(name));
}

/** Controllers that do nothing but water. Their switches are called after the zone, such as `lawn`. */
const WATERING_PLATFORMS: ReadonlySet<string> = new Set([
  "gardena_bluetooth",
  "hydrawise",
  "melnor",
  "rachio",
  "rainbird",
  "rainmachine",
  "yardian",
]);
/** The German words also inside a longer one, as in `rasensprinkler` or `bewaesserungspumpe`. */
const WATERING =
  /(^|_)(watering|irrigation)\d*(_|$)|sprinkler|sprenge[rn]|beregn(er|ung|en)|bewae?sser(ung|n)/;
/** What is set up at a watering and starts none, by what its key or id ends with. */
const OF_WATERING_SETTING =
  /(^|_)(standby|\w*delay|\w*pause|frequency|(auto|automatic|extra)_(watering|irrigation)|automatische_\w+|auto|automatic|\w*automatik|\w*zeitplan|\w*sensor)(_\d+)?$/;

/** Whether a switch lets water flow in the garden. The key decides alone where it names a setting. */
function isWatering(hass: HomeAssistant, id: string): boolean {
  const entry = hass.entities[id];
  const key = entry?.translation_key ?? "";
  if (entry?.entity_category || OF_WATERING_SETTING.test(key)) return false;
  // Before the settings of a valve: a schedule of such a controller is started by its switch.
  if (WATERING_PLATFORMS.has(entry?.platform ?? "")) return true;
  if (OF_VALVE_SETTING.test(key)) return false;
  const name = id.slice(domainOf(id).length + 1);
  const isSetting = OF_WATERING_SETTING.test(name) || OF_VALVE_SETTING.test(name);
  return WATERING.test(key) || (WATERING.test(name) && !isSetting);
}

/**
 * Whether a switch is a valve or waters the garden, which opens one, or is a group that does so with
 * the others.
 */
export function isValveSwitch(
  hass: HomeAssistant,
  id: string,
  seen: ReadonlySet<string> = new Set(),
): boolean {
  if (domainOf(id) === "valve") return seen.size > 0;
  if (domainOf(id) !== "switch" || seen.has(id)) return false;
  const path = new Set([...seen, id]);
  return (
    isValve(hass, id) ||
    isWatering(hass, id) ||
    (groupMembers(hass, id) ?? []).some((member) => isValveSwitch(hass, member, path))
  );
}

/** Nobody knows whether this valve is open, so there must be a way to close it. */
export function isValveInDoubt(
  hass: HomeAssistant,
  { entity_id: id, state, attributes }: HassEntityState,
): boolean {
  const isSure = ["on", "off"].includes(state) && attributes.assumed_state !== true;
  return !isSure && isValveSwitch(hass, id);
}

/** What opens the home, starts an engine or makes a noise, as the key of a switch names it. */
const SWITCHED_WORDS = new RegExp(
  "(^|_)(siren|panic|sos|emergency|honk|horn|engine|ignition|remote_start|unlock|opener|open_door|" +
    `open_gate|homelink|garage|garage_door|gate|keyless|disarm)(?=_|$)${HARMLESS}|(^|_)(alarm|open)$`,
);
/** Without a key only the end of the id counts: before it may be a room, such as the garage. */
const SWITCHED_AT_END =
  /(^|_)(siren|panic|horn|engine|ignition|opener|garage_door|gate|front_door|garagentor|hoftor|einfahrtstor|tueroeffner)(_\d+)?$/;
/** Takes the device away or loses what it knows, also where it is called a setting. */
const RESETTING = /(^|_)(restart|reboot|reset|shut_?down)(_\d+)?$/;
const AUTOMATIC = /(^|_)(auto|automatic|scheduled|daily|nightly|weekly|allow|enable)(_|$)/;
const STARTS_GENERATOR = /(generator|genset)_(\w+_)?start$/;

/**
 * Whether one tap must not switch it on, only off. A switch that merely sets something up, such as
 * whether there may be an alarm, does nothing at once.
 */
export function asksToSwitchOn(
  hass: HomeAssistant,
  { entity_id: id, state }: Pick<HassEntityState, "entity_id" | "state">,
): boolean {
  if (domainOf(id) !== "switch" || state === "on") return false;
  const entry = hass.entities[id];
  const key = entry?.translation_key;
  const words = key || id.slice(domainOf(id).length + 1);
  if (RESETTING.test(words) && !AUTOMATIC.test(words)) return true;
  if (entry?.entity_category) return false;
  if (isValveSwitch(hass, id)) return true;
  return key ? SWITCHED_WORDS.test(key) || STARTS_GENERATOR.test(key) : SWITCHED_AT_END.test(words);
}

const wordsOf = (option: string): string => option.toLowerCase().replace(/[^a-z0-9]+/g, "_");

/** An option that lets somebody in, and one that ends what is running, in the words of the integration. */
const OPENING = /(^|_)(open|opened|partial|partially|pedestrian|unlock|unlocked)(_|$)/;
const ENDING_OPTION = /(^|_)(stop|cancel|abort|power_off)(_|$)/;
const OF_ENTRANCE = /(^|_)(gate|garage|garage_door|door|lock|open_closed\w*)(_|$)/;
/** What a list of a valve calls its two ends, in the languages in which the ids are understood. */
const VALVE_OPEN = /^(on|auf|offen|oeffnen|_ffnen|geoeffnet|ge_ffnet|(voll|ganz)_\w+)$/;
const VALVE_CLOSED =
  /(^|_)(close|closed|closing|shut|stop|off|zu|geschlossen|schlie\w*|aus)(_|$)|^0_?$/;

/** Half closed is still open. */
const PARTLY = /(^|_)(partial|partially|partly|half|halb|teilweise)(_|$)/;

/**
 * Whether an option can let something flow: on a list that opens or closes the valve, every one that
 * does not close it, such as `50 %`. A list about something else has neither.
 */
function opensValve(hass: HomeAssistant, id: string, wanted: string): boolean {
  const { options } = hass.states[id]?.attributes ?? {};
  const all = Array.isArray(options) ? options.map((option) => wordsOf(String(option))) : [];
  const isItself = [wanted, ...all].some(
    (option) => OPENING.test(option) || VALVE_OPEN.test(option) || VALVE_CLOSED.test(option),
  );
  return isItself && (PARTLY.test(wanted) || !VALVE_CLOSED.test(wanted));
}

/** Which zones an alarm system watches; any other choice may leave one out. */
const OF_ALARM = /(^|_)(active_zones|arm_state|arm_mode|alarm_mode)$/;

/** Whether choosing an option must not happen by accident, as with the buttons for the same. */
export function asksToChoose(hass: HomeAssistant, id: string, option: string): boolean {
  if (domainOf(id) !== "select") return false;
  const key = hass.entities[id]?.translation_key;
  const words = key || id.slice(domainOf(id).length + 1);
  const wanted = wordsOf(option);
  if (key && OF_ALARM.test(key)) return true;
  if (
    OPENING.test(wanted) &&
    !wanted.startsWith("no_") &&
    (OF_ENTRANCE.test(words) || isOnEntrance(hass, id))
  )
    return true;
  if (isValve(hass, id) && opensValve(hass, id, wanted)) return true;
  return ENDING_OPTION.test(wanted) && runsProgram(hass, id);
}

/** Whether a list has such an option; one tap on a card or in a row could choose it. */
export const hasRiskyOption = (hass: HomeAssistant, state: HassEntityState): boolean =>
  Array.isArray(state.attributes.options) &&
  state.attributes.options.some((option) => asksToChoose(hass, state.entity_id, String(option)));
