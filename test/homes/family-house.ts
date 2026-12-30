import type { HomeAssistant } from "../../src/core/types";
import { fixtureHass } from "../fixture";
import {
  button,
  calendar,
  contact,
  detector,
  EDITABLE,
  light,
  list,
  machine,
  many,
  single,
  socket,
  unregistered,
} from "./parts";

const AREAS = {
  living: "Living room",
  kitchen: "Kitchen",
  laundry: "Laundry",
  garage: "Garage",
  garden: "Garden",
};

/** An alarm system, appliances of three makers, a garden and the calendars of a family. */
export const familyHouse = (): HomeAssistant =>
  fixtureHass(AREAS, [
    ...Object.keys(AREAS).map((area) => light(`${area}_light`, area)),
    single("climate", "living_heating", "living"),
    { ...detector("window", "living_heating", "living"), id: "binary_sensor.heating_window" },
    single("alarm_control_panel", "alarm"),
    ...contact("front_door"),
    ...contact("terrace_door", "living"),
    ...contact("kitchen_window", "kitchen"),
    single("cover", "garage_door", "garage", { attributes: { device_class: "garage" } }),
    detector("smoke", "smoke_living", "living"),

    ...machine("dishwasher", "home_connect", "kitchen"),
    ...machine("washer", "miele", "laundry"),
    button("pause", "washer", "laundry"),
    { ...detector("door", "washer", "laundry"), id: "binary_sensor.washer_door" },
    ...machine("dryer", "whirlpool", "laundry"),
    ...socket("washer_plug", "laundry"),
    // Beside the dishwasher this one is taken for its socket; `topics.switchable` gives it back.
    ...socket("coffee", "kitchen"),
    ...socket("tv_plug", "living"),
    single("number", "fridge", "kitchen"),
    { ...detector("door", "fridge", "kitchen"), id: "binary_sensor.fridge_door" },

    single("lawn_mower", "mower", "garden"),
    calendar("mower", { device: "mower", area: "garden", platform: "mower" }),
    ...many(3, (index) => single("plant", `herb_${index}`, "garden")),

    calendar("family"),
    calendar("waste", { device: "waste", service: true, platform: "waste" }),
    calendar("workdays", { device: "workday", service: true, platform: "workday" }),
    list("shopping_list", EDITABLE, { platform: "shopping_list" }),
    unregistered("person.alex", "home"),
    unregistered("person.mia", "not_home"),
  ]);
