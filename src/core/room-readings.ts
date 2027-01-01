/**
 * What stands for a device that no other list of a room shows: a meter, a sensor for the air, a
 * button, a charger. Told by kind, class and unit, never by its name or by the integration.
 */
import { domainOf } from "./state";
import type { HassEntityRegistryEntry, HomeAssistant } from "./types";

/** At most this many values stand on one card. */
const MAX_VALUES = 3;

/** What people want to know at home, the most wanted first. Each line is one thing to know. */
const WANTED = [
  ["temperature"],
  ["humidity"],
  ["carbon_dioxide"],
  ["pm25", "aqi"],
  ["volatile_organic_compounds", "volatile_organic_compounds_parts"],
  ["moisture"],
  ["ph"],
  ["volume_storage"],
  ["energy_storage"],
  ["power"],
  ["energy"],
  ["water"],
  ["gas"],
  ["volume_flow_rate"],
  ["precipitation"],
  ["precipitation_intensity"],
  ["wind_speed"],
  ["pm10"],
  ["pm1", "pm4"],
  ["illuminance"],
  ["irradiance"],
  ["conductivity"],
  ["sound_pressure"],
  ["atmospheric_pressure"],
  ["pressure"],
  ["distance"],
  ["carbon_monoxide"],
  ["nitrogen_dioxide"],
  ["ozone"],
];
const rankOf = new Map(WANTED.flatMap((line, rank) => line.map((name) => [name, rank] as const)));

/** Somebody's body and whereabouts belong to that person, not to a room. */
const PERSONAL_CLASSES = ["weight", "blood_glucose_concentration", "speed"];
const PERSONAL_UNITS = ["bpm", "steps", "mmHg"];
/** What a computer or a router measures. */
const COMPUTER_CLASSES = ["data_size", "data_rate"];
/** Kinds that one operates and that have no list of their own, the most telling first. */
const OPERATED = ["button", "scene", "select", "number", "remote", "input_button"];
/** Reports of a device that has nothing better to say. */
const TOLD_CLASSES = ["running", "vibration", "sound", "cold", "heat", "light", "plug", "moving"];

interface Entity {
  id: string;
  domain: string;
  deviceClass: string;
  unit: string;
  key: string;
}

const textOf = (value: unknown): string => (typeof value === "string" ? value : "");

const entityOf = (hass: HomeAssistant, entry: HassEntityRegistryEntry): Entity => {
  const { device_class, unit_of_measurement } = hass.states[entry.entity_id]!.attributes;
  return {
    id: entry.entity_id,
    domain: domainOf(entry.entity_id),
    deviceClass: textOf(device_class),
    unit: textOf(unit_of_measurement),
    key: entry.translation_key ?? "",
  };
};

/** Of several that say the same, the one with the shortest key is that of the whole device. */
const shortest = (a: Entity, b: Entity): number =>
  a.key.length - b.key.length || a.id.length - b.id.length || a.id.localeCompare(b.id);

/**
 * The values that stand for a device, the first of which leads to its popup; empty when it says
 * nothing to the people in the room.
 */
export function readingsOfDevice(
  hass: HomeAssistant,
  entries: HassEntityRegistryEntry[],
): string[] {
  const all = entries.map((entry) => entityOf(hass, entry));
  const sensors = all.filter(({ domain }) => domain === "sensor");
  const isPersonal = all.some(
    ({ domain, deviceClass, unit }) =>
      domain === "device_tracker" ||
      (domain === "sensor" &&
        (PERSONAL_CLASSES.includes(deviceClass) || PERSONAL_UNITS.includes(unit))),
  );
  if (isPersonal || sensors.some((sensor) => COMPUTER_CLASSES.includes(sensor.deviceClass)))
    return [];

  const presses = all.filter(({ domain }) => domain === "event").sort(shortest);
  if (presses.length > 0) return [presses[0]!.id];

  const best = new Map<number, Entity>();
  for (const sensor of sensors) {
    const rank = rankOf.get(sensor.deviceClass);
    if (rank === undefined) continue;
    const known = best.get(rank);
    if (!known || shortest(sensor, known) < 0) best.set(rank, sensor);
  }
  if (best.size > 0)
    return [...best]
      .sort(([a], [b]) => a - b)
      .slice(0, MAX_VALUES)
      .map(([, { id }]) => id);

  for (const domain of OPERATED) {
    const [first] = all.filter((entity) => entity.domain === domain).sort(shortest);
    if (first) return [first.id];
  }
  const told = all
    .filter(
      ({ domain, deviceClass }) =>
        (domain === "binary_sensor" && (!deviceClass || TOLD_CLASSES.includes(deviceClass))) ||
        (domain === "sensor" && deviceClass === "enum"),
    )
    .sort(shortest);
  return told.slice(0, 1).map(({ id }) => id);
}
