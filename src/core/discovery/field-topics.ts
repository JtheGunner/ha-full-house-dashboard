/**
 * The pages of fields of life: what the values of their sources stand for, and whether that is
 * enough for a page. Told by class, unit and the integration's key, never by a name; what no rule
 * fits is left out instead of guessed.
 */
import { entityIdSet, type PageField, type TopicsConfig } from "../config";
import {
  energyItemsOf,
  hasAnyEnergy,
  hasEnergyPage,
  onPageOf,
  type EnergyItems,
} from "./energy-items";
import type { Fields, Source } from "./fields";
import type { Fact, Inventory, Thing } from "./inventory";
import { isAboutMedia, isDataRate, type FieldName } from "./meanings";
import { technicalOf, type TechnicalKind } from "./technical";
import { isHiddenAlone, isOfFieldOnly } from "./value-kinds";

import { notesOf, type Note } from "./notes";

/** `good_to_know`: what energy, environment and media tell where they have no page of their own. */
export type FieldTopic =
  "energy" | "good_to_know" | "projects" | "technology" | "projects_technology";

/** What a counter counts over. */
export type Period = "month" | "week";
export interface Counter {
  id: string;
  period: Period;
}

/**
 * An integration, or a device where the integration only carries it, with every entity that is read
 * of it: it is silent only when none of them answers.
 */
export interface Origin {
  platform: string;
  /** Missing for a whole integration. */
  thing?: Thing;
  probes: string[];
}

/** A repository, or a project of an issue tracker. */
export interface Project {
  thing: Thing;
  platform: string;
  commits?: Counter;
  solved?: Counter;
  /** How many tickets are open, and how many of them are critical. */
  open?: string;
  critical?: string;
  /** Problems that say the same as `critical`, for when that says nothing. */
  criticalFaults: string[];
  /** How many pull requests are open. */
  pulls?: string;
  /** The last result of builds and runs. */
  builds: string[];
  /** When it was worked on last: a time, or how long ago that is. */
  active?: string;
  /** Problems that `critical` does not count. */
  faults: string[];
}

export interface Development {
  projects: Project[];
  /** Accounts with totals, which hold what the projects count, too. */
  accounts: Pick<Project, "thing" | "platform" | "commits" | "solved">[];
  /** What the user put there and no rule fits. */
  others: string[];
  origins: Origin[];
}

export interface Server {
  thing: Thing;
  cpu?: string;
  memory?: string;
  /** Says by its state that the server is off. */
  status?: string;
  /** Says whether it runs; one that was stopped is no fault. */
  running?: string;
}

export interface Storage {
  /** The entity that stands for it. */
  id: string;
  thing: Thing;
  /**
   * How full it is, in percent; `isFree` where the entity says what is left. The first one that says
   * anything counts.
   */
  levels?: { id: string; isFree: boolean }[];
  /** How much is used and free, and how much there is at all. */
  used?: string;
  free?: string;
  total?: string;
  /** Whether its device has several, so that its name has to tell them apart. */
  isOneOfMany: boolean;
  /**
   * Where several have the same key, the sizes of all of them, as one object that they share: which
   * belongs to this one is unknown, but they can tell that two of them are the same disk.
   */
  sizes?: { used: string[]; free: string[]; total: string[] };
  /** Not for the disk inside a server or a service, which only counts when it is full. */
  isListed: boolean;
  /** The server or guest whose device it is on, and those that this one is part of. */
  hosts: Server[];
}

/** The speed of a connection. */
export interface Connection {
  thing: Thing;
  down?: string;
  up?: string;
  latency?: string;
  /** Speeds of which no key says the direction; they stand with their own names. */
  others: string[];
  /** Several times in milliseconds of which no key says what they are, with their own names too. */
  unclear: string[];
}

/** What only keeps other technology going, such as a router, a watched address or the backup. */
export interface Keeper {
  thing: Thing;
  kind: TechnicalKind;
  /** What its line says. */
  headline: string[];
  /** What it says and what one operates of it, the most important first. */
  entities: string[];
}

/** So many values are on the line of a router; the backup only says when it was made. */
const MAX_HEADLINE = 3;

export interface Fault {
  id: string;
  fault: "on" | "off";
  /** Says whether what has the problem runs; while it does not, nothing is wrong with it. */
  running?: string;
}

export interface Technology {
  servers: Server[];
  /** What runs on servers, each with the entity that says whether it does. */
  services: string[];
  storages: Storage[];
  lines: Connection[];
  keepers: Keeper[];
  /** Entities that tell a problem, with the state that means one. */
  faults: Fault[];
  others: string[];
  origins: Origin[];
}

/** A page for one field or, where both have little, for the two together. */
export interface FieldTile {
  topic: FieldTopic;
  development?: Development;
  technology?: Technology;
  notes?: Note[];
  energy?: EnergyItems;
}

export interface FieldItems {
  /** Without what has a place on the page of its field; the rest of such a device stays. */
  notes: Note[];
  /** The devices on the page of energy, by their ids. */
  onEnergyPage?: ReadonlySet<string>;
  /** All of them, for a dashboard that does not show that page. */
  allNotes: Note[];
  /** Whether `notes` has energy as well, although that is enough for a page. */
  isEnergyListed?: boolean;
  /** Missing while the field is hidden, left out or a question. */
  energy?: EnergyItems;
  development: Development;
  technology: Technology;
}

/** So many devices are enough for a page. */
const ENOUGH = 3;

