import type { HomeAssistant } from "../../src/core/types";
import { developer } from "./developer";
import { empty } from "./empty";
import { everythingOffline } from "./everything-offline";
import { familyHouse } from "./family-house";
import { hobbyCoder } from "./hobby-coder";
import { largeHome } from "./large-home";
import { manyMeters } from "./many-meters";
import { newInstallation } from "./new-installation";
import { nothingUseful } from "./nothing-useful";
import { onlyRouter } from "./only-router";
import { poolAndGadgets } from "./pool-and-gadgets";
import { serverRoom } from "./server-room";
import { sharedFlat } from "./shared-flat";
import { smallFlat } from "./small-flat";
import { thirtyContacts } from "./thirty-contacts";
import { unknownIntegrations } from "./unknown-integrations";
import { watchAndServer } from "./watch-and-server";

/** Invented homes, as different from each other as real ones. */
export const HOMES: Record<string, () => HomeAssistant> = {
  smallFlat,
  familyHouse,
  largeHome: () => largeHome(),
  newInstallation,
  sharedFlat,
  thirtyContacts,
  unknownIntegrations,
  everythingOffline,
  watchAndServer,
  poolAndGadgets,
  developer,
  hobbyCoder,
  serverRoom,
  onlyRouter,
  nothingUseful,
  manyMeters: () => manyMeters(),
  empty,
};
