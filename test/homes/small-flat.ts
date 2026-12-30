import type { HomeAssistant } from "../../src/core/types";
import { fixtureHass } from "../fixture";
import { light, many, reading, single, unregistered, vacuum } from "./parts";

/** Lights, a speaker and a robot vacuum: nothing that needs a topic. */
export const smallFlat = (): HomeAssistant =>
  fixtureHass({ living: "Living room", bedroom: "Bedroom" }, [
    ...many(4, (index) => light(`living_${index}`, "living")),
    ...many(2, (index) => light(`bedroom_${index}`, "bedroom")),
    single("media_player", "speaker", "living"),
    ...vacuum("robot", "living"),
    reading("temperature", "bedroom_air", "bedroom"),
    unregistered("person.alex", "home"),
    unregistered("sun.sun", "above_horizon"),
  ]);
