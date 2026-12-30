import type { HomeAssistant } from "../../src/core/types";
import { fixtureHass } from "../fixture";
import { light, many } from "./parts";

/** A house with a meter for each flat, all of one integration, beside a tank of another one. */
export const manyMeters = (count = 300, platform = "mystery_meters"): HomeAssistant =>
  fixtureHass({ cellar: "Cellar" }, [
    light("stairs", "cellar"),
    ...many(count, (index) => ({
      id: `sensor.meter_${index}`,
      device: `meter_${index}`,
      platform,
      attributes: { device_class: "water", unit_of_measurement: "m³" },
    })),
    {
      id: "sensor.tank",
      device: "tank",
      platform: "mystery_tank",
      attributes: { device_class: "volume_storage", unit_of_measurement: "L" },
    },
  ]);

const CLASSES = ["water", "gas", "volume", "volume_storage", "volume_flow_rate", "ph", "monetary"];

/** Devices that one carrier brings along, in every combination of what they can measure. */
export const manyKinds = (count = 4000): HomeAssistant =>
  fixtureHass(
    {},
    many(count, (device) =>
      CLASSES.filter((_, bit) => ((device % 127) + 1) & (1 << bit)).map((name) => ({
        id: `sensor.device_${device}_${name}`,
        device: `device_${device}`,
        platform: "mqtt",
        attributes: { device_class: name },
      })),
    )
      .flat()
      .slice(0, count),
  );
