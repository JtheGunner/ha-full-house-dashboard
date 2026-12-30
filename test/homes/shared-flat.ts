import type { HomeAssistant } from "../../src/core/types";
import { fixtureHass } from "../fixture";
import { combining, person, template, tracker } from "../presence";
import { contact, light, single } from "./parts";

/** Three people whose phones are known in different ways, in a network with devices of its own. */
export const sharedFlat = (): HomeAssistant =>
  fixtureHass({ living: "Living room", hall: "Hall" }, [
    light("living_light", "living"),
    light("hall_light", "hall"),
    single("lock", "front", "hall"),
    ...contact("living_window", "living"),

    person("ada", "home", ["ada_phone", "ada_wifi"], "ada_wifi"),
    tracker("ada_phone", "not_home", { type: "gps", device: "ada_phone" }),
    tracker("ada_wifi", "home", { device: "ada_wifi" }),
    combining("group.ada", "home", ["device_tracker.ada_phone", "device_tracker.ada_wifi"]),

    person("ben", "home", ["ben_wifi"], "ben_wifi"),
    tracker("ben_wifi", "home", { device: "ben_phone" }),
    tracker("ben_phone", "not_home", { type: "gps", device: "ben_phone" }),

    person("cleo", "not_home", ["cleo_wifi"], "cleo_wifi"),
    tracker("cleo_wifi", "not_home", { device: "cleo_wifi" }),

    template("anybody", "on"),
    // A network knows more than people.
    tracker("switch", "home", { device: "switch" }),
    tracker("access_point", "home", { device: "access_point" }),
  ]);
