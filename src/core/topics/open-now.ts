import type { PopupTarget } from "../../popup/controller";
import type { FullHouseConfig } from "../config";
import type { Discovery } from "../discovery/discovery";
import type { Home } from "../home-model";
import { t } from "../i18n";
import { isActive, reportedState } from "../state";
import type { HomeAssistant } from "../types";
import { findingsOf, openIn, silentOpeningsIn, unsureOpenings } from "./security";

export const OPEN_ICON = "mdi:window-open-variant";

const openAmong = (hass: HomeAssistant, ids: string[]): string[] =>
  ids.filter((id) => isActive(hass.states[id]));

/** Those of which nobody knows whether they are open. */
const silentAmong = (hass: HomeAssistant, ids: string[]): string[] =>
  ids.filter((id) => reportedState(hass, id) === undefined);

/**
 * What stands open now, one entity for each. Without the topic Security these are the contacts of
 * the rooms, else what the topic watches and the contacts of which nobody knows where they belong.
 * `silent` cannot be reached; `total` is 0 in a home without contacts.
 */
export function openNow(
  hass: HomeAssistant,
  config: FullHouseConfig,
  home: Home,
  discovery: Discovery,
): { open: string[]; silent: string[]; total: number } {
  if (config.topics?.hide?.includes("security")) {
    const contacts = home.rooms.flatMap(({ openings }) => openings);
    return {
      open: openAmong(hass, contacts),
      silent: silentAmong(hass, contacts),
      total: contacts.length,
    };
  }
  const findings = findingsOf(hass, config, discovery.items.security);
  const unsure = unsureOpenings(discovery);
  return {
    open: [...openIn(findings), ...openAmong(hass, unsure)],
    silent: [...silentOpeningsIn(findings), ...silentAmong(hass, unsure)],
    total: findings.openings.length + unsure.length,
  };
}

/**
 * What may be said to be open or closed: `openNow`, and the contacts of which nobody knows where
 * they belong also without the topic Security, where the header does not count them.
 */
export function openOrUnsureNow(
  hass: HomeAssistant,
  config: FullHouseConfig,
  home: Home,
  discovery: Discovery,
): { open: string[]; silent: string[]; hasContacts: boolean } {
  const { open, silent, total } = openNow(hass, config, home, discovery);
  const unsure = unsureOpenings(discovery);
  return {
    open: [...new Set([...open, ...openAmong(hass, unsure)])],
    silent: [...new Set([...silent, ...silentAmong(hass, unsure)])],
    hasContacts: total > 0 || unsure.length > 0,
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
