import type { HomeAssistant } from "../../src/core/types";
import { fixtureHass } from "../fixture";
import { light, many, socket } from "./parts";

const pool = { device: "pool", platform: "mystery_pool" };

/** A pool that fits no field, beside gadgets that say nothing. */
export const poolAndGadgets = (): HomeAssistant =>
  fixtureHass({ kitchen: "Kitchen" }, [
    light("table", "kitchen"),
    { ...pool, id: "sensor.pool_ph", attributes: { device_class: "ph" } },
    {
      ...pool,
      id: "sensor.pool_flow",
      attributes: { device_class: "volume_flow_rate", unit_of_measurement: "m³/h" },
    },
    ...many(40, (index) => ({
      id: `sensor.gadget_${index}`,
      device: `gadget_${Math.ceil(index / 10)}`,
      platform: "mystery_gadget",
    })),
    ...socket("coffee", "kitchen"),
  ]);
