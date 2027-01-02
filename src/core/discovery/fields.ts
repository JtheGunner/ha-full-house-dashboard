/**
 * Groups sensors by where they come from and by the field of life they speak of. One value alone
 * can mislead, so a field needs an anchor.
 */
import type { FieldChoice, SourceChoice, TopicsConfig } from "../config";
import { LEADING_DOMAINS } from "../home-model";
import type { AbilityName, Doubt, Found } from "./abilities";
import { formsTechnology } from "./field-topics";
import { CARRIERS, KNOWN_FIELDS } from "./integrations";
import type { Fact, Inventory, Thing } from "./inventory";
import {
  FIELD_NAMES,
  isAboutMedia,
  isEveryday,
  isOfSolar,
  isTechnical,
  meaningIn,
  meaningOf,
  speaksOfHealth,
  type FieldName,
  type Meaning,
} from "./meanings";
import { technicalOf } from "./technical";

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
  /** Whether one of its devices tells about somebody's health, whatever became of that. */
  isPrivate: boolean;
}

export interface Field {
  name: FieldName;
  status: "clear" | "open" | "accepted" | "left_out";
  /** Health concerns one person only. */
  isPrivate: boolean;
  /** Whether the anchor still holds without what the dashboard shows elsewhere. */
  isNew: boolean;
  sources: Source[];
}

export interface Fields {
  /** In the order of `FIELD_NAMES`. */
  fields: Field[];
  /**
   * What people could want to see, but that fits no field: a device, or an integration when a choice
   * about it means nothing but such devices. The most meanings first.
   */
  candidates: Source[];
  /** Left out one by one with `topics.sources`, whatever they are. */
  leftOut: Source[];
  /** Everything that tells about somebody's health, also if the field takes nothing of it. */
  privateThings: ReadonlySet<Thing>;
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
  /** Missing where no field asks for it: in what is only offered, and in what the user decided. */
  field?: FieldName;
  meaning: string;
  /** Whether the user decided where it belongs. */
  isDecided?: boolean;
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
  /** Only of what the user put there. */
  chosen?: Chosen;
}

/** What the user decided about, as one source. */
interface Chosen {
  /** The name that the choice has in `topics.sources`. */
  id: string;
  choice: SourceChoice;
  readings: Reading[];
  faults: string[];
  /** All of its devices, and what their diagnostics say of technology. */
  things: Set<Thing>;
  technical: Reading[];
}