interface Group {
  platform: string;
  isByHand: boolean;
  /** Whether it is a device of an integration that only carries others. */
  isDevice: boolean;
  values: string[];
  /** The facts of its integration, by device. */
  facts: Map<Thing, Fact[]>;
}

/**
 * What both fields have, without those that the user hid or left out. The pages are the same for
 * everybody, so what tells about a person has no place on them.
 */
export function fieldItemsOf(
  inventory: Inventory,
  { fields, personalThings }: Pick<Fields, "fields" | "personalThings">,
  topics: TopicsConfig = {},
): FieldItems {
  const isForAll =
    (name: PageField) =>
    (fact: Fact, thing: Thing): boolean =>
      personalThings.has(thing.id) ? isOfFieldOnly(fact, name) : !isHiddenAlone(fact, thing.facts);
  const sourcesOf = (name: PageField): Source[] | undefined => {
    const field = fields.find((item) => item.name === name);
    const isShown = field && ["clear", "accepted"].includes(field.status);
    return isShown && !topics.hide?.includes(name) ? field.sources : undefined;
  };
  const groupsOf = (name: PageField): Group[] =>
    (sourcesOf(name) ?? []).map((source) => groupOf(source, inventory, topics, isForAll(name)));
  const leftOut = entityIdSet(topics.leave_out);
  const isEnergyForAll = isForAll("energy");
  const energySources = sourcesOf("energy");
  const energy =
    energySources &&
    energyItemsOf(
      energySources,
      (fact, thing) => !leftOut.has(fact.id) && isEnergyForAll(fact, thing),
    );
  const onPage =
    energySources && energy && hasEnergyPage(energy) ? onPageOf(energy, energySources) : undefined;
  const allNotes = notesOf(fields, topics, isForAll);
  const ofEnergy = fields.filter(({ name }) => name === "energy");
  return {
    notes: onPage
      ? [
          ...notesOf(ofEnergy, topics, isForAll, onPage),
          ...allNotes.filter(({ field }) => field !== "energy"),
        ]
      : allNotes,
    allNotes,
    ...(onPage && { onEnergyPage: onPage.things }),
    ...(energy && { energy }),
    development: developmentOf(groupsOf("development")),
    technology: technologyOf(groupsOf("technology")),
  };
}

/** Whether a field of the list has a page as well; the list keeps what has no place there. */
export const hasOwnPage = (
  { energy, isEnergyListed }: Pick<FieldItems, "energy" | "isEnergyListed">,
  name: FieldName,
): boolean => name === "energy" && !isEnergyListed && energy !== undefined && hasEnergyPage(energy);

/** Whether a tile has enough for a page; a few notes fit into the tile and its popup. */
export const hasPage = ({ topic, notes = [] }: FieldTile): boolean =>
  topic !== "good_to_know" || notes.length >= ENOUGH;

/** What concerns everybody comes first; a single note is enough, because it is nowhere else. */
export const fieldTilesOf = (items: FieldItems): FieldTile[] => [
  ...(hasOwnPage(items, "energy") ? [{ topic: "energy" as const, energy: items.energy }] : []),
  ...(items.notes.length > 0 ? [{ topic: "good_to_know" as const, notes: items.notes }] : []),
  ...machineTilesOf(items),
];

interface WithFields {
  layout: { fieldTiles: FieldTile[] };
  fieldItems: FieldItems;
}
/** For as long as the discovery is the same, because every card asks with each new state. */
const listedEnergy = new WeakMap<WithFields, WithFields>();

/**
 * For a dashboard edited by hand that shows nothing of energy: what would have its place on that
 * page stays under what is good to know, or it would be nowhere. Only sockets and the like, which
 * that list never has without the word of the user, are not shown then.
 */
export function withEnergyListed<T extends WithFields>(discovery: T): T {
  const { layout, fieldItems } = discovery;
  if (!hasOwnPage(fieldItems, "energy")) return discovery;
  const known = listedEnergy.get(discovery) as T | undefined;
  if (known) return known;
  const items = { ...fieldItems, notes: fieldItems.allNotes, isEnergyListed: true };
  const listed = {
    ...discovery,
    layout: { ...layout, fieldTiles: fieldTilesOf(items) },
    fieldItems: items,
  };
  listedEnergy.set(discovery, listed);
  return listed;
}

function machineTilesOf({ development, technology }: FieldItems): FieldTile[] {
  const [projects, machines] = [countOf(development), weightOf(technology)];
  const isProjectsLarge =
    projects >= ENOUGH || new Set(development.projects.map(({ platform }) => platform)).size > 1;
  const isTechnologyLarge = machines >= ENOUGH || hasFullDevice(technology);
  if (isProjectsLarge || isTechnologyLarge)
    return [
      ...(isProjectsLarge ? [{ topic: "projects" as const, development }] : []),
      ...(isTechnologyLarge ? [{ topic: "technology" as const, technology }] : []),
    ];
  return projects > 0 && machines > 0 && projects + machines >= ENOUGH
    ? [{ topic: "projects_technology", development, technology }]
    : [];
}

/** For as long as the devices are the same: what is watched is kept by the tile. */
const madeTiles = new WeakMap<FieldItems, Map<FieldTopic, FieldTile>>();

/**
 * What the tile and the page of a topic speak of. Like those of the other topics, they stay when
 * the home has less than they need by now, as long as there is anything.
 */
