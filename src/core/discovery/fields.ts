/**
 * Groups sensors by where they come from and by the field of life they speak of. One value alone
 * can mislead, so a field needs an anchor.
 */
import type { TopicsConfig } from "../config";
import type { AbilityName, Doubt, Found } from "./abilities";
import { CARRIERS, KNOWN_FIELDS } from "./integrations";
import type { Fact, Inventory, Thing } from "./inventory";
import { FIELD_NAMES, isEveryday, meaningOf, type FieldName } from "./meanings";

export interface Value {
  meaning: string;
  entities: string[];
}

export interface Source {
  /** The integration, or the id of the device or entity. */
  id: string;
  platform: string;
  /** Only those with one of the values. */
  things: Thing[];
  values: Value[];
  /** Entities of class `problem` that come from this source itself. */
  faults: string[];
  isByHand: boolean;
}

export interface Field {
  name: FieldName;
  status: "clear" | "open" | "accepted" | "left_out";
  /** Health concerns one person only. */
  isPrivate: boolean;
  /** Whether the anchor still holds without what the dashboard shows elsewhere. */
  isNew: boolean;
  hasEnough: boolean;
  sources: Source[];
}

export interface Fields {
  /** In the order of `FIELD_NAMES`. */
  fields: Field[];
  /** Devices that people could want to see, but that fit no field. The most meanings first. */
  candidates: Source[];
  /** Left out one by one with `topics.sources`, whatever they are. */
  leftOut: Source[];
}

export interface FieldContext {
  inventory: Inventory;
  found: Found[];
  doubts: Doubt[];
  /** Entities that rooms, topics or the header show. */
  shown: ReadonlySet<string>;
  topics?: TopicsConfig;
}

/** What one entity says. */
interface Reading {
  fact: Fact;
  thing: Thing;
  /** Without one, the value is only one of everyday life. */
  field?: FieldName;
  meaning: string;
}

/** Everything one source says, before it is known which field that belongs to. */
interface Group {
  id: string;
  /** The field that is known without an anchor. */
  known?: FieldName;
  readings: Reading[];
}

/** What a field gets of a group. */
interface Claim {
  group: Group;
  readings: Reading[];
}

interface Survey {
  readings: Reading[];
  everyday: Map<Thing, Reading[]>;
  faults: Map<Thing, Fact[]>;
  /** The origins that tell the weather. */
  weather: Set<string>;
  /** Devices that switch something, such as a socket. */
  switching: Set<Thing>;
  /** Devices that change the air of a room, such as a purifier. */
  changingAir: Set<Thing>;
}

/** What an anchor needs to know besides the source. */
interface Home {
  realAreas: ReadonlySet<string>;
  weather: ReadonlySet<string>;
  changingAir: ReadonlySet<Thing>;
  measuresEnergy: boolean;
}

/**
 * Devices that are understood as a whole. Lists, calendars and persons are not among them: they
 * have no meaning themselves, and the rest of their device counts.
 */
const WHOLE_DEVICE: AbilityName[] = [
  "program",
  "cleans",
  "wears",
  "opens",
  "guards",
  "danger",
  "care",
];
/** Such a device measures the air it changes itself, which is that of a room. */
const AIR_DOMAINS = ["fan", "humidifier", "climate"];
/** What a device that measures its power is for, if it is no meter, plug or heat pump. */
const BESIDE_POWER = ["volume_storage", "volume", "volume_flow_rate", "ph", "precipitation"];
/** Decided by value and by device, because a device stands for one person. */
const PERSONAL: FieldName[] = ["activity", "health"];
const SHARED = FIELD_NAMES.filter((name) => !PERSONAL.includes(name));
const CLEAR: FieldName[] = ["activity", "technology"];

