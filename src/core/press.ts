import { domainOf } from "./state";
import type { HassEntityState, HomeAssistant } from "./types";

/** A restart or an update takes the device away for a while. */
const ASKING_CLASSES = ["restart", "update"];
/** What a button does that cannot be undone, or that opens the home, as its keys name it. */
const ASKING_WORDS =
  /(^|_)(reset|factory|erase|delete|clear|remove|wipe|format|restart|reboot|shut_?down|power_?off|unlock|open|unpair|calibrate|calibration)(_|$)/;

/** Whether a button does something that one tap must not do by accident. */
export function asksToPress(hass: HomeAssistant, state: HassEntityState): boolean {
  const { entity_id: id } = state;
  const keys = [hass.entities[id]?.translation_key, id.slice(domainOf(id).length + 1)];
  return (
    ASKING_CLASSES.includes(String(state.attributes.device_class)) ||
    keys.some((key) => key !== undefined && ASKING_WORDS.test(key))
  );
}
