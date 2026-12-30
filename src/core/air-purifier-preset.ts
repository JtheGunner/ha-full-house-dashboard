import type { EntityItem } from "./config";
import { recognise, type DevicePreset } from "./preset";
import { domainOf } from "./state";
import type { HassEntityRegistryEntry, HomeAssistant } from "./types";

/**
 * The filters of an air purifier, by what is left of them, and their reset button. The keys come
 * from `xiaomi_miio` in Home Assistant; whatever uses the same keys is recognised as well.
 */
const PARTS: { sensor: string; resets: string[] }[] = [
  { sensor: "filter_life_remaining", resets: [] },
  { sensor: "dust_filter_life_remaining", resets: ["reset_dust_filter"] },
  { sensor: "upper_filter_life_remaining", resets: ["reset_upper_filter"] },
];

/** The keys of the buttons that reset a filter, by the key of its sensor; undefined for no known filter. */
export const purifierPartResets = (sensorKey: string): string[] | undefined =>
  PARTS.find(({ sensor }) => sensor === sensorKey)?.resets;

/** The keys of all sensors for the same filter, the best first. */
const SAME_FILTER = [
  ["filter_life_remaining", "filter_left_time", "filter_hours_used"],
  ["dust_filter_life_remaining", "dust_filter_life_remaining_days"],
  ["upper_filter_life_remaining", "upper_filter_life_remaining_days"],
];

/** The keys of all sensors for the same filter as this one; undefined for no known filter. */
export const purifierPartSensors = (sensorKey: string): string[] | undefined =>
  SAME_FILTER.find((sensors) => sensors.includes(sensorKey));

/** Marks a reading that is recognised by its `device_class`; no key of an integration has a colon. */
const CLASS = "class:";

/** Each line is one reading, the best way to recognise it first. */
const READINGS = [
  ["aqi", `${CLASS}pm25`],
  [`${CLASS}pm10`],
  [`${CLASS}temperature`],
  [`${CLASS}humidity`],
  [`${CLASS}carbon_dioxide`],
];

/** What the preset recognises on an air purifier, or nothing when it knows none of its filters. */
export function airPurifierPreset(
  hass: HomeAssistant,
  entityId: string,
  hide: EntityItem[] = [],
): DevicePreset | undefined {
  const fan = hass.entities[entityId];
  if (domainOf(entityId) !== "fan" || !fan?.device_id) return undefined;
  const { all, best } = recognise(hass, hide, (entry) =>
    entry.device_id === fan.device_id
      ? entry.translation_key || classKeyOf(hass, entry, fan)
      : undefined,
  );
  const parts = PARTS.flatMap(({ sensor: key, resets }) =>
    best("sensor", [key]).map((sensor) => ({ sensor, reset: all("button", resets)[0] })),
  );
  // Temperature and humidity alone do not make a purifier out of a fan.
  if (parts.length === 0) return undefined;
  return { parts, readings: READINGS.flatMap((keys) => best("sensor", keys)) };
}

/**
 * Common readings such as the temperature often have no key, only a `device_class`. That says
 * enough when the reading comes from the integration of the fan itself; others may add sensors to
 * the same device.
 */
function classKeyOf(
  hass: HomeAssistant,
  entry: HassEntityRegistryEntry,
  fan: HassEntityRegistryEntry,
): string | undefined {
  const deviceClass = hass.states[entry.entity_id]?.attributes.device_class;
  return fan.platform && entry.platform === fan.platform && typeof deviceClass === "string"
    ? `${CLASS}${deviceClass}`
    : undefined;
}
