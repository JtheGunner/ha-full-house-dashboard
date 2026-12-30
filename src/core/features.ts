import type { HassEntityState } from "./types";

/** Home Assistant's `supported_features` bits, as far as the dashboard uses them. */
export const CLIMATE = {
  TARGET: 1,
  RANGE: 2,
  FAN: 8,
  PRESET: 16,
  SWING: 32,
  TURN_OFF: 128,
  TURN_ON: 256,
} as const;
export const COVER = { OPEN: 1, CLOSE: 2, POSITION: 4, STOP: 8, TILT_POSITION: 128 } as const;
export const MEDIA = {
  PAUSE: 1,
  VOLUME: 4,
  MUTE: 8,
  PREVIOUS: 16,
  NEXT: 32,
  TURN_ON: 128,
  TURN_OFF: 256,
  VOLUME_STEP: 1024,
  SOURCE: 2048,
  PLAY: 16384,
} as const;
export const VACUUM = {
  PAUSE: 4,
  STOP: 8,
  RETURN: 16,
  SPEED: 32,
  LOCATE: 512,
  START: 8192,
  CLEAN_AREA: 16384,
} as const;
export const MOWER = { START: 1, PAUSE: 2 } as const;
export const TODO = { UPDATE: 4 } as const;
export const FAN = { SPEED: 1, PRESET: 8, TURN_OFF: 16, TURN_ON: 32 } as const;

export function supports(state: HassEntityState, feature: number): boolean {
  return (Number(state.attributes.supported_features ?? 0) & feature) !== 0;
}

/** The kinds with an on/off switch, and the features of those that may lack a direction. */
const SWITCHED: Record<string, { TURN_ON: number; TURN_OFF: number } | undefined> = {
  light: undefined,
  switch: undefined,
  input_boolean: undefined,
  humidifier: undefined,
  fan: FAN,
  climate: CLIMATE,
  media_player: MEDIA,
};

/** Whether the device itself is on; a thermostat may be on without heating right now. */
export const isSwitchedOn = (state: HassEntityState): boolean =>
  !["off", "standby", "unknown", "unavailable"].includes(state.state);

/** Whether a device can be switched to the other state. */
export function canSwitch(state: HassEntityState): boolean {
  const domain = state.entity_id.split(".")[0] ?? "";
  if (!(domain in SWITCHED) || state.state === "unavailable") return false;
  const features = SWITCHED[domain];
  return !features || supports(state, isSwitchedOn(state) ? features.TURN_OFF : features.TURN_ON);
}

export function temperatureStep(state: HassEntityState): number {
  const step = Number(state.attributes.target_temp_step);
  return step > 0 ? step : 0.5;
}

/** The temperature after one step, within the limits of the thermostat. */
export function stepTemperature(state: HassEntityState, from: number, direction: 1 | -1): number {
  const { min_temp, max_temp } = state.attributes;
  const next = Number((from + direction * temperatureStep(state)).toFixed(2));
  return Math.min(Number(max_temp ?? Infinity), Math.max(Number(min_temp ?? -Infinity), next));
}
