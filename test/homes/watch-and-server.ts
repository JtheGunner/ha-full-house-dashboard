import type { HomeAssistant } from "../../src/core/types";
import { fixtureHass } from "../fixture";
import { light } from "./parts";

const watch = { device: "watch", platform: "mystery_watch", service: true };
const server = { device: "server", platform: "mystery_server" };

/** Somebody with a watch and a server that no rule knows by name. */
export const watchAndServer = (): HomeAssistant =>
  fixtureHass({ study: "Study" }, [
    light("desk", "study"),
    {
      ...watch,
      id: "sensor.watch_steps",
      key: "steps",
      attributes: { unit_of_measurement: "steps" },
    },
    {
      ...watch,
      id: "sensor.watch_distance",
      key: "distance",
      attributes: { device_class: "distance", unit_of_measurement: "km" },
    },
    {
      ...watch,
      id: "sensor.watch_pulse",
      key: "resting_heart_rate",
      attributes: { unit_of_measurement: "bpm" },
    },
    {
      ...server,
      id: "sensor.server_size",
      attributes: { device_class: "data_size", unit_of_measurement: "GB" },
    },
    {
      ...server,
      id: "sensor.server_load",
      key: "cpu_load",
      attributes: { unit_of_measurement: "%" },
    },
    {
      ...server,
      id: "binary_sensor.server_problem",
      category: "diagnostic",
      attributes: { device_class: "problem" },
    },
  ]);