export function fieldTileFor(
  { layout, fieldItems }: { layout: { fieldTiles: FieldTile[] }; fieldItems: FieldItems },
  topic: FieldTopic,
): FieldTile | undefined {
  const tile = layout.fieldTiles.find((item) => item.topic === topic);
  const known = tile ?? madeTiles.get(fieldItems)?.get(topic);
  if (known) return known;
  const made = tileOf(fieldItems, topic);
  if (made) madeTiles.set(fieldItems, new Map(madeTiles.get(fieldItems)).set(topic, made));
  return made;
}

function tileOf(
  { development, technology, notes, energy }: FieldItems,
  topic: FieldTopic,
): FieldTile | undefined {
  if (topic === "energy") return energy && hasAnyEnergy(energy) ? { topic, energy } : undefined;
  if (topic === "good_to_know") return notes.length > 0 ? { topic, notes } : undefined;
  const hasProjects = topic !== "technology" && countOf(development) > 0;
  const hasTechnology = topic !== "projects" && weightOf(technology) > 0;
  if (!hasProjects && !hasTechnology) return undefined;
  return {
    topic,
    ...(hasProjects && { development }),
    ...(hasTechnology && { technology }),
  };
}

const countOf = ({ projects, others }: Development): number => projects.length + others.length;

/**
 * How many lines it would be; what runs on servers is a single one, and so is the network. The
 * backup is in every home and no reason for a page.
 */
function weightOf({ servers, services, storages, lines, keepers, others }: Technology): number {
  const things = new Set(
    [...servers, ...storages.filter(({ isListed }) => isListed), ...lines].map(
      ({ thing }) => thing,
    ),
  );
  const network = keepers.some(({ kind, thing }) => kind !== "backup" && !things.has(thing))
    ? 1
    : 0;
  return things.size + Math.min(services.length, 1) + network + others.length;
}

/** One storage server has enough to say alone, also when its volumes are devices of their own. */
function hasFullDevice({ servers, storages }: Technology): boolean {
  const ids = new Set<string | undefined>(servers.map(({ thing }) => thing.id));
  return storages.some(
    ({ thing, isOneOfMany, isListed }) =>
      isOneOfMany || ids.has(thing.id) || (isListed && ids.has(thing.via)),
  );
}

/**
 * Also diagnostics and devices without a meaning of their own: a storage server tells its load as a
 * diagnostic, and a service only whether it runs.
 */
function groupOf(
  { id, platform, things, values, isByHand }: Source,
  inventory: Inventory,
  { sources = {}, leave_out }: TopicsConfig,
  isForAll: (fact: Fact, thing: Thing) => boolean,
): Group {
  const leftOut = entityIdSet(leave_out);
  const isDevice = id !== platform;
  const own = isDevice ? things : inventory.things.filter((thing) => !sources[thing.id]);
  const facts = new Map(
    own.flatMap((thing): [Thing, Fact[]][] => {
      const some = thing.facts.filter(
        (fact) => fact.platform === platform && !leftOut.has(fact.id) && isForAll(fact, thing),
      );
      return some.length > 0 ? [[thing, some]] : [];
    }),
  );
  const personal = new Set(
    things.flatMap((thing) =>
      thing.facts.filter((fact) => !isForAll(fact, thing)).map((fact) => fact.id),
    ),
  );
  return {
    platform,
    isByHand,
    isDevice,
    values: values
      .flatMap(({ entities }) => entities)
      .filter((entity) => !leftOut.has(entity) && !personal.has(entity)),
    facts,
  };
}

type Words = ReadonlySet<string>;
interface Worded {
  fact: Fact;
  words: Words;
}

const wordsOf = ({ key }: Fact): Words => new Set(key.toLowerCase().split("_"));
const worded = (facts: Fact[]): Worded[] => facts.map((fact) => ({ fact, words: wordsOf(fact) }));
const hasAny = (words: Words, wanted: string[]): boolean => wanted.some((word) => words.has(word));
const hasOnly = (words: Words, allowed: string[]): boolean =>
  [...words].every((word) => allowed.includes(word));
const isSensor = ({ domain }: Fact): boolean => domain === "sensor";
const isProblem = ({ domain, deviceClass }: Fact): boolean =>
  domain === "binary_sensor" && deviceClass === "problem";
/** A plain number, such as how many there are. */
const isCount = (fact: Fact): boolean =>
  isSensor(fact) && fact.deviceClass === "" && fact.unit !== "%" && fact.options.length === 0;

const TICKETS = ["issue", "issues", "ticket", "tickets"];
const SOLVED = ["resolved", "solved", "closed", "completed"];
const PULLS = ["pull", "pulls"];
/** What may stand beside the name of something that is open. */
const OPEN = ["open", "count", "number", "active", "request", "requests"];
const BUILDS = ["ci", "build", "builds", "pipeline", "actions", "workflow"];
/** With these, such a key is no result. */
const NO_RESULT = ["rate", "duration", "time", "date", "number", "count", "url", "id", "total"];
const LAST = ["last", "latest", "since"];
const WORK = ["commit", "push", "activity", "updated"];
/** What only an account has. */
const ACCOUNT = ["followers", "following", "contributions", "repositories", "repos", "gists"];
/** An average is no count. */
const AVERAGE = ["per", "average", "avg", "mean", "rate"];
const PREVIOUS = ["last", "previous", "prev", "prior", "past"];

/** Seven days back from now, or the month so far. A calendar week is neither, so it has none. */
function periodOf(words: Words): Period | undefined {
  if (hasAny(words, AVERAGE)) return undefined;
  if (words.has("7d") || (words.has("7") && hasAny(words, ["day", "days"]))) return "week";
  // "12_month" and "last_month" are other times than this month.
  const isOther = hasAny(words, PREVIOUS) || [...words].some((word) => /^\d/.test(word));
  return !isOther && hasAny(words, ["month", "monthly"]) ? "month" : undefined;
}

