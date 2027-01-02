import type { HomeAssistant } from "../../src/core/types";
import { fixtureHass } from "../fixture";
import { light } from "./parts";
import { account, repository, speedTest } from "./topic-pages";

/** Two repositories and a speed test: too little for a page each, enough for one together. */
export const hobbyCoder = (): HomeAssistant =>
  fixtureHass({ living: "Living room" }, [
    light("lamp", "living"),
    ...account(),
    ...repository("notes"),
    ...repository("garden"),
    ...speedTest(),
  ]);
