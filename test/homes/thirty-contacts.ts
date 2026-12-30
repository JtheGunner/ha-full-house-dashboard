import type { HomeAssistant } from "../../src/core/types";
import { fixtureHass } from "../fixture";
import { contact, detector, many, single } from "./parts";

/** Every window has a contact, none has an area; the front door has a lock with a contact. */
export const thirtyContacts = (): HomeAssistant =>
  fixtureHass({}, [
    ...many(30, (index) => contact(`window_${index}`)),
    single("lock", "front"),
    { ...detector("door", "front"), id: "binary_sensor.front_contact" },
  ]);