/** The first one for a month, else for a week; what has no period is a total since ever. */
function counterOf(facts: Worded[], fits: (words: Words) => boolean): Counter | undefined {
  const all = facts.flatMap(({ fact, words }): Counter[] => {
    const period = isCount(fact) && fits(words) ? periodOf(words) : undefined;
    return period ? [{ id: fact.id, period }] : [];
  });
  return all.find(({ period }) => period === "month") ?? all[0];
}

function projectOf(thing: Thing, platform: string, facts: Worded[]): Project {
  const find = (fits: (item: Worded) => boolean): string | undefined => facts.find(fits)?.fact.id;
  const critical = find(
    ({ fact, words }) =>
      isCount(fact) &&
      hasAny(words, TICKETS) &&
      hasOnly(words, [...TICKETS, ...OPEN, "critical", "blocker"]) &&
      hasAny(words, ["critical", "blocker"]),
  );
  const problems = facts.filter(({ fact }) => isProblem(fact));
  const saysCritical = ({ words }: Worded): boolean =>
    critical !== undefined && words.has("critical");
  return {
    thing,
    platform,
    commits: counterOf(facts, (words) => words.has("commits")),
    solved: counterOf(facts, (words) => hasAny(words, TICKETS) && hasAny(words, SOLVED)),
    open: find(
      ({ fact, words }) =>
        isCount(fact) && hasAny(words, TICKETS) && hasOnly(words, [...TICKETS, ...OPEN]),
    ),
    critical,
    pulls: find(
      ({ fact, words }) =>
        isCount(fact) &&
        ((hasAny(words, PULLS) && hasOnly(words, [...PULLS, ...OPEN])) ||
          (words.has("merge") && hasOnly(words, ["merge", ...OPEN]))),
    ),
    builds: facts
      .filter(
        ({ fact, words }) =>
          isSensor(fact) &&
          fact.unit === "" &&
          ["", "enum"].includes(fact.deviceClass) &&
          hasAny(words, BUILDS) &&
          !hasAny(words, NO_RESULT),
      )
      .map(({ fact }) => fact.id),
    active: find(
      ({ fact, words }) =>
        isSensor(fact) &&
        ["timestamp", "duration"].includes(fact.deviceClass) &&
        hasAny(words, LAST) &&
        hasAny(words, WORK),
    ),
    criticalFaults: problems.filter(saysCritical).map(({ fact }) => fact.id),
    faults: problems.filter((item) => !saysCritical(item)).map(({ fact }) => fact.id),
  };
}

/**
 * "unclear" where a device has totals and only what an account can have as well: pull requests of
 * its own, or when it was updated.
 */
function kindOf(project: Project, facts: Worded[]): "project" | "account" | "unclear" | undefined {
  if (project.thing.facts.some(isAboutMedia)) return undefined;
  const { open, critical, pulls, builds, active, commits, solved } = project;
  const hasTotals = (commits ?? solved) !== undefined;
  if (builds.length > 0 || critical) return "project";
  if (facts.some(({ words }) => hasAny(words, ACCOUNT))) return hasTotals ? "account" : undefined;
  const isUpdate = facts.some(({ fact, words }) => fact.id === active && words.has("updated"));
  if (open || (active && !isUpdate)) return "project";
  if (pulls || active) return hasTotals ? "unclear" : "project";
  return hasTotals ? "account" : undefined;
}

function developmentOf(groups: Group[]): Development {
  const result: Development = { projects: [], accounts: [], others: [], origins: [] };
  for (const { platform, facts, isByHand, values, isDevice } of groups) {
    const all = [...facts].map(([thing, own]) => {
      const words = worded(own);
      const project = projectOf(thing, platform, words);
      return { project, kind: kindOf(project, words) };
    });
    const hasClear = all.some(({ kind }) => kind === "project");
    const ofKind = (...kinds: (string | undefined)[]): Project[] =>
      all.filter(({ kind }) => kind && kinds.includes(kind)).map(({ project }) => project);
    // Beside projects that are clear, what is not is the account that holds them.
    const projects = ofKind("project", hasClear ? undefined : "unclear");
    const accounts = ofKind("account", hasClear ? "unclear" : undefined);
    result.projects.push(...projects);
    result.accounts.push(...accounts);
    const others = isByHand && projects.length + accounts.length === 0 ? values : [];
    result.others.push(...others);
    const probes = projects.flatMap(({ builds, critical, open, pulls, active, commits, solved }) =>
      [...builds, critical, open, pulls, active, commits?.id, solved?.id].flatMap((id) => id ?? []),
    );
    addOrigin(result.origins, platform, isDevice, facts, [...probes, ...others]);
  }
  return result;
}

function addOrigin(
  origins: Origin[],
  platform: string,
  isDevice: boolean,
  facts: Map<Thing, Fact[]>,
  probes: string[],
): void {
  const [thing] = facts.keys();
  if (probes.length > 0)
    origins.push({ platform, probes, ...((isDevice || facts.size === 1) && { thing }) });
}

