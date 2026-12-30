import type { ReactiveController, ReactiveControllerHost } from "lit";
import { isUnavailable } from "./state";
import type { HassEntityState, HomeAssistant } from "./types";

/** What a lamp is asked for, as Home Assistant's action `light.turn_on` takes it. */
export interface LampValues {
  brightness_pct?: number;
  color_temp_kelvin?: number;
  hs_color?: [number, number];
}

/** How long a value waits for its lamp, and how long a lamp may take to answer after its switch. */
export const WAIT_MS = 60_000;
/** How long a value that was sent is shown while the lamp has not reported it. */
const CONFIRM_MS = 5000;
/** A little after a limit, so that the time is surely over when the elements draw again. */
const MARGIN_MS = 50;

/** A colour and a colour temperature replace each other. */
type Setting = "brightness" | "color";

interface Value {
  data: LampValues;
  chosenAt: number;
  sentAt?: number;
  isConfirmed?: boolean;
  /** The lamp went away after it was sent, so it may never have arrived. */
  isLost?: boolean;
  isRepeated?: boolean;
}

interface Waiting {
  switchId: string;
  values: Map<Setting, Value>;
  /** Both as last seen; only a change to "off" is a wish to have it dark. */
  wasOn: boolean;
  wasLit: boolean;
}

/** By the id of the lamp. */
const waiting = new Map<string, Waiting>();
const listeners = new Set<() => void>();
/** The last states of each home, so that many cards with the same ones do the work once. */
const seen = new WeakMap<object, HomeAssistant["states"]>();
/** The times at which the elements must draw again although no state changes. */
const wakes = new Set<number>();
let timer: ReturnType<typeof setTimeout> | undefined;

/** A lamp that has not said yet whether it is on is not there yet either. */
export const isAway = (state: HassEntityState | undefined): boolean =>
  isUnavailable(state) || state?.state === "unknown";

