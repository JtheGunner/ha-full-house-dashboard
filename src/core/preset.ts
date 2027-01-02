import { entityIdOf, type EntityItem } from "./config";
import { conditionOf } from "./discovery/words";
import { domainOf, DURATIONS, reportedNumber, reportedState } from "./state";
import type { HassEntityRegistryEntry, HomeAssistant } from "./types";

/** What wears out or needs cleaning, by the sensor that tells its level. */
export interface DevicePart {
  sensor: string;
  reset?: string;
  /** Whether the sensor says what is used up, not what is left. */
  isUsed?: boolean;
  /** Other sensors of the same part, the best first. */
  also?: DevicePart[];
}

/** What the presets of all kinds of devices have in common. */
export interface DevicePreset {
  readings: string[];
  parts: DevicePart[];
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

/** What a sensor says about a part that wears out. */
export interface Level {
  /** What is left in percent, or a time. */
  value: number;
  /** Whether the value is a percentage; otherwise it is a time. */
  isPercent: boolean;
  /** Whether the sensor says what is used up, not what is left. */
  isUsed: boolean;
  isDue: boolean;
}

export interface PartLevel extends Level {
  /** Stands for the part, whichever of its sensors tells the level. */
  sensor: string;
  /** The sensor that tells this level. */
  source: string;
  reset?: string;
}

const DUE_PERCENT = 10;

export const isPercentage = (hass: HomeAssistant, sensor: string): boolean =>
  hass.states[sensor]?.attributes.unit_of_measurement === "%";

/**
 * The level of a part and whether it is due, or nothing while that is not known. The only place that
 * decides it, so that lists and popups agree.
 */
export function levelOf(hass: HomeAssistant, sensor: string, isUsed = false): Level | undefined {
  const reported = reportedNumber(hass, sensor);
  if (reported === undefined) return conditionIn(hass, sensor);
  // How long a part has been used does not say when it is due.
  if (!isPercentage(hass, sensor))
    return { value: reported, isPercent: false, isUsed, isDue: !isUsed && reported <= 0 };
  // Printers say with a negative number that they do not know the level.
  if (reported < 0) return undefined;
  const value = isUsed ? Math.max(0, 100 - reported) : reported;
  const limit = hass.states[sensor]?.attributes.marker_low_level;
  const isDue = value <= (typeof limit === "number" && limit >= 0 ? limit : DUE_PERCENT);
  return { value, isPercent: true, isUsed, isDue };
}

/** What says only whether a part or a supply is fine, such as a warning that the ink is low. */
function conditionIn(hass: HomeAssistant, sensor: string): Level | undefined {
  const word = reportedState(hass, sensor);
  if (word === undefined) return undefined;
  const isWarning = domainOf(sensor) === "binary_sensor";
  const condition = isWarning ? (word === "on" ? "due" : "fine") : conditionOf(word);
  if (!condition) return undefined;
  const isDue = condition === "due";
  return { value: isDue ? 0 : 1, isPercent: false, isUsed: false, isDue };
}

/** All sensors of a part, the best first. */
export const sensorsOf = ({ also = [], ...part }: DevicePart): DevicePart[] => [part, ...also];

/** What the sensors of a part say: the first that says it is due, else the first that is known. */
function levelOfPart(hass: HomeAssistant, part: DevicePart): PartLevel | undefined {
  const levels = sensorsOf(part).flatMap(({ sensor, isUsed }) => {
    const level = levelOf(hass, sensor, isUsed);
    return level ? [{ ...level, sensor: part.sensor, source: sensor, reset: part.reset }] : [];
  });
  return levels.find(({ isDue }) => isDue) ?? levels[0];
}

/** The parts with a known level, the most urgent first. */
export function partLevels(
  hass: HomeAssistant,
  { parts }: Pick<DevicePreset, "parts">,
): PartLevel[] {
  return parts
    .map((part) => levelOfPart(hass, part))
    .filter((level) => level !== undefined)
    .sort(
      (a, b) =>
        Number(b.isDue) - Number(a.isDue) ||
        Number(b.isPercent) - Number(a.isPercent) ||
        comparable(hass, a) - comparable(hass, b),
    );
}

/** The value of a level, times in one unit. */
function comparable(hass: HomeAssistant, { source, value, isPercent }: PartLevel): number {
  if (isPercent) return value;
  const unit = String(hass.states[source]?.attributes.unit_of_measurement);
  return value * (DURATIONS[unit] ?? DURATIONS.h!);
}

/**
 * The readings that can stand for the whole device, or nothing when the preset knows it only in
 * part. A device of another make may share a few keys, and what else it offers must not disappear.
 */
export const readingsOf = (preset: DevicePreset | undefined): string[] | undefined =>
  preset && preset.parts.length > 0 && preset.readings.length > 0 ? preset.readings : undefined;

/** What the upkeep shows. */
export const inUpkeep = ({ parts }: Pick<DevicePreset, "parts">): string[] =>
  parts.flatMap(sensorsOf).flatMap(({ sensor, reset }) => (reset ? [sensor, reset] : [sensor]));
