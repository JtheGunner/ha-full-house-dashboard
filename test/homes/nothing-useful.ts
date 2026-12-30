import type { HomeAssistant } from "../../src/core/types";
import { fixtureHass } from "../fixture";
import { light, many, single } from "./parts";

const measured = (device: string, name: string, deviceClass: string, unit: string) => ({
  id: `sensor.${device}_${name}`,
  device,
  platform: `mystery_${device}`,
  attributes: { device_class: deviceClass, unit_of_measurement: unit },
});

/** Hundreds of sensors, and none of them is worth a question. */
export const nothingUseful = (): HomeAssistant =>
  fixtureHass({ kitchen: "Kitchen" }, [
    light("table", "kitchen"),
    ...["club", "quiz", "gadget"].flatMap((name) =>
      many(100, (index) => ({
        id: `sensor.${name}_${index}`,
        device: `${name}_${Math.ceil(index / 20)}`,
        platform: `mystery_${name}`,
      })),
    ),
    measured("car", "range", "distance", "km"),
    measured("scale", "weight", "weight", "g"),
    measured("copy", "size", "data_size", "GB"),
    ...["media_player", "light"].map((domain) =>
      single(domain, "browser", undefined, { platform: "browser_mod" }),
    ),
  ]);
