import type { HassEntityState } from "./types";

/** Home Assistant's `supported_features` bits, as far as the dashboard uses them. */
export const CLIMATE = { TARGET: 1, RANGE: 2, FAN: 8, PRESET: 16, SWING: 32 } as const;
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
} as const;
export const FAN = { SPEED: 1, PRESET: 8, TURN_OFF: 16, TURN_ON: 32 } as const;

export function supports(state: HassEntityState, feature: number): boolean {
  return (Number(state.attributes.supported_features ?? 0) & feature) !== 0;
}

/** Whether a device can be switched to the other state; only fans may lack one direction. */
export function canSwitch(state: HassEntityState): boolean {
  if (!state.entity_id.startsWith("fan.")) return true;
  return supports(state, state.state === "on" ? FAN.TURN_OFF : FAN.TURN_ON);
}

/** The temperature after one step, within the limits of the thermostat. */
export function stepTemperature(state: HassEntityState, from: number, direction: 1 | -1): number {
  const { target_temp_step, min_temp, max_temp } = state.attributes;
  const step = Number(target_temp_step) > 0 ? Number(target_temp_step) : 0.5;
  const next = Number((from + direction * step).toFixed(2));
  return Math.min(Number(max_temp ?? Infinity), Math.max(Number(min_temp ?? -Infinity), next));
}
