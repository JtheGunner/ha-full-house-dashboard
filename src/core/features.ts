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
export const MOWER = { START: 1, PAUSE: 2, DOCK: 4, STOP: 8 } as const;
export const TODO = { UPDATE: 4 } as const;
export const FAN = { SPEED: 1, PRESET: 8, TURN_OFF: 16, TURN_ON: 32 } as const;
export const HUMIDIFIER = { MODES: 1 } as const;
/** One feature stands for both directions of its switch. */
export const WATER_HEATER = { TARGET: 1, MODE: 2, AWAY: 4, TURN_ON: 8, TURN_OFF: 8 } as const;
export const VALVE = { OPEN: 1, CLOSE: 2, POSITION: 4, STOP: 8 } as const;
export const SIREN = { TURN_ON: 1, TURN_OFF: 2, TONES: 4, VOLUME: 8 } as const;

export const ALARM = {
  ARM_HOME: 1,
  ARM_AWAY: 2,
  ARM_NIGHT: 4,
  ARM_CUSTOM_BYPASS: 16,
  ARM_VACATION: 32,
} as const;
export const CAMERA = { ON_OFF: 1, STREAM: 2 } as const;
export const REMOTE = { ACTIVITY: 4 } as const;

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
  water_heater: WATER_HEATER,
  siren: SIREN,
  remote: undefined,
};

/** Whether the device itself is on; a thermostat may be on without heating right now. */
export const isSwitchedOn = (state: HassEntityState): boolean =>
  !["off", "standby", "unknown", "unavailable"].includes(state.state);

/** Some thermostats claim a switch without a mode for it; Home Assistant then refuses the call. */
function hasModeToSwitch({ attributes: { hvac_modes } }: HassEntityState): boolean {
  return !Array.isArray(hvac_modes) || hvac_modes.includes("off") || hvac_modes.length > 1;
}

/** Whether a device can be switched to the other state. */
export function canSwitch(state: HassEntityState): boolean {
  const domain = state.entity_id.split(".")[0] ?? "";
  if (!(domain in SWITCHED) || state.state === "unavailable") return false;
  // One tap must not set off a siren: its controls ask first, the switch only silences it.
  if (domain === "siren" && !isSwitchedOn(state)) return false;
  if (domain === "climate" && !hasModeToSwitch(state)) return false;
  const features = SWITCHED[domain];
  return !features || supports(state, isSwitchedOn(state) ? features.TURN_OFF : features.TURN_ON);
}

export function temperatureStep(state: HassEntityState): number {
  const step = Number(state.attributes.target_temp_step);
  return step > 0 ? step : 0.5;
}

const numberOr = (value: unknown, fallback: number): number =>
  typeof value === "number" && Number.isFinite(value) ? value : fallback;

/** The target humidities a device takes, in whole percent, as Home Assistant wants them. */
export function humidityLimits({ attributes }: HassEntityState): { min: number; max: number } {
  return {
    min: Math.max(0, Math.ceil(numberOr(attributes.min_humidity, 0))),
    max: Math.min(100, Math.floor(numberOr(attributes.max_humidity, 100))),
  };
}

/** The nearest target humidity the device takes: within its limits, and one of its steps. */
export function snapHumidity(state: HassEntityState, humidity: number): number {
  const { min, max } = humidityLimits(state);
  const step = Math.max(1, Math.round(numberOr(state.attributes.target_humidity_step, 1)));
  const steps = Math.min(Math.floor((max - min) / step), Math.round((humidity - min) / step));
  return min + Math.max(0, steps) * step;
}

/** The temperature after one step, within the limits of the thermostat. */
export function stepTemperature(state: HassEntityState, from: number, direction: 1 | -1): number {
  const { min_temp, max_temp } = state.attributes;
  const next = Number((from + direction * temperatureStep(state)).toFixed(2));
  return Math.min(Number(max_temp ?? Infinity), Math.max(Number(min_temp ?? -Infinity), next));
}
