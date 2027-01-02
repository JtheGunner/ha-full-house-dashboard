import type { FullHouseConfig } from "./config";
import type { LocaleKey } from "./i18n";
import { areaIdOf } from "./assumed-rooms";
import { changeSettings } from "./settings-edit";
import type { HomeAssistant } from "./types";

type Pairs = NonNullable<FullHouseConfig["light_pairs"]>;

const change = (config: FullHouseConfig, light_pairs: Pairs): FullHouseConfig =>
  changeSettings(config, { light_pairs });

/** The entries without those that have one of these lights, also the ones that say no to a pair. */
const without = ({ light_pairs = {} }: FullHouseConfig, ids: string[]): Pairs =>
  Object.fromEntries(
    Object.entries(light_pairs).filter((entry) => !entry.some((id) => ids.includes(String(id)))),
  );

/** Makes a lamp and its switch one light. */
export const connectLights = (
  config: FullHouseConfig,
  switchId: string,
  lampId: string,
): FullHouseConfig =>
  change(config, { ...without(config, [switchId, lampId]), [switchId]: lampId });

/** Makes them two lights again, or keeps them apart; the dashboard does not ask about them then. */
export const keepLightsApart = (config: FullHouseConfig, switchId: string): FullHouseConfig =>
  change(config, { ...config.light_pairs, [switchId]: false });

/** The pairs of the user, also those that have no effect at the moment. */
export const storedPairs = ({ light_pairs = {} }: FullHouseConfig): [string, string][] =>
  Object.entries(light_pairs).filter((entry): entry is [string, string] => entry[1] !== false);

/** Why two lights cannot be connected, if so. */
export function pairProblem(
  hass: HomeAssistant,
  config: FullHouseConfig,
  switchId: string,
  lampId: string,
): LocaleKey | undefined {
  if (switchId === lampId) return "pair_same";
  const taken = storedPairs(config).flat();
  if (taken.includes(switchId) || taken.includes(lampId)) return "pair_taken";
  return areaIdOf(hass, switchId) === areaIdOf(hass, lampId) ? undefined : "pair_other_area";
}
