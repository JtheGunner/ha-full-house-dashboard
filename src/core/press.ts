import { domainOf } from "./state";
import type { HassEntityState, HomeAssistant } from "./types";

/** A restart or an update takes the device away for a while. */
const ASKING_CLASSES = ["restart", "update"];
/** What a button does that cannot be undone, or that opens the home, as its keys name it. */
const ASKING_WORDS =
  /(^|_)(reset|factory|erase|delete|clear|remove|wipe|format|prune|kill|recreate|empty_trash|restart|reboot|shut_?down|hibernate|power_?off|unlock|open|homelink|garage|gate|keyless|disarm|bypass|unpair|calibrate|calibration)(_|$)/;

/** What wakes the neighbours, starts an engine or ends what has been running for hours. */
const STARTLING_WORDS =
  /(^|_)(alarm|siren|panic|sos|emergency|smoke_test|honk|horn|engine|ignition|remote_start|remote_stop|cancel_and_drain)(_|$)|(^|_)(stop|cancel|abort)_(\w+_)?(job|print|printing|program|programme|cycle|cooking|cleaning|charging|server|container)(_|$)|(^|_)(job|print|program|programme|cycle)_(stop|cancel|abort)(_|$)/;

/** What ends a program, if the device has one; of a player or a blind it is pressed at once. */
const ENDING = /(^|_)(stop|cancel|abort)$/;
const OF_PROGRAM =
  /(^|_)(state|status|phase|program|programme|cycle|course|job|remaining|time_left|completion_time)(_|$)/;
const STOPPED_AT_ONCE = ["cover", "lawn_mower", "media_player", "vacuum"];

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
/** Whether a cover lets somebody into the home; a blind or a window does not. */
export const isEntrance = ({ entity_id: id, attributes }: HassEntityState): boolean =>
  domainOf(id) === "cover" && ENTRANCES.includes(String(attributes.device_class));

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
    keys.some((key) => key !== undefined && (ASKING_WORDS.test(key) || STARTLING_WORDS.test(key)))
  );
}

/** What is there beside a gate or an engine, and harmless. */
const HARMLESS = "(?!_(light|lights|lamp|led|heat|heater|heating|sound|volume|enabled|window))";
/** What opens the home, starts an engine or makes a noise, as the key of a switch names it. */
const SWITCHED_WORDS = new RegExp(
  "(^|_)(siren|panic|sos|emergency|honk|horn|engine|ignition|remote_start|unlock|opener|open_door|" +
    `open_gate|homelink|garage|garage_door|gate|keyless|disarm)(?=_|$)${HARMLESS}|(^|_)(alarm|open)$`,
);
/** Without a key only the end of the id counts: before it may be a room, such as the garage. */
const SWITCHED_AT_END =
  /(^|_)(siren|panic|horn|engine|ignition|door_opener|gate_opener|garage_door)$/;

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
  if (entry?.entity_category) return false;
  const key = entry?.translation_key;
  return key ? SWITCHED_WORDS.test(key) : SWITCHED_AT_END.test(id.slice(domainOf(id).length + 1));
}
