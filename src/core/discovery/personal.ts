/**
 * Devices that tell about one person, such as a watch, a phone or a scale, and whose they are. Only
 * the integration's key, the class, the unit and how entities belong together say so, never a name.
 */
import type { TopicsConfig } from "../config";
import type { HomeAssistant } from "../types";
import { entitiesOf, type Fields, type Source } from "./fields";
import type { Inventory, Thing } from "./inventory";
import { ownersOf } from "./people";
import { isDailyKind, isSyncTime, kindOf, type ValueKind } from "./value-kinds";

/** A device of one person, with all that it tells about them as the values of a source. */
export interface PersonalDevice extends Source {
  thing: Thing;
  /** The person whose it is; nobody sees its values while that is not known. */
  owner?: string;
  /** Whether it tells a position as well, as a phone does. */
  isPhone: boolean;
  /** The entities of each kind. */
  kinds: Partial<Record<ValueKind, string[]>>;
  /** When it was synchronised last, as it says itself or the devices that are part of it. */
  syncs: string[];
}

const isPhone = ({ facts }: Thing): boolean =>
  facts.some(({ domain }) => domain === "device_tracker");

/** Whose a device is: as the user says, else as far as it is beyond doubt. */
function ownerWith(
  hass: HomeAssistant,
  inventory: Inventory,
  topics?: TopicsConfig,
): (thing: Thing) => string | undefined {
  const ownerOf = ownersOf(hass, inventory);
  return (thing) => {
    const chosen = topics?.owners?.[thing.id];
    // Somebody who is gone owns nothing any more.
    return chosen && hass.states[chosen] ? chosen : ownerOf(thing);
  };
}

/**
 * Whose the devices are that tell anything about a person, also those that the user left out. What
 * such a device says is for its owner alone, and for nobody while that is not known.
 */
export function privateOwnersOf(
  hass: HomeAssistant,
  inventory: Inventory,
  { fields, leftOut, privateThings }: Fields,
  topics?: TopicsConfig,
): ReadonlyMap<string, string | undefined> {
  const sources = [
    ...fields.flatMap((field) => (field.isPrivate ? field.sources : [])),
    ...leftOut,
  ];
  const things = new Set([
    ...privateThings,
    ...sources.filter(({ isPrivate }) => isPrivate).flatMap((source) => source.things),
  ]);
  if (things.size === 0) return new Map();
  const ownerOf = ownerWith(hass, inventory, topics);
  return new Map([...things].map((thing) => [thing.id, ownerOf(thing)]));
}

/** Every device that tells about one person, as far as the user wants it. */
export function personalDevicesOf(
  hass: HomeAssistant,
  inventory: Inventory,
  { fields }: Pick<Fields, "fields">,
  topics?: TopicsConfig,
): PersonalDevice[] {
  const wanted = fields.filter(({ isPrivate, status }) => isPrivate && status !== "left_out");
  const sources = new Map<Thing, Source[]>();
  for (const source of wanted.flatMap((field) => field.sources))
    for (const thing of source.things) sources.set(thing, [...(sources.get(thing) ?? []), source]);
  if (sources.size === 0) return [];

  const isWanted = (kind: ValueKind): boolean =>
    wanted.some(({ name }) => name === (isDailyKind(kind) ? "activity" : "health"));
  const ownerOf = ownerWith(hass, inventory, topics);
  const parts = new Map<string, Thing[]>();
  for (const thing of inventory.things)
    if (thing.via) parts.set(thing.via, [...(parts.get(thing.via) ?? []), thing]);

  return [...sources].map(([thing, from]): PersonalDevice => {
    const ids = new Set(thing.facts.map(({ id }) => id));
    const kinds: PersonalDevice["kinds"] = {};
    for (const fact of thing.facts) {
      const kind = kindOf(fact);
      if (kind && isWanted(kind)) kinds[kind] = [...(kinds[kind] ?? []), fact.id];
    }
    const values = new Map<string, Set<string>>();
    for (const { meaning, entities } of from.flatMap((source) => source.values))
      for (const id of entities.filter((entity) => ids.has(entity)))
        values.set(meaning, (values.get(meaning) ?? new Set()).add(id));
    const owner = ownerOf(thing);
    return {
      id: thing.id,
      platform: from[0]!.platform,
      things: [thing],
      values: [...values].map(([meaning, entities]) => ({ meaning, entities: [...entities] })),
      faults: [...new Set(from.flatMap(({ faults }) => faults))].filter((id) => ids.has(id)),
      isByHand: from.some(({ isByHand }) => isByHand),
      isPrivate: true,
      thing,
      ...(owner !== undefined && { owner }),
      isPhone: isPhone(thing),
      kinds,
      syncs: [thing, ...(parts.get(thing.id) ?? [])].flatMap(({ facts }) =>
        facts.filter(isSyncTime).map(({ id }) => id),
      ),
    };
  });
}

/** Whether the page has a place for anything of it. When a night began says nothing alone. */
export const hasPageValues = ({ kinds }: PersonalDevice): boolean =>
  Object.keys(kinds).some((kind) => kind !== "sleep_start" && kind !== "sleep_end");

/** Everything that a device says about its person. */
export const personalIds = (device: PersonalDevice): string[] => [
  ...new Set([...entitiesOf(device), ...Object.values(device.kinds).flat()]),
];

/** Whether the user who is logged in is this person. A person without a user is nobody who can look. */
export function isMe(hass: HomeAssistant, person: string | undefined): boolean {
  const user = person && hass.states[person]?.attributes.user_id;
  return typeof user === "string" && user !== "" && user === hass.user?.id;
}

/** They say something about the device and not about the person. */
const ABOUT_DEVICE = ["battery", "connectivity", "problem", "update"];

/** Whether an entity tells something about a person that is none of the business of the user. */
export function isHiddenValue(
  hass: HomeAssistant,
  { privateOwners }: { privateOwners: ReadonlyMap<string, string | undefined> },
  id: string,
): boolean {
  const device = hass.entities[id]?.device_id ?? id;
  if (!privateOwners.has(device) || isMe(hass, privateOwners.get(device))) return false;
  const { device_class } = hass.states[id]?.attributes ?? {};
  return /^(sensor|binary_sensor|event)\./.test(id) && !ABOUT_DEVICE.includes(String(device_class));
}