const PROCESSOR = ["cpu", "processor"];
const MEMORY = ["memory", "ram", "mem"];
/** What of a load is no load. */
const NOT_LOAD = [
  ...["temperature", "swap", "free", "available", "idle", "cached", "cache", "buffers"],
  ...["gpu", "core", "limit", "pressure", "wasted"],
];
/** Only a part of the load, or that of a part of the device; without any other, better than none. */
const PART_OF_LOAD = ["user", "system", "other", "nice", "iowait", "steal", "container"];
/**
 * A size needs one of these. "Used", "free" and "total" alone also speak of a mobile contract, and
 * without any word it can be what went through a router.
 */
const STORAGE = [
  ...["disk", "disks", "hdd", "ssd", "raid", "partition", "filesystem"],
  ...["storage", "pool", "space", "volume"],
];
/** What went through a disk, not what is on it. */
const TRANSFER = [
  ...["read", "reads", "write", "writes", "written", "transfer", "transferred", "traffic"],
  ...["sent", "received", "download", "downloaded", "upload", "uploaded", "rx", "tx"],
];
/** What a percentage of a disk says besides how full it is. */
const NOT_LEVEL = [
  ...["wear", "wearout", "endurance", "health", "life", "lifetime", "spare", "threshold"],
  ...["busy", "io", "active", "iowait", "hit", "error", "errors"],
  // How far something is that the storage does,
  ...["progress", "sync", "resync", "synced", "syncing", "synchronization", "scrub", "resilver"],
  ...["rebuild", "rebuilding", "recovery", "reshape", "repair", "check", "parity", "verify"],
  ...["balance", "trim", "defrag", "defragmentation", "migration", "expansion"],
  // or how well it is used.
  ...["fragmentation", "fragmented", "frag", "ratio", "dedup", "deduplication"],
  ...["compression", "compressed", "savings", "efficiency"],
  // Of what a machine uses up, such as the disk of detergent in a dishwasher.
  "level",
];
const USED = ["used", "use", "usage", "allocated"];
const FREE = ["free", "available", "remaining"];
const TOTAL = ["total", "size", "capacity", "max", "limit"];
/** What of a key does not say which storage it is. */
const NO_NAME = [...USED, ...FREE, ...TOTAL, "percent", "percentage", "perc", "pct", "bytes"];
/** Sizes of which there can be hundreds, or that are no storage. */
const NO_STORAGE = [...MEMORY, "swap", "dataset", "snapshot", "cache", "backup", "trash"];
/** What is used says little without how much there is, and many of them say nothing. */
const MAX_USED = 3;
const DOWN = ["download", "down", "downstream", "downlink"];
const UP = ["upload", "up", "upstream", "uplink"];
/** More speeds than these are those of a switch or a router with its ports. */
const MAX_SPEEDS = 3;
const SERVER = ["node", "host", "server"];
/** What somebody uses or watches is no server, also where it tells its load and its storage. */
const DEVICES = ["camera", "media_player", "vacuum", "lawn_mower", "climate", "device_tracker"];
/** What of a key that says whether something runs does not say what, */
const NO_APP = ["running", "state", "status", "is", "current", "power"];
/** or only of which kind it is. */
const KINDS = ["vm", "container", "guest", "machine", "app", "service", "stack"];
/** Of these, what a device can be itself. An app can be one as well, but not that of a server. */
const MACHINES = ["vm", "container", "guest", "machine"];
/** What a key may have that says whether a server itself is there, not its VPN or its UPS. */
const ITSELF = [...SERVER, ...["", "is", "connected", "connection", "connectivity", "online"]];

/** What one device of an integration can be. */
interface Machine {
  thing: Thing;
  facts: Worded[];
  cpu?: string;
  memory?: string;
  status?: string;
  /** Each says whether one service runs. */
  running: string[];
  /** The one of them that says it of the device itself, not of an app or a job on it. */
  ownRunning?: string;
  /** Whether it has more of a server than a load, which every access point tells, too. */
  isComputer: boolean;
}

/** A phone, a camera or a printer: what has a battery, prints, or is there to be used. */
const isOtherDevice = ({ facts }: Thing): boolean =>
  facts.some(
    ({ domain, deviceClass, unit, options }) =>
      DEVICES.includes(domain) ||
      (domain === "sensor" && deviceClass === "battery" && unit === "%") ||
      options.includes("printing"),
  );

/** One entity for each app: several with the same key, or keys that name different ones. */
function runningOf(facts: Worded[]): string[] {
  const apps = new Map<string, Map<string, Map<string, string[]>>>();
  for (const { fact, words } of facts) {
    const saysSo =
      fact.domain === "binary_sensor"
        ? fact.deviceClass === "running" || words.has("running")
        : isSensor(fact) && fact.options.includes("running");
    if (!saysSo || hasAny(words, SERVER)) continue;
    const rest = [...words].filter((word) => !NO_APP.includes(word));
    const app = rest.filter((word) => !KINDS.includes(word)).join("_");
    const kind = rest.filter((word) => KINDS.includes(word)).join("_");
    const kinds = apps.get(app) ?? new Map<string, Map<string, string[]>>();
    const keys = kinds.get(kind) ?? new Map<string, string[]>();
    // A binary sensor and an enumeration often share their key.
    const key = `${fact.domain}.${fact.key}`;
    apps.set(app, kinds.set(kind, keys.set(key, [...(keys.get(key) ?? []), fact.id])));
  }
  const idsOf = (app: string): string[] => {
    // What is said twice of the same is one; the key that more of them have stands for all.
    const kinds = [...(apps.get(app) ?? [])].map(([kind, keys]) => ({
      kind,
      ids: [...keys.values()].reduce((most, ids) => (ids.length > most.length ? ids : most)),
    }));
    const several = kinds.some(({ ids }) => ids.length > 1);
    // Beside several apps, a mere "status" is that of the device which has them.
    return several
      ? kinds.flatMap(({ kind, ids }) => (kind !== "" || ids.length > 1 ? ids : []))
      : (kinds[0]?.ids ?? []);
  };
  const named = [...apps.keys()].filter((app) => app !== "");
  const unnamed = idsOf("");
  if (named.length > 1) return [...(unnamed.length > 1 ? unnamed : []), ...named.flatMap(idsOf)];
  // Beside its own state, a single other one is a job of the same device, such as its backup.
  return unnamed.length > 0 ? unnamed : named.flatMap(idsOf);
}

