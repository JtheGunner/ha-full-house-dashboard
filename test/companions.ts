import type { FixtureEntity } from "./fixture";
import { tracker } from "./presence";

const PLACE = { latitude: 46.1, longitude: 7.1, gps_accuracy: 5 };

/** An invented car that tells a lot, also where it is and where it goes. */
export const car = (state = "Office", rest: Partial<FixtureEntity> = {}): FixtureEntity[] =>
  [
    tracker("roadster", state, { type: "gps", attributes: PLACE }),
    tracker("roadster_route", "Secret lake", { type: "gps", key: "route", attributes: PLACE }),
    {
      id: "sensor.roadster_odometer",
      state: "1200",
      key: "odometer",
      attributes: {
        friendly_name: "Roadster Odometer",
        device_class: "distance",
        unit_of_measurement: "km",
      },
    },
    {
      id: "sensor.roadster_address",
      state: "Secret street 1",
      key: "address",
      attributes: { friendly_name: "Roadster Address" },
    },
  ].map((entity) => ({ ...entity, device: "roadster", deviceName: "Roadster", ...rest }));

/** The collar of an invented dog. */
export const dog = (state = "home"): FixtureEntity[] =>
  [
    tracker("rex", state, { type: "gps", key: "pet", attributes: PLACE }),
    {
      id: "sensor.rex_battery",
      state: "80",
      attributes: { device_class: "battery", unit_of_measurement: "%" },
    },
  ].map((entity) => ({ ...entity, device: "rex", deviceName: "Rex" }));
