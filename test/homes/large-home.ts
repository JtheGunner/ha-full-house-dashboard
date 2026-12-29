import type { HomeAssistant } from "../../src/core/types";
import { fixtureHass, type FixtureEntity } from "../fixture";
import {
  button,
  calendar,
  contact,
  detector,
  EDITABLE,
  level,
  light,
  list,
  machine,
  many,
  single,
  socket,
  unregistered,
  vacuum,
} from "./parts";

const AREAS = {
  living: "Wohnzimmer",
  kitchen: "Küche",
  bedroom: "Schlafzimmer",
  bath: "Badezimmer",
  entrance: "Eingang",
  online: "Online-Dienste",
};
const ROOMS = ["living", "kitchen", "bedroom", "bath", "entrance"];
const VALUES_PER_DEVICE = 30;

/** What the integrations of developers add: values without a meaning for the people in a home. */
const technicalSensors = (count: number): FixtureEntity[] =>
  many(count, (index) => {
    const device = `repository_${Math.ceil(index / VALUES_PER_DEVICE)}`;
    return {
      id: `sensor.${device}_value_${index}`,
      device,
      service: true,
      state: String(index),
      key: ["stars", "open_issues", "duration", "failed", "last_run"][index % 5],
      platform: index % 3 === 0 ? "builds" : "repositories",
      attributes: index % 5 === 2 ? { device_class: "duration", unit_of_measurement: "s" } : {},
    };
  });

/** A server that is "running" as well, but no machine of the household. */
const server = (name: string): FixtureEntity[] => [
  {
    id: `sensor.${name}`,
    device: name,
    key: "status",
    platform: "servers",
    attributes: { device_class: "enum", options: ["running", "stopped", "paused"] },
  },
  {
    id: `sensor.${name}_uptime`,
    device: name,
    key: "uptime",
    platform: "servers",
    attributes: { device_class: "timestamp" },
  },
];

/** The invented home of `dev/` with its awkward parts, and the technical sensors of a developer. */
export const largeHome = (technicalCount = 1500): HomeAssistant =>
  fixtureHass(AREAS, [
    ...ROOMS.flatMap((area) => [
      light(`${area}_ceiling`, area),
      single("climate", `${area}_heating`, area),
      { ...detector("window", `${area}_heating`, area), id: `binary_sensor.${area}_detection` },
      single("switch", `${area}_lock`, area, { device: `${area}_heating`, key: "child_lock" }),
    ]),
    single("cover", "curtain", "living", { attributes: { device_class: "curtain" } }),
    single("media_player", "tv", "living"),
    ...many(20, (index) =>
      single("switch", `robot_setting_${index}`, "living", { device: "robot" }),
    ),
    ...vacuum("robot", "living"),
    detector("motion", "radar", "living"),
    ...["living", "kitchen", "bedroom"].flatMap((area) => contact(`${area}_window`, area)),
    single("lock", "front", "entrance"),
    { ...detector("door", "front", "entrance"), id: "binary_sensor.front_contact" },
    detector("moisture", "bath_leak", "bath"),
    single("fan", "purifier", "kitchen"),
    level("filter_life_remaining", "purifier", "kitchen"),
    level("filter_hours_used", "purifier", "kitchen", {
      attributes: { unit_of_measurement: "h" },
    }),
    unregistered("plant.palm"),
    unregistered("plant.fern"),

    ...["washer", "dryer"].flatMap((name) => [
      ...machine(name, "ha_washdata", "bath"),
      { ...button("mark_unloaded", name, "bath"), platform: "ha_washdata" },
      ...socket(`${name}_plug`, "bath"),
    ]),
    ...["black", "cyan"].map((ink) =>
      level("marker", "printer", "living", { id: `sensor.printer_${ink}` }),
    ),
    {
      id: "sensor.printer",
      device: "printer",
      area: "living",
      key: "printer",
      attributes: { device_class: "enum", options: ["idle", "printing", "stopped"] },
    },

    calendar("family"),
    calendar("weeks"),
    calendar("holidays", { device: "holidays", service: true, platform: "holiday" }),
    list("home", EDITABLE),
    ...many(83, (index) =>
      list(`tickets_${index}`, 0, { device: "tickets", service: true, platform: "tickets" }),
    ),
    unregistered("person.alex", "home"),
    single("media_player", "radio", "online", { service: true }),
    ...["alpha", "beta"].flatMap(server),
    ...technicalSensors(technicalCount),
  ]);
