import type { HomeAssistant } from "../../src/core/types";
import { fixtureHass } from "../fixture";
import { offline } from "./changes";
import { calendar, contact, detector, light, machine, single, vacuum } from "./parts";

/** After a restart without a network: nothing can be reached, and everything keeps its place. */
export const everythingOffline = (): HomeAssistant =>
  offline(
    fixtureHass({ studio: "Studio", bath: "Bathroom" }, [
      light("studio_light", "studio"),
      light("bath_light", "bath"),
      ...vacuum("robot", "studio"),
      ...machine("washer", "smartthings", "bath"),
      ...contact("entrance", "studio"),
      detector("carbon_monoxide", "boiler", "bath"),
      single("alarm_control_panel", "alarm"),
      calendar("shared"),
    ]),
  );
