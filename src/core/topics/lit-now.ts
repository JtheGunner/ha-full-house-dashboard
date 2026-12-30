import type { PopupTarget } from "../../popup/controller";
import type { Home } from "../home-model";
import { t } from "../i18n";
import { isActive } from "../state";
import type { HomeAssistant } from "../types";

export const LIGHTS_ICON = "mdi:lightbulb-group-outline";

/** The lights of the rooms that are on, and how many there are. */
export function litNow(hass: HomeAssistant, home: Home): { lit: string[]; total: number } {
  const lights = home.rooms.flatMap((room) => room.lights);
  return { lit: lights.filter((id) => isActive(hass.states[id])), total: lights.length };
}

/** The list of the lights that are on, with the button that switches them all off. */
export function litList(
  hass: HomeAssistant,
  entities: string[],
): Extract<PopupTarget, { title: string }> {
  return {
    title: t(hass, "title_lights_on", { count: entities.length }),
    icon: LIGHTS_ICON,
    entities,
    kind: "light",
    allOff: true,
  };
}
