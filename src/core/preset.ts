import { entityIdOf, type EntityItem } from "./config";
import { domainOf, isUnavailable } from "./state";
import type { HassEntityRegistryEntry, HomeAssistant } from "./types";

/** What the presets of all kinds of devices have in common. */
export interface DevicePreset {
  readings: string[];
  /** What wears out or needs cleaning, by the sensor that tells what is left of it. */
  parts: { sensor: string; reset?: string }[];
}

export interface Recognised {
  /** Everything that was recognised, as `<domain>.<key>`. */
  keys: string[];
  /** The entities with these keys, without hidden ones. */
  all: (domain: string, keys: string[]) => string[];
  /** The best of several; when the user has hidden it, no other takes its place. */
  best: (domain: string, keys: string[]) => string[];
}

/**
 * Finds entities by the key `keyOf` gives them; those without one are not recognised. When several
 * share a key, the one with the shortest id counts, whether it is hidden or not.
 */
export function recognise(
  hass: HomeAssistant,
  hide: EntityItem[],
  keyOf: (entry: HassEntityRegistryEntry) => string | undefined,
): Recognised {
  const hiddenIds = new Set(hide.map(entityIdOf));
  const byKey = new Map<string, string>();
  for (const entry of Object.values(hass.entities)) {
    if (hass.states[entry.entity_id] === undefined) continue;
    const ownKey = keyOf(entry);
    if (!ownKey) continue;
    const key = `${domainOf(entry.entity_id)}.${ownKey}`;
    const known = byKey.get(key);
    if (known === undefined || entry.entity_id.length < known.length)
      byKey.set(key, entry.entity_id);
  }
  const isShown = (id: string): boolean => !hiddenIds.has(id) && !hass.entities[id]?.hidden;
  const existing = (domain: string, keys: string[]): string[] =>
    keys.map((key) => byKey.get(`${domain}.${key}`)).filter((id) => id !== undefined);
  return {
    keys: [...byKey.keys()],
    all: (domain, keys) => existing(domain, keys).filter(isShown),
    best: (domain, keys) => existing(domain, keys).slice(0, 1).filter(isShown),
  };
}

export interface PartLevel {
  sensor: string;
  reset?: string;
  value: number;
  /** Whether the value is a percentage; otherwise it is a time. */
  isPercent: boolean;
  isDue: boolean;
}

export const DUE_PERCENT = 10;

export const isPercentage = (hass: HomeAssistant, sensor: string): boolean =>
  hass.states[sensor]?.attributes.unit_of_measurement === "%";

/** The parts with a known level, the most urgent first. */
export function partLevels(hass: HomeAssistant, preset: DevicePreset): PartLevel[] {
  return preset.parts
    .flatMap(({ sensor, reset }) => {
      const state = hass.states[sensor];
      const value =
        state && !isUnavailable(state) && state.state !== "" ? Number(state.state) : NaN;
      if (!Number.isFinite(value)) return [];
      const isPercent = isPercentage(hass, sensor);
      return [{ sensor, reset, value, isPercent, isDue: value <= (isPercent ? DUE_PERCENT : 0) }];
    })
    .sort(
      (a, b) =>
        Number(b.isDue) - Number(a.isDue) ||
        Number(b.isPercent) - Number(a.isPercent) ||
        a.value - b.value,
    );
}

/**
 * The readings that can stand for the whole device, or nothing when the preset knows it only in
 * part. A device of another make may share a few keys, and what else it offers must not disappear.
 */
export const readingsOf = (preset: DevicePreset | undefined): string[] | undefined =>
  preset && preset.parts.length > 0 && preset.readings.length > 0 ? preset.readings : undefined;

/** What the upkeep shows of the preset. */
export const inUpkeep = ({ parts }: DevicePreset): string[] =>
  parts.flatMap(({ sensor, reset }) => (reset ? [sensor, reset] : [sensor]));
