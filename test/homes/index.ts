import type { HomeAssistant } from "../../src/core/types";
import { empty } from "./empty";
import { everythingOffline } from "./everything-offline";
import { familyHouse } from "./family-house";
import { largeHome } from "./large-home";
import { newInstallation } from "./new-installation";
import { sharedFlat } from "./shared-flat";
import { smallFlat } from "./small-flat";
import { thirtyContacts } from "./thirty-contacts";
import { unknownIntegrations } from "./unknown-integrations";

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
  empty,
};
