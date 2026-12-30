import type { PopupTarget } from "../../popup/controller";
import type { FullHouseConfig } from "../config";
import type { Discovery } from "../discovery/discovery";
import type { Home } from "../home-model";
import { t } from "../i18n";
import { isActive, reportedState } from "../state";
import type { HomeAssistant } from "../types";
import { findingsOf, openIn, silentOpeningsIn, unsureOpenings } from "./security";

export const OPEN_ICON = "mdi:window-open-variant";

/**
 * What stands open now, one entity for each. Without the topic Security these are the contacts of
 * the rooms, else what the topic watches and the contacts of which nobody knows where they belong.
 * `silent` cannot be reached; `total` is 0 in a home without contacts.
 *
 * Without the topic, `silent` also has the contacts beyond the rooms of which nobody knows where
 * they belong, unless they are closed: nothing may then claim that all is closed.
 */
export function openNow(
  hass: HomeAssistant,
  config: FullHouseConfig,
  home: Home,
  discovery: Discovery,
): { open: string[]; silent: string[]; total: number } {
  const isOn = (id: string): boolean => isActive(hass.states[id]);
  const isUnknown = (id: string): boolean => reportedState(hass, id) === undefined;
  const unsure = unsureOpenings(discovery);
  if (config.topics?.hide?.includes("security")) {
    const contacts = home.rooms.flatMap(({ openings }) => openings);
    return {
      open: contacts.filter(isOn),
      silent: [
        ...contacts.filter(isUnknown),
        ...unsure.filter((id) => !contacts.includes(id) && reportedState(hass, id) !== "off"),
      ],
      total: contacts.length,
    };
  }
  const findings = findingsOf(hass, config, discovery.items.security);
  return {
    open: [...openIn(findings), ...unsure.filter(isOn)],
    silent: [...silentOpeningsIn(findings), ...unsure.filter(isUnknown)],
    total: findings.openings.length + unsure.length,
  };
}

/** The list of what stands open, or with `isSilent` of what cannot be reached. */
export function openingsList(
  hass: HomeAssistant,
  entities: string[],
  isSilent: boolean,
): Extract<PopupTarget, { title: string }> {
  return {
    title: t(hass, isSilent ? "title_not_reachable" : "title_open"),
    icon: isSilent ? "mdi:help-circle-outline" : OPEN_ICON,
    entities,
    kind: "cover",
  };
}
