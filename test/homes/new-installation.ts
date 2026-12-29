import type { HomeAssistant } from "../../src/core/types";
import { fixtureHass } from "../fixture";
import { contact, EDITABLE, light, list, many, single, unregistered } from "./parts";

/** The first evening: some devices, no areas, and what Home Assistant creates by itself. */
export const newInstallation = (): HomeAssistant =>
  fixtureHass({}, [
    ...many(5, (index) => light(`lamp_${index}`)),
    single("climate", "heating"),
    single("media_player", "speaker"),
    ...contact("door"),
    ...contact("window"),
    list("shopping_list", EDITABLE, { platform: "shopping_list" }),
    unregistered("person.owner", "home"),
    unregistered("sun.sun", "above_horizon"),
    unregistered("zone.home", "1"),
  ]);
