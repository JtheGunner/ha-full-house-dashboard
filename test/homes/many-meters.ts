import type { HomeAssistant } from "../../src/core/types";
import { fixtureHass } from "../fixture";
import { light, many } from "./parts";

/** A house with a meter for each flat, all of one integration, beside a tank of another one. */
export const manyMeters = (count = 300): HomeAssistant =>
  fixtureHass({ cellar: "Cellar" }, [
    light("stairs", "cellar"),
    ...many(count, (index) => ({
      id: `sensor.meter_${index}`,
      device: `meter_${index}`,
      platform: "mystery_meters",
      attributes: { device_class: "water", unit_of_measurement: "m³" },
    })),
    {
      id: "sensor.tank",
      device: "tank",
      platform: "mystery_tank",
      attributes: { device_class: "volume_storage", unit_of_measurement: "L" },
    },
  ]);