interface Survey {
  /** Also of what the user decided about, because it still says something about the home. */
  readings: Reading[];
  chosen: Chosen[];
  /** Everything the user decided about, also without a meaning. */
  decided: ReadonlySet<Fact>;
  everyday: Map<Thing, Reading[]>;
  faults: Map<Thing, Fact[]>;
  /** What diagnostics say of technology, by integration, without what the user decided. */
  technical: Map<string, Reading[]>;
  /** The same of energy, for an inverter or a forecast. */
  energetic: Map<string, Reading[]>;
  /** What devices say that only keep other technology going, by integration. */
  keeping: Map<string, Reading[]>;
  /** The origins that tell the weather. */
  weather: Set<string>;
  /** Devices that switch something, such as a socket. */
  switching: Set<Thing>;
  /** Devices that change the air of a room, such as a purifier. */
  changingAir: Set<Thing>;
  /** Devices that are recognised as a whole or in question. */
  understood: ReadonlySet<Thing>;
  privateThings: ReadonlySet<Thing>;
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
const CLEAR: FieldName[] = ["activity", "technology", "development"];
/** Whether a field always gets its place without a question. Others do if their sources are clear. */
export const isClear = (name: FieldName): boolean => CLEAR.includes(name);
/** What one operates, which rooms and other cards have a use for. */
const OPERATED_DOMAINS = [...LEADING_DOMAINS, "switch"];
/** The meaning of what only the user understands. */
const OTHER = "other";

export function findFields(context: FieldContext): Fields {
  const { inventory, shown, topics } = context;
  const surveyed = survey(context);
  const { readings, chosen, faults, weather, switching, changingAir, privateThings } = surveyed;
  const homeWith = (all: Reading[]): Home => ({
    realAreas: inventory.realAreas,
    weather,
    changingAir,
    measuresEnergy: measuresEnergy(all, switching),
  });
  const isUnshown = ({ fact }: Reading): boolean => !shown.has(fact.id);
  const claims = claimsOf(
    readings.filter(({ isDecided }) => !isDecided),
    homeWith(readings),
  );
  for (const item of chosen)
    if (item.choice !== "leave_out")
      addTo(claims, item.choice, {
        group: { id: item.id, known: item.choice, readings: item.readings },
        readings: item.readings,
        chosen: item,
      });
  const unshownHome = homeWith(readings.filter(isUnshown));

  const sourceByHand = ({ id, readings: own, faults: ownFaults }: Chosen): Source => ({
    ...sourceOf(id, own, ownFaults, privateThings),
    isByHand: true,
  });

  // Before the diagnostics are added, so that these change nothing for what is offered.
  const candidates = candidatesOf(context, surveyed, claims);
  const clear = new Set<FieldName>();
  for (const name of SHARED) {
    const all = (claims.get(name) ?? []).filter((claim) => !claim.chosen);
    const sure = all.filter((claim) => isSure(name, claim, switching));
    if (sure.length === 0) continue;
    clear.add(name);
    // The user decided about the field as a whole, or each of the others is a question of its own.
    if (name !== "environment" || topics?.fields?.[name]) continue;
    const unsure = all.filter((claim) => !sure.includes(claim));
    claims.set(
      name,
      claims.get(name)!.filter((claim) => !unsure.includes(claim)),
    );
    candidates.push(
      ...unsure.map(({ group, readings: own }) =>
        sourceOf(group.id, own, faultsOf(own, faults), privateThings),
      ),
    );
  }
  for (const claim of energeticClaims(surveyed, claims)) addTo(claims, "energy", claim);
  if (claims.get("energy")?.some((claim) => isSure("energy", claim, switching)))
    clear.add("energy");
  for (const claim of technicalClaims(context, surveyed, claims))
    addTo(claims, "technology", claim);
  addKeeping(surveyed, claims);

  const fields = FIELD_NAMES.filter((name) => claims.has(name)).map((name): Field => {
    const all = claims.get(name)!;
    const byHand = all.filter((claim) => claim.chosen);
    const isLeftOut = topics?.fields?.[name] === "leave_out";
    // A source that the user put into a field they left out is there alone.
    const claimed = isLeftOut && byHand.length > 0 ? byHand : all;
    const sources = claimed.map((claim) =>
      claim.chosen
        ? sourceByHand(claim.chosen)
        : {
            ...sourceOf(
              claim.group.id,
              claim.readings,
              faultsOf(claim.readings, faults),
              privateThings,
            ),
            // Found by itself, it holds nothing but the activity, which everybody may see.
            ...(name === "activity" && { isPrivate: false }),
          },
    );
    return {
      name,
      status: statusOf(topics?.fields?.[name], isClear(name) || clear.has(name), byHand.length > 0),
      isPrivate: name === "health",
      isNew: claimed.some(({ group }) =>
        belongsTo(name, { ...group, readings: group.readings.filter(isUnshown) }, unshownHome),
      ),
      sources,
    };
  });

  const leftOut = chosen.filter(({ choice }) => choice === "leave_out").map(sourceByHand);
  return { fields, candidates, leftOut, privateThings };
}

/**
 * Integrations that tell the values of a server or of a storage as diagnostics only. Where such an
 * integration says anything else that a field or a question is about, that counts alone.
 */
function technicalClaims(
  { inventory, topics }: FieldContext,
  { technical, everyday, understood }: Survey,
  claims: ReadonlyMap<FieldName, Claim[]>,
): Claim[] {
  if (technical.size === 0) return [];
  const taken = new Set(
    [
      // What the user decided about one device says nothing about the others.
      ...[...claims.values()].flat().flatMap((claim) => (claim.chosen ? [] : claim.readings)),
      ...[...everyday.values()].flat(),
    ].map(({ fact }) => fact.platform),
  );
  return [...technical].flatMap(([id, readings]): Claim[] => {
    if (taken.has(id)) return [];
    const things = inventory.things.filter(
      (thing) =>
        !Object.hasOwn(topics?.sources ?? {}, thing.id) &&
        thing.facts.some(({ platform }) => platform === id),
    );
    const isOther = things.some((thing) => understood.has(thing));
    return isOther || !formsTechnology(id, things)
      ? []
      : [{ group: { id, known: "technology", readings }, readings }];
  });
}

/** Integrations that tell nothing but diagnostics, and among them what the whole home uses or makes. */
function energeticClaims(
  { energetic, readings, switching }: Survey,
  claims: ReadonlyMap<FieldName, Claim[]>,
): Claim[] {
  if (energetic.size === 0) return [];
  const taken = new Set([
    ...readings.map(({ fact }) => fact.platform),
    ...[...claims.values()].flat().map(({ group }) => group.id),
  ]);
  return [...energetic].flatMap(([id, own]): Claim[] =>
    taken.has(id) || !own.some((reading) => tellsOfHome(reading, switching))
      ? []
      : [{ group: { id, known: "energy", readings: own }, readings: own }],
  );
}

/**
 * Routers, watched addresses, the backup and the like join the technology. One that another field
 * already has stays there, and a server keeps what it says of its load.
 */
function addKeeping({ keeping }: Survey, claims: Map<FieldName, Claim[]>): void {
  if (keeping.size === 0) return;
  const others = new Set(
    [...claims]
      .filter(([name]) => name !== "technology" && name !== "energy")
      .flatMap(([, claimed]) => claimed.flatMap((claim) => claim.readings))
      .map(({ thing }) => thing),
  );
  for (const [id, all] of keeping) {
    const own = all.filter(({ thing }) => !others.has(thing));
    if (own.length === 0) continue;
    const claim = claims.get("technology")?.find(({ group, chosen }) => !chosen && group.id === id);
    if (!claim) {
      addTo(claims, "technology", {
        group: { id, known: "technology", readings: own },
        readings: own,
      });
      continue;
    }
    const known = new Set(claim.readings.map(({ fact }) => fact));
    const added = own.filter(({ fact }) => !known.has(fact));
    // New objects, because the group can still be that of a claim in another field.
    Object.assign(claim, {
      readings: [...claim.readings, ...added],
      group: { ...claim.group, readings: [...claim.group.readings, ...added] },
    });
  }
}

function candidatesOf(
  context: FieldContext,
  survey: Survey,
  claims: ReadonlyMap<FieldName, Claim[]>,
): Source[] {
  const { readings, everyday, faults, privateThings } = survey;
  // Many devices measure their power besides what they are for, so energy settles nothing.
  const settled = new Set(
    [...claims]
      .filter(([name]) => name !== "energy")
      .flatMap(([, claimed]) => claimed.flatMap((claim) => claim.readings))
      .map(({ thing }) => thing),
  );
  const measuring = new Set(ofField("energy", readings).map(({ thing }) => thing));
  const devices = new Map(
    [...everyday].filter(
      ([thing, values]) => !settled.has(thing) && isWorthOffering(values, measuring.has(thing)),
    ),
  );
  const alike = alikeIn(devices, context, survey, claims);
  const candidates = new Map<string, Reading[]>();
  for (const [thing, values] of devices) {
    const { platform } = values[0]!.fact;
    const id = alike.has(platform) ? platform : thing.id;
    for (const value of values) addTo(candidates, id, value);
  }
  return [...candidates]
    .map(([id, values]) => sourceOf(id, values, faultsOf(values, faults), privateThings))
    .sort((a, b) => b.values.length - a.values.length);
}

/**
 * The integrations with several such devices and nothing else that is recognised, so that one
 * question is enough for all of them. What the user decided about a device alone stays as it is.
 */
function alikeIn(
  devices: ReadonlyMap<Thing, Reading[]>,
  { inventory, shown }: FieldContext,
  { understood, decided }: Survey,
  claims: ReadonlyMap<FieldName, Claim[]>,
): ReadonlySet<string> {
  const counts = new Map<string, number>();
  const others = new Set<string>();
  for (const values of devices.values()) {
    const platforms = new Set(values.map(({ fact }) => fact.platform));
    for (const platform of platforms) {
      counts.set(platform, (counts.get(platform) ?? 0) + 1);
      if (platforms.size > 1) others.add(platform);
    }
  }
  const alike = [...counts].filter(([id, count]) => count > 1 && !CARRIERS.has(id));
  if (alike.length === 0) return new Set();

  for (const { chosen, readings } of [...claims.values()].flat())
    if (!chosen) for (const { fact } of readings) others.add(fact.platform);
  for (const thing of inventory.things) {
    for (const fact of thing.facts) {
      if (decided.has(fact)) continue;
      const isUsed =
        !devices.has(thing) &&
        !fact.category &&
        (shown.has(fact.id) || OPERATED_DOMAINS.includes(fact.domain));
      if (isUsed || understood.has(thing)) others.add(fact.platform);
    }
  }
  return new Set(alike.map(([id]) => id).filter((id) => !others.has(id)));
}

/** Everything that a source stands for. */
export const entitiesOf = ({ values, faults }: Source): string[] => [
  ...values.flatMap(({ entities }) => entities),
  ...faults,
];

/**
 * What belongs to a field without any doubt: a service tells of the air outside, while a device
 * without an area may stand in a room, and a few sockets do not say what the home uses.
 */
const isSure = (name: FieldName, { readings }: Claim, switching: ReadonlySet<Thing>): boolean =>
  name === "media" ||
  (name === "environment" && readings.every(({ thing }) => thing.isService)) ||
  (name === "energy" && readings.some((reading) => tellsOfHome(reading, switching)));

function statusOf(
  choice: FieldChoice | undefined,
  isKnown: boolean,
  hasSourceByHand: boolean,
): Field["status"] {
  if (choice === "leave_out" && !hasSourceByHand) return "left_out";
  if (choice) return "accepted";
  if (isKnown) return "clear";
  return hasSourceByHand ? "accepted" : "open";
}

/** The only walk over all entities. */
function survey({ inventory, found, doubts, topics }: FieldContext): Survey {
  const understood = new Set([
    ...found.filter(({ ability }) => WHOLE_DEVICE.includes(ability)).map(({ thing }) => thing),
    ...doubts.map(({ thing }) => thing),
  ]);
  const sources = new Map(Object.entries(topics?.sources ?? {}));
  const readings: Reading[] = [];
  const chosen = new Map<string, Chosen>();
  const decided = new Set<Fact>();
  const everyday: Survey["everyday"] = new Map();
  const faults: Survey["faults"] = new Map();
  const technical: Survey["technical"] = new Map();
  const energetic: Survey["energetic"] = new Map();
  const keeping: Survey["keeping"] = new Map();
  const weather: Survey["weather"] = new Set();
  const switching: Survey["switching"] = new Set();
  const changingAir: Survey["changingAir"] = new Set();
  const privateThings = new Set<Thing>();
  for (const thing of inventory.things) {
    const isUnderstood = understood.has(thing);
    if (!isUnderstood && !sources.has(thing.id))
      for (const reading of keepingOf(thing))
        if (!sources.has(reading.fact.platform)) addTo(keeping, reading.fact.platform, reading);
    for (const fact of thing.facts) {
      if (fact.domain === "weather") weather.add(originOf(fact, thing));
      if (fact.domain === "switch" && !fact.category) switching.add(thing);
      if (AIR_DOMAINS.includes(fact.domain)) changingAir.add(thing);
      const key = [thing.id, fact.platform].find((id) => sources.has(id));
      const isDecided = key !== undefined;
      if (speaksOfHealth(fact)) privateThings.add(thing);
      if (isDecided) {
        decided.add(fact);
        if (sources.get(key) === "health" && !fact.category) privateThings.add(thing);
        choose(chosen, key, sources.get(key)!, fact, thing);
      }
      if (knownField(fact.platform) === "none") continue;
      if (!isDecided && !isUnderstood && !CARRIERS.has(fact.platform) && isTechnical(fact))
        addTo(technical, fact.platform, technicalReading(fact, thing));
      if (
        fact.category === "diagnostic" &&
        !isDecided &&
        !isUnderstood &&
        !CARRIERS.has(fact.platform)
      ) {
        const told = meaningIn(thing, { ...fact, category: undefined });
        if (told?.field === "energy")
          addTo(energetic, fact.platform, { fact, thing, field: "energy", meaning: told.name });
      }
      const meaning = meaningIn(thing, fact);
      if (!isDecided && !isUnderstood && !thing.isService && isOfEverydayLife(fact))
        addTo(everyday, thing, { fact, thing, meaning: fact.deviceClass });
      if (!meaning) continue;
      const { field, name } = meaning;
      // What a machine uses is no part of its program, so it still counts.
      if (isUnderstood && field !== "energy") continue;
      // A speaker of the home is no service.
      if (field === "media" && !thing.isService) continue;
      if (name === "fault") addTo(faults, thing, fact);
      readings.push({ fact, thing, field, meaning: name, isDecided });
    }
  }
  return {
    readings,
    // Settings alone are nothing to show, and diagnostics only where they are those of a server.
    chosen: [...chosen.values()]
      .map((item) => (isToldByDiagnostics(item) ? { ...item, readings: item.technical } : item))
      .filter((item) => item.readings.length > 0),
    decided,
    everyday,
    faults,
    technical,
    energetic,
    keeping,
    weather,
    switching,
    changingAir,
    understood,
    privateThings,
  };
}

/** What a router, a watched address or the backup says. */
function keepingOf(thing: Thing): Reading[] {
  const found = technicalOf(thing);
  if (!found) return [];
  const facts = new Map(thing.facts.map((fact) => [fact.id, fact]));
  return found.entities
    .map((id) => facts.get(id)!)
    .filter(({ platform }) => !CARRIERS.has(platform) && knownField(platform) !== "none")
    .map((fact) => ({ fact, thing, field: "technology", meaning: found.kind }));
}

const technicalReading = (fact: Fact, thing: Thing): Reading => ({
  fact,
  thing,
  field: "technology",
  meaning: meaningOf({ ...fact, category: undefined })!.name,
});

/** Also what was left out, which else could not be brought back. */
const isToldByDiagnostics = ({ choice, readings, technical, things }: Chosen): boolean =>
  readings.every(({ meaning }) => meaning === OTHER) &&
  technical.length > 0 &&
  (choice === "technology" || choice === "leave_out") &&
  formsTechnology(technical[0]!.fact.platform, [...things]);

/** Adds a fact to what the user decided about, whatever it says. */
function choose(
  chosen: Map<string, Chosen>,
  id: string,
  choice: SourceChoice,
  fact: Fact,
  thing: Thing,
): void {
  const item = chosen.get(id) ?? {
    ...{ id, choice, readings: [], faults: [] },
    ...{ things: new Set<Thing>(), technical: [] },
  };
  chosen.set(id, item);
  const meaning = meaningIn(thing, fact);
  if (meaning?.name === "fault") item.faults.push(fact.id);
  item.things.add(thing);
  if (isTechnical(fact)) item.technical.push(technicalReading(fact, thing));
  if (fact.category) return;
  item.readings.push({
    fact,
    thing,
    meaning: meaningFor(choice, fact, meaning),
  });
}

/** In a field, only its own meanings count. What is left out keeps what it says, as a candidate has it. */
function meaningFor(choice: SourceChoice, fact: Fact, meaning: Meaning | undefined): string {
  if (choice === "leave_out")
    return isOfEverydayLife(fact) ? fact.deviceClass : (meaning?.name ?? OTHER);
  return meaning?.field === choice ? meaning.name : OTHER;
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
    const known = fieldKnownFor(fact.platform);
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

const knownField = (platform: string): FieldName | "none" | undefined =>
  Object.hasOwn(KNOWN_FIELDS, platform) ? KNOWN_FIELDS[platform] : undefined;

function fieldKnownFor(platform: string): FieldName | undefined {
  const known = knownField(platform);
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
  development: (own) =>
    (new Set(own.map(({ fact }) => fact.key)).size >= 3 || own.some(isLastBuild)) &&
    !own.some(({ thing }) => thing.facts.some(isAboutMedia)),
  energy: (_own, _all, { measuresEnergy: isMeasured }) => isMeasured,
  // One number about films can be that of a recorder.
  media: (own) =>
    own.some(({ meaning }) => meaning === "player") ||
    new Set(own.map(({ fact }) => fact.key)).size >= 3,
  // One sensor or purifier inside silences the whole integration: it makes devices for rooms, and
  // one without an area is more likely not assigned yet than outside. The area of a service is only
  // that of the person who set it up.
  environment: (own, _all, { realAreas, weather, changingAir }) =>
    own.every(
      ({ fact, thing }) =>
        !weather.has(originOf(fact, thing)) &&
        !changingAir.has(thing) &&
        // The area of a service says nothing: what it tells of is outside all the same.
        (thing.isService || !(fact.areaId && realAreas.has(fact.areaId))),
    ),
};

/** Only what builds software speaks of the last build, and it does so as a service. */
const isLastBuild = ({ fact, thing, meaning }: Reading): boolean =>
  thing.isService && meaning === "builds" && /(^|_)(last|latest)_/.test(fact.key);

function hasSteps(readings: Reading[]): boolean {
  return readings.some(({ meaning }) => meaning === "steps");
}

/**
 * One socket with a meter says nothing about the home, so all sources count together. A helper
 * without a device only repeats what a device measures. A socket can call what it gives "import",
 * so it is no meter of the house. A service is no socket: what it measures is that of the house.
 */
function measuresEnergy(readings: Reading[], switching: ReadonlySet<Thing>): boolean {
  const own = ofField("energy", readings);
  return (
    own.some((reading) => tellsOfHome(reading, switching)) ||
    new Set(own.map(({ thing }) => thing).filter(({ isDevice }) => isDevice)).size >= 3
  );
}

const tellsOfHome = ({ meaning, thing, fact }: Reading, switching: ReadonlySet<Thing>): boolean =>
  isOfSolar(fact) ||
  (!switching.has(thing) && (["grid", "price"].includes(meaning) || thing.isService));

const ofField = (name: FieldName, readings: Reading[]): Reading[] =>
  readings.filter(({ field }) => field === name);

const meaningsOf = (readings: Reading[]): Set<string> =>
  new Set(readings.map(({ meaning }) => meaning));

/** Numbers and valves can have such a class as well, but they are set, not read. */
export const isOfEverydayLife = (fact: Fact): boolean =>
  fact.domain === "sensor" &&
  !fact.category &&
  (isEveryday(fact) || fact.deviceClass === "pressure");

/** One pressure alone may be that of a tyre or of the air. */
const isWorthOffering = (values: Reading[], isMeasuring: boolean): boolean =>
  isMeasuring
    ? values.some(({ fact }) => BESIDE_POWER.includes(fact.deviceClass))
    : values.length > 1 || values.some(({ fact }) => isEveryday(fact));

const thingsOf = (readings: Reading[]): Thing[] => [...new Set(readings.map(({ thing }) => thing))];

/** The faults that the same origins tell about the same devices. */
function faultsOf(readings: Reading[], faults: Survey["faults"]): string[] {
  const origins = new Set(readings.map(({ fact, thing }) => originOf(fact, thing)));
  return thingsOf(readings).flatMap((thing) =>
    (faults.get(thing) ?? [])
      .filter((fact) => origins.has(originOf(fact, thing)))
      .map(({ id }) => id),
  );
}

function sourceOf(
  id: string,
  readings: Reading[],
  faults: string[],
  privateThings: ReadonlySet<Thing>,
): Source {
  const things = thingsOf(readings);
  const values = new Map<string, string[]>();
  for (const { meaning, fact } of readings) addTo(values, meaning, fact.id);
  return {
    id,
    platform: readings[0]!.fact.platform,
    things,
    values: [...values].map(([meaning, entities]) => ({ meaning, entities })),
    faults,
    isByHand: false,
    isPrivate: things.some((thing) => privateThings.has(thing)),
  };
}

function addTo<Key, Item>(map: Map<Key, Item[]>, key: Key, item: Item): void {
  const items = map.get(key);
  if (items) items.push(item);
  else map.set(key, [item]);
}