/** Tells of values and times that have changed without any new state. */
export function onLampValues(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Draws an element again after such a change, as long as it shows a lamp with a switch. */
export class LampValueUpdates implements ReactiveController {
  private stop: (() => void) | undefined;

  constructor(
    private readonly host: ReactiveControllerHost,
    private readonly showsPair: () => boolean,
  ) {
    host.addController(this);
  }

  hostConnected(): void {
    this.stop = onLampValues(() => {
      if (this.showsPair()) this.host.requestUpdate();
    });
  }

  hostDisconnected(): void {
    this.stop?.();
  }
}

const notify = (): void => [...listeners].forEach((listener) => listener());

/** Whether a light was switched so recently that its lamp may still be starting. */
export const isStarting = ({ last_changed }: HassEntityState): boolean =>
  Math.abs(Date.now() - Date.parse(last_changed ?? "")) < WAIT_MS;

const isOver = ({ chosenAt }: Value): boolean => Date.now() - chosenAt >= WAIT_MS;

function isReported(
  { brightness_pct, color_temp_kelvin, hs_color }: LampValues,
  { attributes }: HassEntityState,
): boolean {
  const { brightness, color_temp_kelvin: kelvin, hs_color: hs, color_mode: mode } = attributes;
  if (brightness_pct !== undefined)
    return Math.abs((Number(brightness) / 255) * 100 - brightness_pct) <= 1;
  // Lamps calculate with coarser steps than the slider has.
  if (color_temp_kelvin !== undefined)
    return mode === "color_temp" && Math.abs(Number(kelvin) / color_temp_kelvin - 1) < 0.02;
  if (!Array.isArray(hs) || !hs_color || mode === "color_temp") return false;
  const hue = Math.abs(Number(hs[0]) - hs_color[0]) % 360;
  return Math.min(hue, 360 - hue) <= 3 && Math.abs(Number(hs[1]) - hs_color[1]) <= 3;
}

/** Sends what the lamp has not got yet, in one call, so that it does not change step by step. */
function send(hass: HomeAssistant, lampId: string, { values }: Waiting): void {
  const due = [...values.values()].filter(
    ({ sentAt, isLost, isRepeated }) => sentAt === undefined || (isLost && !isRepeated),
  );
  if (due.length === 0) return;
  for (const value of due) {
    value.isRepeated = value.sentAt !== undefined;
    value.sentAt = Date.now();
    value.isLost = false;
    value.isConfirmed = false;
  }
  const data: LampValues = Object.assign({}, ...due.map((value) => value.data));
  void hass.callService("light", "turn_on", { entity_id: lampId, ...data });
  wakeAt(Date.now() + CONFIRM_MS);
}

/** Follows one lamp. Without anything left to wait for, it is forgotten. */
function follow(hass: HomeAssistant, lampId: string, entry: Waiting): void {
  const lamp = hass.states[lampId];
  const isOn = hass.states[entry.switchId]?.state === "on";
  const wasSwitchedOff = (entry.wasOn && !isOn) || (entry.wasLit && lamp?.state === "off");
  entry.wasOn = isOn;
  entry.wasLit = lamp?.state === "on";
  if (wasSwitchedOff) entry.values.clear();
  for (const [setting, value] of entry.values) {
    if (isOver(value)) entry.values.delete(setting);
    else if (!lamp || isAway(lamp)) value.isLost = value.sentAt !== undefined;
    else if (value.sentAt !== undefined && !value.isLost) {
      const reported = isReported(value.data, lamp);
      // Something else has changed the lamp since; that counts now.
      if (value.isConfirmed && !reported) entry.values.delete(setting);
      value.isConfirmed = reported;
    }
  }
  if (!isAway(lamp)) send(hass, lampId, entry);
  if (entry.values.size === 0) waiting.delete(lampId);
}

/** Takes every new state of the home, from cards and popup; `pairs` are lamps by their switches. */
export function receiveStates(hass: HomeAssistant, pairs: Record<string, string>): void {
  if (seen.get(pairs) === hass.states) return;
  seen.set(pairs, hass.states);
  for (const [switchId, lampId] of Object.entries(pairs)) {
    const entry = waiting.get(lampId);
    if (entry) follow(hass, lampId, entry);
    const state = hass.states[switchId];
    if (state?.state === "on" && isAway(hass.states[lampId]) && isStarting(state))
      wakeAt(Date.parse(state.last_changed!) + WAIT_MS);
  }
}

/** Lets the elements draw again at that time. */
function wakeAt(time: number): void {
  wakes.add(time);
  clearTimeout(timer);
  timer = setTimeout(wake, Math.max(0, Math.min(...wakes) - Date.now()) + MARGIN_MS);
}

function wake(): void {
  for (const time of wakes) if (time <= Date.now()) wakes.delete(time);
  for (const [lampId, { values }] of waiting) {
    for (const [setting, value] of values) if (isOver(value)) values.delete(setting);
    if (values.size === 0) waiting.delete(lampId);
  }
  notify();
  if (wakes.size > 0) wakeAt(Math.min(...wakes));
}

/** Sends a value to a lamp that answers, and keeps it for one that does not yet. */
export function chooseLampValues(
  hass: HomeAssistant,
  { switchId, lampId }: { switchId: string; lampId: string },
  data: LampValues,
): void {
  const entry = waiting.get(lampId) ?? {
    switchId,
    values: new Map<Setting, Value>(),
    wasOn: hass.states[switchId]?.state === "on",
    wasLit: hass.states[lampId]?.state === "on",
  };
  waiting.set(lampId, entry);
  const { brightness_pct, ...color } = data;
  const chosenAt = Date.now();
  if (brightness_pct !== undefined)
    entry.values.set("brightness", { data: { brightness_pct }, chosenAt });
  if (Object.keys(color).length > 0) entry.values.set("color", { data: color, chosenAt });
  if (!isAway(hass.states[lampId])) send(hass, lampId, entry);
  wakeAt(chosenAt + WAIT_MS);
  notify();
}

/** Nothing waits any more, because the light is switched off. */
export function forgetLampValues(lampIds: string[]): void {
  if (lampIds.filter((id) => waiting.delete(id)).length > 0) notify();
}

/** What to show in place of what the lamp reports: chosen, and not confirmed or given up yet. */
export function chosenFor(hass: HomeAssistant, lampId: string): LampValues {
  const isLampAway = isAway(hass.states[lampId]);
  const isUnconfirmed = ({ isConfirmed, sentAt = 0 }: Value): boolean =>
    !isConfirmed && Date.now() - sentAt < CONFIRM_MS;
  const shown = [...(waiting.get(lampId)?.values.values() ?? [])].filter(
    (value) => !isOver(value) && (isLampAway || isUnconfirmed(value)),
  );
  return Object.assign({}, ...shown.map(({ data }) => data)) as LampValues;
}
