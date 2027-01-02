import { entityIdSet, type TopicsConfig } from "../config";
import type { HomeAssistant } from "../types";
import type { Fact, Inventory, Thing } from "./inventory";
import { trackedKindOf } from "./tracked";

/** Something that sums up where one person is. */
export interface Helper {
  id: string;
  /** What it combines, also through other helpers; empty where nothing tells. */
  members: string[];
}

export interface Person {
  id: string;
  helpers: Helper[];
  /** The trackers of the person and those on the same devices. */
  trackers: string[];
  /** The source that the user chose; it may be any entity, also one that does not exist. */
  chosen?: string;
}

/** A vehicle, an animal or something else with a tracker of its own, which is no person. */
export interface Companion {
  /** Its tracker, or the first one where it has several. */
  id: string;
  kind: "vehicle" | "animal" | "tracker";
  /** The device. */
  thing: string;
  /** Whether the user did not leave it out. */
  isShown: boolean;
}

export interface Presence {
  /** Everybody, also whom the user left out. */
  persons: Person[];
  /** Helpers for presence of which nobody knows yet for whom they speak. */
  asked: string[];
  /** Those among them that the user left out. */
  dismissed: string[];
  /** Everything that some helper reads. */
  combined: ReadonlySet<string>;
  /** They say nothing about who is at home, and nothing but the lines about them may use them. */
  companions: Companion[];
}

/** Scenes and groups of lights name their members, too, but say nothing about presence. */
const HELPER_DOMAINS = ["group", "binary_sensor", "device_tracker"];
const PRESENCE_CLASSES = ["presence", "occupancy", "connectivity"];
/** Helpers that do not tell what they read. */
const SILENT_PLATFORMS = ["template", "bayesian"];

const textsIn = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];

const isPerson = ({ domain }: Fact): boolean => domain === "person";
const isTracker = ({ domain }: Fact): boolean => domain === "device_tracker";
const isPresenceSensor = ({ domain, deviceClass }: Fact): boolean =>
  domain === "binary_sensor" && PRESENCE_CLASSES.includes(deviceClass);
/** A group of sensors may have no class of its own. */
const canCombine = (fact: Fact): boolean =>
  HELPER_DOMAINS.includes(fact.domain) &&
  (fact.domain !== "binary_sensor" || fact.deviceClass === "" || isPresenceSensor(fact));

/** How a phone is known apart from the network. */
const OUTSIDE_NETWORK = ["gps", "bluetooth", "bluetooth_le"];

/**
 * A router can carry the trackers of everything in its network, also of switches and access points.
 * One that cannot be reached does not say what it is and counts as one of the network.
 */
function isHub(hass: HomeAssistant, { facts }: Thing): boolean {
  const trackers = facts.filter(isTracker).map(({ id }) => hass.states[id]?.attributes ?? {});
  const inNetwork = trackers.filter(
    ({ source_type }) => !OUTSIDE_NETWORK.includes(String(source_type)),
  );
  const addresses = trackers.map(({ mac }) => mac).filter((mac) => typeof mac === "string");
  return inNetwork.length > 1 || new Set(addresses).size > 1;
}

/**
 * Whose a device is, as far as that is beyond doubt: a tracker of one person is on it, or there is
 * only one person. A similar name proves nothing.
 */
export function ownersOf(
  hass: HomeAssistant,
  { things, withHidden }: Inventory,
): (thing: Thing) => string | undefined {
  // Also somebody who is hidden lives there.
  const complete = new Map([...things, ...withHidden].map((thing) => [thing.id, thing]));
  const everybody = [...complete.values()].flatMap(({ facts }) => facts).filter(isPerson);
  if (everybody.length === 1) return () => everybody[0]!.id;
  const owners = new Map<string, Set<string>>();
  for (const { id } of everybody)
    for (const tracker of textsIn(hass.states[id]?.attributes.device_trackers)) {
      const device = complete.get(hass.entities[tracker]?.device_id ?? "");
      if (!device || isHub(hass, device)) continue;
      owners.set(device.id, (owners.get(device.id) ?? new Set()).add(id));
    }
  return ({ id }) => {
    const [owner, ...others] = owners.get(id) ?? [];
    return others.length === 0 ? owner : undefined;
  };
}

/** A tracker with such a key says where a vehicle drives to, not where it is. */
const OF_JOURNEY = /(^|_)(route|destination)(_|$)/;
const VEHICLE_ICON = /^mdi:(car|truck|motorbike|scooter|moped|bike|bicycle|van|rv|caravan)\b/;
const ANIMAL_ICON = /^mdi:(paw|dog|cat|horse|cow|sheep)\b/;
/** What moves on its own, but only in the garden or the home. */
const ROBOTS = ["lawn_mower", "vacuum"];

/**
 * The vehicle or animal that a device tracks. A device with nothing but a position can as well be
 * the phone of somebody who is assigned to nobody, so only its icon or the user tells that it is none.
 */