/** Whether a sensor tells in words how a server is, such as `node_status`. */
const tellsServer = ({ fact, words }: Worded): boolean =>
  isSensor(fact) && fact.unit === "" && words.has("status") && hasAny(words, SERVER);

function machineOf(thing: Thing, facts: Worded[]): Machine {
  const loadOf = (wanted: string[]): string | undefined => {
    const loads = facts.filter(
      ({ fact, words }) =>
        isSensor(fact) && fact.unit === "%" && hasAny(words, wanted) && !hasAny(words, NOT_LOAD),
    );
    return (loads.find(({ words }) => !hasAny(words, PART_OF_LOAD)) ?? loads[0])?.fact.id;
  };
  const isComputer = facts.some((item) => roleOf(item) !== undefined || tellsServer(item));
  const running = runningOf(facts);
  const [own] = running.length === 1 ? facts.filter(({ fact }) => fact.id === running[0]) : [];
  const ofItself = ["", ...NO_APP, ...(isComputer ? MACHINES : KINDS)];
  return {
    thing,
    facts,
    cpu: loadOf(PROCESSOR),
    memory: loadOf(MEMORY),
    status: (
      facts.find(tellsServer) ??
      facts.find(
        ({ fact, words }) =>
          fact.domain === "binary_sensor" &&
          fact.deviceClass === "connectivity" &&
          hasOnly(words, ITSELF),
      )
    )?.fact.id,
    running,
    ...(own && hasOnly(own.words, ofItself) && { ownRunning: own.fact.id }),
    isComputer,
  };
}

const hasLoad = ({ cpu, memory }: Machine): boolean => (cpu ?? memory) !== undefined;

function technologyOf(groups: Group[]): Technology {
  const result: Technology = {
    servers: [],
    services: [],
    storages: [],
    lines: [],
    keepers: [],
    faults: [],
    others: [],
    origins: [],
  };
  for (const group of groups) addTechnology(result, group);
  return result;
}