export function findFields(context: FieldContext): Fields {
  const { inventory, shown } = context;
  const { readings, everyday, faults, weather, switching, changingAir } = survey(context);
  const homeWith = (all: Reading[]): Home => ({
    realAreas: inventory.realAreas,
    weather,
    changingAir,
    measuresEnergy: measuresEnergy(all, switching),
  });
  const isUnshown = ({ fact }: Reading): boolean => !shown.has(fact.id);
  const claims = claimsOf(readings, homeWith(readings));
  const unshownHome = homeWith(readings.filter(isUnshown));

  const fields = FIELD_NAMES.filter((name) => claims.has(name)).map((name): Field => {
    const claimed = claims.get(name)!;
    const sources = claimed.map(({ group, readings: own }) => sourceOf(group.id, own, faults));
    const status = CLEAR.includes(name) ? "clear" : "open";
    return {
      name,
      status,
      isPrivate: name === "health",
      isNew: claimed.some(({ group }) =>
        belongsTo(name, { ...group, readings: group.readings.filter(isUnshown) }, unshownHome),
      ),
      hasEnough: hasEnough(status, sources),
      sources,
    };
  });

  // Many devices measure their power besides what they are for, so energy settles nothing.
  const settled = new Set(
    fields
      .filter(({ name }) => name !== "energy")
      .flatMap(({ sources }) => sources.flatMap(({ things }) => things)),
  );
  const measuring = new Set(ofField("energy", readings).map(({ thing }) => thing));
  const candidates = [...everyday]
    .filter(
      ([thing, values]) => !settled.has(thing) && isWorthOffering(values, measuring.has(thing)),
    )
    .map(([thing, values]) => sourceOf(thing.id, values, faults))
    .sort((a, b) => b.values.length - a.values.length);
  return { fields, candidates, leftOut: [] };
}

/** The only walk over all entities. */
function survey({ inventory, found, doubts }: FieldContext): Survey {
  const understood = new Set([
    ...found.filter(({ ability }) => WHOLE_DEVICE.includes(ability)).map(({ thing }) => thing),
    ...doubts.map(({ thing }) => thing),
  ]);
  const readings: Reading[] = [];
  const everyday: Survey["everyday"] = new Map();
  const faults: Survey["faults"] = new Map();
  const weather: Survey["weather"] = new Set();
  const switching: Survey["switching"] = new Set();
  const changingAir: Survey["changingAir"] = new Set();
  for (const thing of inventory.things) {
    const isUnderstood = understood.has(thing);
    for (const fact of thing.facts) {
      if (fact.domain === "weather") weather.add(originOf(fact, thing));
      if (fact.domain === "switch" && !fact.category) switching.add(thing);
      if (AIR_DOMAINS.includes(fact.domain)) changingAir.add(thing);
      if (KNOWN_FIELDS[fact.platform] === "none") continue;
      if (!isUnderstood && !thing.isService && isOfEverydayLife(fact))
        addTo(everyday, thing, { fact, thing, meaning: fact.deviceClass });
      const meaning = meaningOf(fact);
      if (!meaning) continue;
      const { field, name } = meaning;
      // What a machine uses is no part of its program, so it still counts.
      if (isUnderstood && field !== "energy") continue;
      // A speaker of the home is no service.
      if (field === "media" && !thing.isService) continue;
      if (name === "fault") addTo(faults, thing, fact);
      readings.push({ fact, thing, field, meaning: name });
    }
  }
  return { readings, everyday, faults, weather, switching, changingAir };
}

function claimsOf(readings: Reading[], home: Home): Map<FieldName, Claim[]> {
  const claims = new Map<FieldName, Claim[]>();
  const { personal, shared } = groupsOf(readings);
  for (const group of personal)
    for (const name of PERSONAL)
      if (belongsTo(name, group, home))
        addTo(claims, name, { group, readings: ofField(name, group.readings) });
  for (const group of shared) {
    const name = group.known ?? strongestField(group, home);
    if (!name) continue;
    addTo(claims, name, {
      group,
      readings: group.known ? group.readings : ofField(name, group.readings),
    });
  }
  return claims;
}

function groupsOf(readings: Reading[]): { personal: Group[]; shared: Group[] } {
  const personal = new Map<string, Group>();
  const shared = new Map<string, Group>();
  for (const reading of readings) {
    const { fact, thing } = reading;
    const known = knownField(fact.platform);
    const isPersonal = PERSONAL.includes(known ?? reading.field!);
    const id = isPersonal ? thing.id : originOf(fact, thing);
    const groups = isPersonal && !known ? personal : shared;
    const group = groups.get(id);
    if (group) group.readings.push(reading);
    else groups.set(id, { id, known, readings: [reading] });
  }
  return { personal: [...personal.values()], shared: [...shared.values()] };
}

/** Where a value comes from: the integration, or the device if the integration only carries it. */
const originOf = ({ platform }: Fact, thing: Thing): string =>
  CARRIERS.has(platform) ? thing.id : platform;

function knownField(platform: string): FieldName | undefined {
  const known = KNOWN_FIELDS[platform];
  return known === "none" ? undefined : known;
}

