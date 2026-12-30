import { entityIdOf, type EntityItem, type FullHouseConfig } from "./config";
import { changeSettings } from "./settings-edit";

type ListName = "show" | "used" | "leave_out" | "switchable";

/** Adds an entity to a list of `topics` or removes it; what is left empty goes. */
function put(config: FullHouseConfig, name: ListName, id: string, isIn: boolean): FullHouseConfig {
  const list: EntityItem[] = config.topics?.[name] ?? [];
  const isThere = list.some((item) => entityIdOf(item) === id);
  if (isThere === isIn) return config;
  const next = isIn ? [...list, id] : list.filter((item) => entityIdOf(item) !== id);
  const topics = { ...config.topics, [name]: next };
  if (next.length === 0) delete topics[name];
  return changeSettings(config, { topics });
}

/** Shows something whatever its points are; `meaning` says how to read the level of a part. */
export function showThing(
  config: FullHouseConfig,
  id: string,
  meaning?: "left" | "used",
): FullHouseConfig {
  const shown = put(bringBack(config, id), "show", id, true);
  return meaning ? put(shown, "used", id, meaning === "used") : shown;
}

/** Keeps in `used` how to read a level, in case it is shown again. */
export const leaveOutThing = (config: FullHouseConfig, id: string): FullHouseConfig =>
  put(put(config, "show", id, false), "leave_out", id, true);

/** Leaves it to the points again whether something is shown. */
export const bringBack = (config: FullHouseConfig, id: string): FullHouseConfig =>
  put(config, "leave_out", id, false);

/** Whether the card of a socket has a switch, which switches without a question. */
export const makeSwitchable = (
  config: FullHouseConfig,
  id: string,
  isSwitchable: boolean,
): FullHouseConfig => put(config, "switchable", id, isSwitchable);