function addTechnology(result: Technology, group: Group): void {
  const { platform, facts, isByHand, values, isDevice } = group;
  const all = [...facts].map(([thing, own]) => machineOf(thing, worded(own)));
  const machines = all.filter(({ thing }) => !isOtherDevice(thing));
  const loaded = new Set(machines.filter(hasLoad).map(({ thing }) => thing.id));
  const carrying = new Set(machines.flatMap(({ thing }) => thing.via ?? []));
  const isOnServer = ({ thing }: Machine): boolean =>
    thing.via !== undefined && loaded.has(thing.via);
  // Also where the host itself tells no load or is left out.
  const hosts = new Set(
    machines.flatMap(({ thing, running: own }) => (own.length > 0 && thing.via) || []),
  );
  const isBesideGuests = ({ thing }: Machine): boolean =>
    thing.via !== undefined && hosts.has(thing.via);
  // A container has a load as a server does, but it runs on one.
  const isGuest = (machine: Machine): boolean =>
    isOnServer(machine) ||
    (!carrying.has(machine.thing.id) &&
      !machine.facts.some(tellsServer) &&
      (machine.ownRunning !== undefined || isBesideGuests(machine)));
  /** Says whether it runs itself; a host with guests is never merely stopped. */
  const ownRunningOf = ({ thing, ownRunning }: Machine): string | undefined =>
    carrying.has(thing.id) ? undefined : ownRunning;
  const isServer = (machine: Machine): boolean =>
    hasLoad(machine) &&
    (machine.isComputer || machine.running.length > 0 || carrying.has(machine.thing.id));
  const servers = machines.filter((machine) => isServer(machine) && !isGuest(machine));
  // A single computer that also says that it runs is no guest, for it is on nothing.
  const [only, ...rest] = machines.filter(hasLoad);
  if (servers.length === 0 && only && rest.length === 0 && !only.thing.via && isServer(only))
    servers.push(only);
  const services = machines.filter(
    (machine) =>
      carriesApps(machine) || (!servers.includes(machine) && !carrying.has(machine.thing.id)),
  );
  const running = services.flatMap((machine) => machine.running);
  const serverOf = (machine: Machine): Server => ({
    thing: machine.thing,
    cpu: machine.cpu,
    memory: machine.memory,
    status: machine.status ?? (carrying.has(machine.thing.id) ? machine.ownRunning : undefined),
    running: ownRunningOf(machine),
  });
  const isHost = (machine: Machine): boolean => hasLoad(machine) || machine.running.length > 0;
  const byId = new Map(machines.map((machine) => [machine.thing.id, machine]));
  const hostsOf = (machine: Machine | undefined, seen: Machine[] = []): Server[] =>
    machine && !seen.includes(machine)
      ? [
          ...(isHost(machine) || machine.status ? [serverOf(machine)] : []),
          ...hostsOf(byId.get(machine.thing.via ?? ""), [...seen, machine]),
        ]
      : [];
  const storages = machines.flatMap((machine) =>
    storagesOf(machine, servers.includes(machine) || isHost(machine), hostsOf(machine)),
  );
  // The disk of a server is on a line only where nothing else says how full the storage is.
  if (!storages.some(({ isListed }) => isListed))
    for (const storage of storages)
      storage.isListed = servers.some(({ thing }) => thing === storage.thing);
  const lines = connectionsOf(
    machines.filter((machine) => !servers.includes(machine) && machine.running.length === 0),
  );
  const stored = new Set(storages.flatMap((storage) => [...tellersOf(storage), storage.total]));
  const told = new Set(
    [
      ...servers,
      // A service says more than how much room is left where it puts its files.
      ...storages.filter(
        ({ isListed, isOneOfMany, thing }) => isListed && (isOneOfMany || !thing.isService),
      ),
      ...lines,
      ...services.filter((machine) => machine.running.length > 0),
    ].map(({ thing }) => thing),
  );
  const leftOver = all.flatMap(({ thing, facts: own }): Keeper[] => {
    const found = told.has(thing)
      ? undefined
      : technicalOf({ facts: own.map(({ fact }) => fact), isService: thing.isService });
    const entities = found?.entities.filter((id) => !stored.has(id)) ?? [];
    if (!found || entities.length === 0) return [];
    const headline = entities.slice(0, found.kind === "backup" ? 1 : MAX_HEADLINE);
    return [{ thing, kind: found.kind, entities, headline }];
  });
  // The ports and the networks of a router are parts of it.
  const ids = new Set([...leftOver, ...servers].map(({ thing }) => thing.id));
  const keepers = leftOver.filter(({ thing }) => !thing.via || !ids.has(thing.via));
  const isEmpty =
    servers.length + running.length + storages.length + lines.length + keepers.length === 0;
  const others = isByHand && isEmpty ? values : [];
  result.servers.push(...servers.map(serverOf));
  result.services.push(...running);
  result.storages.push(...storages);
  result.lines.push(...lines);
  result.keepers.push(...keepers);
  result.others.push(...others);
  result.faults.push(...all.flatMap((machine) => faultsIn(machine.facts, ownRunningOf(machine))));
  addOrigin(result.origins, platform, isDevice, facts, [
    // One that was stopped tells nothing but that, and its integration is not out.
    ...servers.flatMap(({ cpu, memory, status, ownRunning }) =>
      [cpu, memory, status, ownRunning].flatMap((id) => id ?? []),
    ),
    ...storages.flatMap((storage) => [
      ...tellersOf(storage),
      ...(storage.total ? [storage.total] : []),
    ]),
    ...running,
    ...lines.flatMap(({ down, up, latency, others: own, unclear }) =>
      [down, up, ...own, latency, ...unclear].flatMap((id) => id ?? []),
    ),
    // A backup that was never made says nothing, which is no silence.
    ...keepers.flatMap(({ kind, entities }) => (kind === "backup" ? [] : entities)),
    ...others,
  ]);
}

/**
 * Whether the diagnostics of an integration are those of a server or of a storage. One that also
 * has cameras, players, trackers or connections is about those: routers and recorders have a load
 * and a disk as well.
 */
export function formsTechnology(platform: string, things: Thing[]): boolean {
  const facts = new Map(
    things.map((thing) => [thing, thing.facts.filter((fact) => fact.platform === platform)]),
  );
  const isConnection = ({ deviceClass }: Fact): boolean => deviceClass === "connectivity";
  if (things.some(isOtherDevice)) return false;
  const { servers, services, storages } = technologyOf([
    { platform, isByHand: false, isDevice: false, values: [], facts },
  ]);
  // A service is no pump: what runs there is software, whatever it is connected to.
  const running = new Set(services);
  if (things.some((thing) => thing.isService && thing.facts.some(({ id }) => running.has(id))))
    return true;
  if ([...facts.values()].flat().some(isConnection)) return false;
  return (
    storages.some(saysHowFull) ||
    servers.some(({ thing }) => worded(facts.get(thing)!).some(tellsServer))
  );
}

/** A server with several of them on its own device. */
const carriesApps = ({ running }: Machine): boolean => running.length > 1;

const faultsIn = (facts: Worded[], running: string | undefined): Fault[] =>
  facts.flatMap(({ fact, words }): Fault[] => {
    if (fact.domain !== "binary_sensor") return [];
    // A disk that is no longer safe fails soon. Without such a word, it is a mere advice.
    const isUnsafe = fact.deviceClass === "safety" && hasAny(words, STORAGE);
    const saysHealthy = fact.deviceClass === "" && words.has("healthy");
    if (!isProblem(fact) && !isUnsafe && !saysHealthy) return [];
    return [{ id: fact.id, fault: saysHealthy ? "off" : "on", ...(running && { running }) }];
  });

/** What a size or a percentage of a storage says. */
type Role = "level" | "used" | "free" | "total" | "plain";

function roleOf({ fact, words }: Worded): Role | undefined {
  if (!isSensor(fact) || !hasAny(words, STORAGE)) return undefined;
  if (fact.unit === "%") return hasAny(words, NOT_LEVEL) ? undefined : "level";
  if (fact.deviceClass !== "data_size" || fact.stateClass === "total_increasing") return undefined;
  if (hasAny(words, [...NO_STORAGE, ...TRANSFER])) return undefined;
  if (hasAny(words, FREE)) return "free";
  if (hasAny(words, USED)) return "used";
  if (hasAny(words, TOTAL)) return "total";
  // A "space" can be what is free.
  return words.has("space") ? undefined : "plain";
}

