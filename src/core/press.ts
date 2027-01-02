import { domainOf } from "./state";
import type { HassEntityState, HomeAssistant } from "./types";

/** A restart or an update takes the device away for a while. */
const ASKING_CLASSES = ["restart", "update"];
/** What a button does that cannot be undone, or that opens the home, as its keys name it. */
const ASKING_WORDS =
  /(^|_)(reset|factory|erase|delete|clear|remove|wipe|format|prune|kill|recreate|empty_trash|restart|reboot|shut_?down|hibernate|power_?off|unlock|open|homelink|garage|gate|keyless|disarm|bypass|unpair|calibrate|calibration)(_|$)/;

/** What wakes the neighbours, starts an engine or ends what has been running for hours. */
const STARTLING_WORDS =
  /(^|_)(alarm|siren|panic|sos|emergency|smoke_test|honk|horn|engine|ignition|remote_start|remote_stop|cancel_and_drain)(_|$)|(^|_)(stop|cancel|abort)_(\w+_)?(job|print|printing|program|programme|cycle|cooking|cleaning|charging)(_|$)|(^|_)(job|print|program|programme|cycle)_(stop|cancel|abort)(_|$)/;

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
    keys.some((key) => key !== undefined && (ASKING_WORDS.test(key) || STARTLING_WORDS.test(key)))
  );
}
