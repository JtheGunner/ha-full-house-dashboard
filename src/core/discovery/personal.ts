/**
 * Devices that tell about one person, such as a watch, a phone or a scale, and whose they are. Only
 * the integration's key, the class, the unit and how entities belong together say so, never a name.
 */
import { entityIdSet, type TopicsConfig } from "../config";
import { DANGER_CLASSES } from "../home-model";
import { isCarried } from "../room-readings";
import { domainOf } from "../state";
import type { HomeAssistant } from "../types";
import { applianceIn } from "./appliance";
import { entitiesOf, type Fields, type Source } from "./fields";
import { factOf, wholeThings, type Fact, type Inventory, type Thing } from "./inventory";
import { ownersOf } from "./people";
import {
  isAboutPerson,
  isBodyWeightInGrams,
  isDailyKind,
  isHiddenAlone,
  isOfFieldOnly,
  isOfPersonDespiteClass,
  isSyncTime,
  kindOf,
  type ValueKind,
} from "./value-kinds";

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
    if (chosen === undefined) return ownerOf(thing);
    // Of somebody who is gone, it does not pass to whoever is left.
    return hass.states[chosen] ? chosen : undefined;
  };
}

/**
 * Of a device that the user or its integration put into another field, what that field is about,
 * such as the storage of a phone. Its page shows it.
 */
function ownOfField({ fields }: Fields): ReadonlySet<string> {
  const facts = fields
    .filter(({ isPrivate, status }) => !isPrivate && status !== "left_out")
    .flatMap(({ name, sources }) =>
      sources
        .flatMap((source) => source.things)
        .flatMap((thing) => thing.facts.filter((fact) => isOfFieldOnly(fact, name))),
    );
  return new Set(facts.map(({ id }) => id));
}

/** What must not be seen by everybody, and whose it is. */
export interface PrivateOwners {
  /**
   * The devices of a person, by their id, also those that the user left out or put elsewhere. What
   * such a device says is for its owner alone, and for nobody while that is not known.
   */
  devices: ReadonlyMap<string, string | undefined>;
  /**
   * Single values about a human body on any other device, such as the pulse that a radar feels.
   */
  values: ReadonlyMap<string, string | undefined>;
  /** What such a device says about itself and a page shows. */
  open: ReadonlySet<string>;
  /** The ids of both, whose names and number are for administrators and the owner only. */
  all: ReadonlySet<string>;
}

/** Decided on everything that a device has: hiding or leaving out may never show others more. */
export function privateOwnersOf(
  hass: HomeAssistant,
  inventory: Inventory,
  fields: Fields,
  topics?: TopicsConfig,
): PrivateOwners {
  const { personalThings, privateThings } = fields;
  const isOfPerson = (thing: Thing): boolean =>
    personalThings.has(thing.id) || topics?.owners?.[thing.id] !== undefined;
  const all = wholeThings(inventory);
  const things = all.filter(isOfPerson);
  const others = all.filter((thing) => privateThings.has(thing.id) && !isOfPerson(thing));
  if (things.length + others.length === 0)
    return { devices: new Map(), values: new Map(), open: new Set(), all: new Set() };
  const ownerOf = ownerWith(hass, inventory, topics);
  return {
    devices: new Map(things.map((thing) => [thing.id, ownerOf(thing)])),
    values: new Map(
      others.flatMap((thing) =>
        thing.facts
          .filter((fact) => isHiddenAlone(fact, thing.facts))
          .map(({ id }) => [id, ownerOf(thing)] as const),
      ),
    ),
    open: ownOfField(fields),
    all: new Set([...things, ...others].map(({ id }) => id)),
  };
}

/**
 * Of several values of one kind, those with a key say what they are. Without any, the distance can
 * be the metres climbed and the weight that of the muscles, so none counts. Steps are told apart by
 * their past.
 */
function toldApart({ facts }: Thing, kind: ValueKind, ids: string[]): string[] {
  if (ids.length < 2 || kind === "steps") return ids;
  return ids.filter((id) => facts.some((fact) => fact.id === id && fact.key !== ""));
}

/**
 * Every device that tells about one person, as far as the user wants it. A single value that was left
 * out has no place on the page, but is still one of the device: `privateOwnersOf` hides it from others.
 */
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
  const leftOut = entityIdSet(topics?.leave_out);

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
      if (kind && isWanted(kind) && !leftOut.has(fact.id))
        kinds[kind] = [...(kinds[kind] ?? []), fact.id];
    }
    const grams = thing.facts.filter((fact) => isBodyWeightInGrams(fact) && !leftOut.has(fact.id));
    if (!kinds.weight && grams.length > 0 && isWanted("weight"))
      kinds.weight = grams.map(({ id }) => id);
    for (const kind of Object.keys(kinds) as ValueKind[]) {
      const told = toldApart(thing, kind, kinds[kind]!);
      if (told.length > 0) kinds[kind] = told;
      else delete kinds[kind];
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
        facts.filter((fact) => isSyncTime(fact) && !leftOut.has(fact.id)).map(({ id }) => id),
      ),
    };
  });
}

/**
 * Whether the page has a place for anything of it. When a night began says nothing alone, and a
 * distance stands beside the steps.
 */