/** What of a key says which storage is meant: `pool_a` of `pool_a_used` and of `pool_a_total`. */
const storageNameOf = (words: Words): string =>
  [...words].filter((word) => !NO_NAME.includes(word)).join("_");

type OwnStorage = Pick<Storage, "id" | "levels" | "used" | "free" | "total" | "sizes">;

/** What tells how full a storage is; how large it is can be known without it. */
export const tellersOf = ({ id, levels = [], used, free }: OwnStorage): string[] => [
  ...new Set([id, ...levels.map((level) => level.id), used, free].flatMap((it) => it ?? [])),
];

/** The storages of a device whose keys have the same name for it. */
function storagesWithOneName(items: { role: Role; item: Worded }[]): OwnStorage[] {
  const of = (role: Role): Worded[] =>
    items.filter((entry) => entry.role === role).map(({ item }) => item);
  const [all, free, totals] = [of("level"), of("free"), of("total")];
  const isFree = ({ words }: Worded): boolean => hasAny(words, FREE);
  const left = all.filter(isFree);
  // Each disk tells how much of it is used and how much is left, which is the same twice.
  const isTwice = left.length * 2 === all.length;
  const levels = isTwice ? all.filter((item) => !isFree(item)) : all;
  // `disk` beside `max_disk` is what is used; alone it does not say what it is.
  const used = [...of("used"), ...(totals.length > 0 ? of("plain") : [])];
  // Several with the same key: nothing but a name would say which values belong together.
  const isOne = [levels, used, free, totals].every((list) => list.length <= 1);
  const lead = [levels, used, free].find((list) => list.length > 0) ?? [];
  const idsOf = (list: Worded[]): string[] => list.map(({ fact }) => fact.id);
  const sizes = { used: idsOf(used), free: idsOf(free), total: idsOf(totals) };
  return lead.map((item) => ({
    id: item.fact.id,
    ...(lead === levels && {
      levels: [item, ...(isTwice && left.length === 1 ? left : [])].map((level) => ({
        id: level.fact.id,
        isFree: isFree(level),
      })),
    }),
    ...(lead === used && { used: item.fact.id }),
    ...(lead === free && { free: item.fact.id }),
    ...(isOne && {
      used: used[0]?.fact.id,
      free: free[0]?.fact.id,
      total: totals[0]?.fact.id,
    }),
    ...(!isOne && used.length > 0 && free.length + totals.length > 0 && { sizes }),
  }));
}

const saysHowFull = ({ levels, used, free, total }: OwnStorage): boolean =>
  levels !== undefined || [used, free, total].filter((id) => id !== undefined).length > 1;

/** `isInside`: of a server or a service, whose own disk is not worth a line while there is space. */
function storagesOf({ thing, facts }: Machine, isInside: boolean, hosts: Server[]): Storage[] {
  const byName = new Map<string, { role: Role; item: Worded }[]>();
  for (const item of facts) {
    const role = roleOf(item);
    if (!role) continue;
    const name = storageNameOf(item.words);
    byName.set(name, [...(byName.get(name) ?? []), { role, item }]);
  }
  const all = [...byName.values()].flatMap(storagesWithOneName);
  // Beside one that says how much is left, a mere amount is a part of it.
  const telling = all.filter((storage) => saysHowFull(storage) || storage.free !== undefined);
  const own = telling.length > 0 ? telling : all.length <= MAX_USED ? all : [];
  return own.map((storage) => ({
    ...storage,
    thing,
    hosts,
    isOneOfMany: own.length > 1,
    isListed: !isInside || own.length > 1 || (!saysHowFull(storage) && storage.free !== undefined),
  }));
}

/**
 * The connection to the internet is what a speed test measures, which also knows the latency. What
 * a router or a client tells is only what goes through it now. Several alike in one integration are
 * the devices of a network.
 */
function connectionsOf(machines: Machine[]): Connection[] {
  const found = machines.flatMap((machine) => connectionOf(machine) ?? []);
  const measured = found.filter(({ latency, unclear }) => latency ?? unclear[0]);
  return measured.length === 1 ? measured : [];
}

function connectionOf({ thing, facts }: Machine): Connection | undefined {
  // A "throughput" or a "speed" can be what goes through it now, which is no measured connection.
  const speeds = facts.filter(
    ({ fact, words }) => isSensor(fact) && isDataRate(fact) && hasOnly(words, ["", ...DOWN, ...UP]),
  );
  const [down, up] = [DOWN, UP].map((wanted) => speeds.find(({ words }) => hasAny(words, wanted)));
  const others = speeds.filter((speed) => speed !== down && speed !== up);
  if (speeds.length === 0 || (!down && !up && others.length > MAX_SPEEDS)) return undefined;
  // A jitter is measured as well, and is not how long an answer takes.
  const times = facts.filter(
    ({ fact, words }) => isSensor(fact) && fact.unit === "ms" && !words.has("jitter"),
  );
  const named = times.find(({ words }) => hasAny(words, ["ping", "latency"]));
  const latency = named ?? (times.length === 1 ? times[0] : undefined);
  return {
    thing,
    down: down?.fact.id,
    up: up?.fact.id,
    latency: latency?.fact.id,
    unclear: latency ? [] : times.map(({ fact }) => fact.id),
    // Beside a direction, they are something else, such as the average of a day.
    others: down || up ? [] : others.map(({ fact }) => fact.id),
  };
}
