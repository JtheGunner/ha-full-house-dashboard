import {
  entityIdOf,
  type BarConfig,
  type EntityItem,
  type FieldChoice,
  type FullHouseConfig,
  type NamedTopic,
  type PlugMachine,
  type SourceChoice,
  type TopicsConfig,
} from "./config";
import type { FieldName } from "./discovery/meanings";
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

/** Stores a choice for names or takes it back; what is left empty goes. */
function choose(
  config: FullHouseConfig,
  part: "presence" | "fields" | "sources" | "owners",
  names: string[],
  choice?: string,
): FullHouseConfig {
  const choices = new Map<string, string>(Object.entries(config.topics?.[part] ?? {}));
  if (names.every((name) => choices.get(name) === choice)) return config;
  for (const name of names)
    if (choice === undefined) choices.delete(name);
    else choices.set(name, choice);
  const topics: TopicsConfig = { ...config.topics, [part]: Object.fromEntries(choices) };
  if (choices.size === 0) delete topics[part];
  return changeSettings(config, { topics });
}

/** Which entity tells whether a person is at home; without one, the dashboard decides again. */
export const choosePresence = (
  config: FullHouseConfig,
  person: string,
  source?: string,
): FullHouseConfig => choose(config, "presence", [person], source);

/** What the page of a topic is called; without a name, it has the usual one again. */
export function nameTopic(
  config: FullHouseConfig,
  topic: NamedTopic,
  text: string,
): FullHouseConfig {
  const names = { ...config.topics?.names, [topic]: text };
  if (!text.trim()) delete names[topic];
  const topics: TopicsConfig = { ...config.topics, names };
  if (Object.keys(names).length === 0) delete topics.names;
  return changeSettings(config, { topics });
}

/** Whether the page Activity has no weight. */
export function hideWeight(config: FullHouseConfig, isHidden: boolean): FullHouseConfig {
  const topics: TopicsConfig = { ...config.topics, hide_weight: true };
  if (!isHidden) delete topics.hide_weight;
  return changeSettings(config, { topics });
}

/** Whose a device is, which also means that it is wanted. */
export const chooseOwner = (
  config: FullHouseConfig,
  device: string,
  person: string,
): FullHouseConfig => {
  const isLeftOut = config.topics?.sources?.[device] === "leave_out";
  const wanted = isLeftOut ? chooseSource(config, device) : config;
  return choose(wanted, "owners", [device], person);
};

/** What the home page is called in the bar; without a name, it has the usual one again. */
export function nameStart(config: FullHouseConfig, text: string): FullHouseConfig {
  const bar: BarConfig = { ...config.bar, home: text };
  if (!text.trim()) delete bar.home;
  return changeSettings(config, { bar });
}

/** Whether the pages of fields are for everybody and not only for administrators. */
export function showToEveryone(config: FullHouseConfig, isForAll: boolean): FullHouseConfig {
  const topics: TopicsConfig = { ...config.topics, show_to_everyone: true };
  if (!isForAll) delete topics.show_to_everyone;
  return changeSettings(config, { topics });
}

/** Whether a field is wanted; without a choice, the dashboard decides again. */
export const chooseField = (
  config: FullHouseConfig,
  name: FieldName,
  choice?: FieldChoice,
): FullHouseConfig => choose(config, "fields", [name], choice);

/** Where an integration, a device or an entity without one belongs, or that it is left out. */
export const chooseSource = (
  config: FullHouseConfig,
  id: string,
  choice?: SourceChoice,
): FullHouseConfig => chooseSources(config, [id], choice);

/** The same for many at once, because each change copies all choices. */
export const chooseSources = (
  config: FullHouseConfig,
  ids: string[],
  choice?: SourceChoice,
): FullHouseConfig => choose(config, "sources", ids, choice);

/** For whom a helper speaks: one person at most, or nobody. */
export function assignHelper(
  config: FullHouseConfig,
  helper: string,
  person?: string,
): FullHouseConfig {
  const free = Object.entries(config.topics?.presence ?? {})
    .filter(([other, source]) => source === helper && other !== person)
    .reduce((now, [other]) => choosePresence(now, other), config);
  return person === undefined
    ? leaveOutThing(free, helper)
    : choosePresence(bringBack(free, helper), person, helper);
}

/** Which machine is behind a switch, or that there is none. The answer counts from now on. */
export function nameMachine(
  config: FullHouseConfig,
  switchId: string,
  machine: PlugMachine | false,
): FullHouseConfig {
  const free = makeSwitchable(config, switchId, false);
  if (free.topics?.machines?.[switchId] === machine) return free;
  const machines = { ...free.topics?.machines, [switchId]: machine };
  return changeSettings(free, { topics: { ...free.topics, machines } });
}

/** Whether the card of a socket has a switch, which switches without a question. */
export const makeSwitchable = (
  config: FullHouseConfig,
  id: string,
  isSwitchable: boolean,
): FullHouseConfig => put(config, "switchable", id, isSwitchable);

/** Takes back what was said about the machine behind a switch, so that it may be asked again. */
export function forgetMachine(config: FullHouseConfig, switchId: string): FullHouseConfig {
  const machines = { ...config.topics?.machines };
  delete machines[switchId];
  const topics: TopicsConfig = { ...config.topics, machines };
  if (Object.keys(machines).length === 0) delete topics.machines;
  return changeSettings(config, { topics });
}