function companionIn(
  hass: HomeAssistant,
  { id: thing, isDevice, facts }: Thing,
  {
    complete,
    assigned,
    leftOut,
    chosen,
  }: Record<"assigned" | "leftOut" | "chosen", ReadonlySet<string>> & { complete: Fact[] },
): Companion | undefined {
  // One that cannot be reached does not say how it knows where it is.
  const trackers = facts.filter(
    (fact) =>
      isTracker(fact) &&
      !OF_JOURNEY.test(fact.key) &&
      ["gps", undefined].includes(hass.states[fact.id]?.attributes.source_type as string),
  );
  const [first] = trackers;
  if (!first || !isDevice) return undefined;
  if (complete.some(({ id, domain }) => assigned.has(id) || ROBOTS.includes(domain)))
    return undefined;
  const icon = String(hass.states[first.id]?.attributes.icon ?? "");
  const kind =
    trackedKindOf(complete) ??
    (VEHICLE_ICON.test(icon) ? "vehicle" : undefined) ??
    (ANIMAL_ICON.test(icon) ? "animal" : undefined) ??
    (trackers.some(({ id }) => chosen.has(id)) ? "tracker" : undefined);
  return kind && { id: first.id, kind, thing, isShown: !leftOut.has(first.id) };
}

/** Finds what can tell where each person is. A tracker that belongs to nobody is never offered. */
export function findPresence(
  hass: HomeAssistant,
  { things, withHidden }: Inventory,
  topics: TopicsConfig = {},
): Presence {
  const leftOut = entityIdSet(topics.leave_out);
  const chosen = entityIdSet(topics.show);
  const visible = things.flatMap(({ facts }) => facts);
  // A group can hide its members, which still belong to the person.
  const complete = new Map([...things, ...withHidden].map((thing) => [thing.id, thing]));
  const everything = [...complete.values()].flatMap(({ facts }) => facts);
  const everybody = everything.filter(isPerson);
  const isAlone = everybody.length === 1;
  const trackersOf = (id: string): string[] => textsIn(hass.states[id]?.attributes.device_trackers);
  const assigned = new Set(everybody.flatMap(({ id }) => trackersOf(id)));

  const membersOf = (id: string): string[] => textsIn(hass.states[id]?.attributes.entity_id);
  const allMembersOf = (id: string, path: string[] = [id]): string[] =>
    membersOf(id)
      .filter((member) => !path.includes(member))
      .flatMap((member) => [member, ...allMembersOf(member, [...path, member])]);
  const helpers: Helper[] = visible
    .filter((fact) => canCombine(fact) && !leftOut.has(fact.id))
    .map(({ id }) => ({ id, members: [...new Set(allMembersOf(id))] }))
    .filter(({ members }) => members.length > 0);
  const silent = visible
    .filter(
      ({ id, domain, deviceClass, platform, areaId }) =>
        domain === "binary_sensor" &&
        deviceClass === "presence" &&
        SILENT_PLATFORMS.includes(platform) &&
        areaId === undefined &&
        membersOf(id).length === 0,
    )
    .map(({ id }) => id);

  /** The person, the trackers assigned to it, and what else tells presence on the same devices. */
  const belongingTo = (id: string): ReadonlySet<string> => {
    const own = trackersOf(id);
    const beside = own
      .map((tracker) => complete.get(hass.entities[tracker]?.device_id ?? tracker))
      .filter((thing) => thing !== undefined && !isHub(hass, thing))
      .flatMap((thing) => thing!.facts)
      .filter((fact) => (isTracker(fact) || isPresenceSensor(fact)) && !assigned.has(fact.id));
    return new Set([id, ...own, ...beside.map((fact) => fact.id)]);
  };

  const persons = visible.filter(isPerson).map(({ id }): Person => {
    const belonging = belongingTo(id);
    // Of a helper within a helper, what that one combines counts.
    const isOwn = (member: string): boolean =>
      belonging.has(member) || membersOf(member).length > 0;
    const combining = helpers.filter(
      ({ members }) => members.every(isOwn) && members.some((member) => belonging.has(member)),
    );
    const alone = isAlone ? silent.filter((helper) => !leftOut.has(helper)) : [];
    const own = [...combining, ...alone.map((helper) => ({ id: helper, members: [] }))];
    const chosen = topics.presence?.[id];
    return {
      id,
      helpers: own,
      trackers: visible
        .filter((fact) => isTracker(fact) && belonging.has(fact.id) && !leftOut.has(fact.id))
        .map((fact) => fact.id)
        .filter((tracker) => !own.some((helper) => helper.id === tracker)),
      ...(chosen !== undefined && { chosen }),
    };
  });

  const answered = new Set(persons.map(({ chosen }) => chosen));
  const open = persons.length > 0 ? silent.filter((id) => !answered.has(id)) : [];
  return {
    persons,
    asked: isAlone ? [] : open.filter((id) => !leftOut.has(id)),
    dismissed: open.filter((id) => leftOut.has(id)),
    combined: new Set(
      everything
        .filter(({ domain }) => HELPER_DOMAINS.includes(domain))
        .flatMap(({ id }) => membersOf(id)),
    ),
    companions: things.flatMap(
      (thing) =>
        companionIn(hass, thing, {
          complete: complete.get(thing.id)?.facts ?? thing.facts,
          assigned,
          leftOut,
          chosen,
        }) ?? [],
    ),
  };
}

/** What the dashboard reads for a person without a choice of the user, the strongest first. */
export const sourcesOf = ({ id, helpers, trackers }: Person): string[] => [
  ...helpers.map((helper) => helper.id),
  id,
  ...trackers,
];