export const hasPageValues = ({ kinds }: PersonalDevice): boolean =>
  (Object.keys(kinds) as ValueKind[]).some(
    (kind) =>
      kind === "steps" || !(isDailyKind(kind) || kind === "sleep_start" || kind === "sleep_end"),
  );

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
const ABOUT_DEVICE = ["battery", "battery_charging", "connectivity", "problem", "update"];
/** All that a sensor for the charging state can say. With any other word, it says more than that. */
const CHARGING_STATES = [
  ...["charging", "not_charging", "discharging", "not_discharging"],
  ...["charged", "fully_charged", "full", "unknown"],
];

const tellsCharging = (fact: Fact): boolean =>
  fact.domain === "sensor" &&
  fact.options.includes("charging") &&
  fact.options.every((option) => CHARGING_STATES.includes(option)) &&
  !isAboutPerson(fact);

/** Danger concerns everybody. A sensor of such a class tells an amount and no danger. */
const tellsDanger = ({ domain, deviceClass }: Fact): boolean =>
  domain === "binary_sensor" && DANGER_CLASSES.includes(deviceClass);

/** What operates a device or tells where it is says nothing about the activity or the health. */
const FOR_EVERYBODY = [
  ...["device_tracker", "person"],
  ...["button", "climate", "cover", "fan", "humidifier", "lawn_mower", "light", "lock"],
  ...["media_player", "notify", "number", "remote", "select", "siren", "switch", "update"],
  ...["vacuum", "valve", "water_heater"],
];

/** Whether an entity operates its device, tells where it is or is about the device itself. */
function isForEverybody(hass: HomeAssistant, id: string): boolean {
  const entry = hass.entities[id];
  if (!hass.states[id]) return FOR_EVERYBODY.includes(domainOf(id));
  const fact = factOf(hass, id, entry, undefined, 0);
  // A goal is set as well, but tells about the person.
  if (fact.domain === "number")
    return !isAboutPerson({ ...fact, domain: "sensor", category: undefined });
  if (isOfPersonDespiteClass(fact)) return false;
  return (
    FOR_EVERYBODY.includes(fact.domain) ||
    (["sensor", "binary_sensor"].includes(fact.domain) &&
      ABOUT_DEVICE.includes(fact.deviceClass)) ||
    tellsCharging(fact) ||
    tellsDanger(fact)
  );
}

/** Whether a device is not even named to the user. An administrator has to see what there is. */
export const isUnnamed = (
  hass: HomeAssistant,
  { privateOwners: { devices, all } }: { privateOwners: PrivateOwners },
  device: string,
): boolean => all.has(device) && hass.user?.is_admin !== true && !isMe(hass, devices.get(device));

/**
 * Whether an entity tells something about a person that is none of the business of the user. Of a
 * device of a person that is everything, whatever its domain, except what `isForEverybody`.
 */
export function isHiddenValue(
  hass: HomeAssistant,
  { privateOwners: { devices, values, open } }: { privateOwners: PrivateOwners },
  id: string,
): boolean {
  if (values.has(id)) return !isMe(hass, values.get(id));
  const device = hass.entities[id]?.device_id ?? id;
  if (!devices.has(device) || open.has(id) || isMe(hass, devices.get(device))) return false;
  return !isForEverybody(hass, id);
}

/** What weighs something else than people: food, an animal, or what a machine holds. */
const weighsOther = (facts: Fact[]): boolean =>
  applianceIn(facts) !== undefined ||
  facts.some(
    ({ domain, category, deviceClass }) =>
      domain === "device_tracker" ||
      // Any device can restart or make itself known.
      (domain === "button" &&
        !category &&
        !["restart", "identify", "update"].includes(deviceClass)),
  );

/**
 * The weights on a device that may be a scale for people. A weight alone does not prove that, so it
 * is no secret elsewhere, but the popup of its battery does not add it unasked. Once the scale has
 * an owner, `isHiddenValue` decides.
 */
export function weightsIn(
  hass: HomeAssistant,
  { privateOwners: { devices } }: { privateOwners: PrivateOwners },
  entityId: string,
): (id: string) => boolean {
  const device = hass.entities[entityId]?.device_id;
  if (!device || devices.has(device)) return () => false;
  const facts = Object.values(hass.entities)
    .filter(({ device_id, entity_id }) => device_id === device && hass.states[entity_id])
    .map((entry, index) => factOf(hass, entry.entity_id, entry, undefined, index));
  const weights = facts.filter((fact) => kindOf(fact) === "weight");
  if (weights.length === 0 || weighsOther(facts)) return () => false;
  const ids = new Set(weights.map(({ id }) => id));
  return (id) => ids.has(id);
}

/**
 * What the popup of something that somebody carries keeps to that person: what a phone says about
 * their activity and their address, also without steps that would make it a device of a person.
 */
export function carriedSecrets(hass: HomeAssistant, entityId: string): (id: string) => boolean {
  const device = hass.entities[entityId]?.device_id;
  const entries = Object.values(hass.entities).filter(
    ({ device_id }) => device && device_id === device,
  );
  if (!isCarried(hass, entries)) return () => false;
  const ids = new Set(entries.map(({ entity_id }) => entity_id));
  const isMine = Object.values(hass.states).some(
    ({ entity_id: id, attributes: { device_trackers: trackers } }) =>
      isMe(hass, id) && Array.isArray(trackers) && trackers.some((tracker) => ids.has(tracker)),
  );
  return (id) => !isMine && ids.has(id) && !isForEverybody(hass, id);
}