/** The field with the most different meanings, the first of several. */
function strongestField(group: Group, home: Home): FieldName | undefined {
  let best: { name: FieldName; count: number } | undefined;
  for (const name of SHARED) {
    if (!belongsTo(name, group, home)) continue;
    const count = meaningsOf(ofField(name, group.readings)).size;
    if (!best || count > best.count) best = { name, count };
  }
  return best?.name;
}

/** Whether the anchor of the field holds; a known integration needs none. */
function belongsTo(name: FieldName, { known, readings }: Group, home: Home): boolean {
  if (known) return known === name && readings.length > 0;
  const own = ofField(name, readings);
  return own.length > 0 && ANCHORS[name](own, readings, home);
}

/** What a field needs besides one value of its own. */
const ANCHORS: Record<FieldName, (own: Reading[], all: Reading[], home: Home) => boolean> = {
  activity: hasSteps,
  health: (own, all) => meaningsOf(own).size >= 2 || hasSteps(all),
  technology: (own) => {
    const meanings = meaningsOf(own);
    return meanings.size >= 2 && ["storage", "traffic", "load"].some((name) => meanings.has(name));
  },
  // By key, because a tracker may only ever speak of issues.
  development: (own) => new Set(own.map(({ fact }) => fact.key)).size >= 3,
  energy: (_own, _all, { measuresEnergy: isMeasured }) => isMeasured,
  media: () => true,
  // One sensor or purifier inside silences the whole integration: it makes devices for rooms, and
  // one without an area is more likely not assigned yet than outside.
  environment: (own, _all, { realAreas, weather, changingAir }) =>
    own.every(
      ({ fact, thing }) =>
        !weather.has(originOf(fact, thing)) &&
        !changingAir.has(thing) &&
        !(fact.areaId && realAreas.has(fact.areaId)),
    ),
};

function hasSteps(readings: Reading[]): boolean {
  return readings.some(({ meaning }) => meaning === "steps");
}

/**
 * One socket with a meter says nothing about the home, so all sources count together. A helper
 * without a device only repeats what a device measures. A socket can call what it gives "import",
 * so it is no meter of the house.
 */
function measuresEnergy(readings: Reading[], switching: ReadonlySet<Thing>): boolean {
  const own = ofField("energy", readings);
  return (
    own.some(({ meaning, thing }) => meaning === "grid" && !switching.has(thing)) ||
    new Set(own.map(({ thing }) => thing).filter(({ isDevice }) => isDevice)).size >= 3
  );
}

const ofField = (name: FieldName, readings: Reading[]): Reading[] =>
  readings.filter(({ field }) => field === name);

const meaningsOf = (readings: Reading[]): Set<string> =>
  new Set(readings.map(({ meaning }) => meaning));

function hasEnough(status: Field["status"], sources: Source[]): boolean {
  if (status !== "clear" && status !== "accepted") return false;
  const meanings = new Set(sources.flatMap(({ values }) => values.map(({ meaning }) => meaning)));
  return meanings.size >= 2 || sources.some(({ things }) => things.length > 1);
}

/** Numbers and valves can have such a class as well, but they are set, not read. */
const isOfEverydayLife = (fact: Fact): boolean =>
  fact.domain === "sensor" &&
  !fact.category &&
  (isEveryday(fact) || fact.deviceClass === "pressure");

/** One pressure alone may be that of a tyre or of the air. */
const isWorthOffering = (values: Reading[], isMeasuring: boolean): boolean =>
  isMeasuring
    ? values.some(({ fact }) => BESIDE_POWER.includes(fact.deviceClass))
    : values.length > 1 || values.some(({ fact }) => isEveryday(fact));

function sourceOf(id: string, readings: Reading[], faults: Survey["faults"]): Source {
  const things = [...new Set(readings.map(({ thing }) => thing))];
  const origins = new Set(readings.map(({ fact, thing }) => originOf(fact, thing)));
  const values = new Map<string, string[]>();
  for (const { meaning, fact } of readings) addTo(values, meaning, fact.id);
  return {
    id,
    platform: readings[0]!.fact.platform,
    things,
    values: [...values].map(([meaning, entities]) => ({ meaning, entities })),
    faults: things.flatMap((thing) =>
      (faults.get(thing) ?? [])
        .filter((fact) => origins.has(originOf(fact, thing)))
        .map(({ id: entity }) => entity),
    ),
    isByHand: false,
  };
}

function addTo<Key, Item>(map: Map<Key, Item[]>, key: Key, item: Item): void {
  const items = map.get(key);
  if (items) items.push(item);
  else map.set(key, [item]);
}
