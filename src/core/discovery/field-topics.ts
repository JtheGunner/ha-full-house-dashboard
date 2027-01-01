/**
 * The pages of fields of life: what the values of their sources stand for, and whether that is
 * enough for a page. Told by class, unit and the integration's key, never by a name; what no rule
 * fits is left out instead of guessed.
 */
import { entityIdSet, type PageField, type TopicsConfig } from "../config";
import { domainOf } from "../state";
import type { Field, Source } from "./fields";
import type { Fact, Inventory, Thing } from "./inventory";
import { isDataRate } from "./meanings";

export type FieldTopic = "projects" | "technology" | "projects_technology";

/** What a counter counts over. */
export type Period = "month" | "week";
export interface Counter {
  id: string;
  period: Period;
}

/** An integration, or a device where the integration only carries it, with one entity per thing. */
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
  accounts: Pick<Project, "commits" | "solved">[];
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
  /** How full it is, in percent; `isFree` where the entity says what is left. */
  level?: { id: string; isFree: boolean };
  /** How much is used and free, and how much there is at all. */
  used?: string;
  free?: string;
  total?: string;
  /** Whether its device has several, so that its name has to tell them apart. */
  isOneOfMany: boolean;
  /** Not for the disk inside a server or a service, which only counts when it is full. */
  isListed: boolean;
}

/** The speed of a connection. */
export interface Connection {
  thing: Thing;
  down?: string;
  up?: string;
  latency?: string;
  /** Speeds of which no key says the direction; they stand with their own names. */
  others: string[];
}

export interface Technology {
  servers: Server[];
  /** What runs on servers, each with the entity that says whether it does. */
  services: string[];
  storages: Storage[];
  lines: Connection[];
  /** Entities that tell a problem, with the state that means one. */
  faults: { id: string; fault: "on" | "off" }[];
  others: string[];
  origins: Origin[];
}

/** A page for one field or, where both have little, for the two together. */
export interface FieldTile {
  topic: FieldTopic;
  development?: Development;
  technology?: Technology;
}

export interface FieldItems {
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

/** What both fields have, without those that the user hid or left out. */
export function fieldItemsOf(
  inventory: Inventory,
  fields: Field[],
  topics: TopicsConfig = {},
): FieldItems {
  const groupsOf = (name: PageField): Group[] => {
    const field = fields.find((item) => item.name === name);
    const isShown = field && ["clear", "accepted"].includes(field.status);
    return isShown && !topics.hide?.includes(name)
      ? field.sources.map((source) => groupOf(source, inventory, topics))
      : [];
  };
  return {
    development: developmentOf(groupsOf("development")),
    technology: technologyOf(groupsOf("technology")),
  };
}

export function fieldTilesOf({ development, technology }: FieldItems): FieldTile[] {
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

/**
 * What the tile and the page of a topic speak of. Like those of the other topics, they stay when
 * the home has less than they need by now, as long as there is anything.
 */
export function fieldTileFor(
  { layout, fieldItems }: { layout: { fieldTiles: FieldTile[] }; fieldItems: FieldItems },
  topic: FieldTopic,
): FieldTile | undefined {
  const tile = layout.fieldTiles.find((item) => item.topic === topic);
  if (tile) return tile;
  const { development, technology } = fieldItems;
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

/** How many lines it would be; what runs on servers is a single one. */
function weightOf({ servers, services, storages, lines, others }: Technology): number {
  const things = new Set(
    [...servers, ...storages.filter(({ isListed }) => isListed), ...lines].map(
      ({ thing }) => thing,
    ),
  );
  return things.size + Math.min(services.length, 1) + others.length;
}

/** One storage server has enough to say alone. */
function hasFullDevice({ servers, storages }: Technology): boolean {
  const serverThings = new Set(servers.map(({ thing }) => thing));
  return storages.some(({ thing, isOneOfMany }) => isOneOfMany || serverThings.has(thing));
}

/**
 * Also diagnostics and devices without a meaning of their own: a storage server tells its load as a
 * diagnostic, and a service only whether it runs.
 */
function groupOf(
  { id, platform, things, values, isByHand }: Source,
  inventory: Inventory,
  { sources = {}, leave_out }: TopicsConfig,
): Group {
  const leftOut = entityIdSet(leave_out);
  const isDevice = id !== platform;
  const own = isDevice ? things : inventory.things.filter((thing) => !sources[thing.id]);
  const facts = new Map(
    own.flatMap((thing): [Thing, Fact[]][] => {
      const some = thing.facts.filter(
        (fact) => fact.platform === platform && !leftOut.has(fact.id),
      );
      return some.length > 0 ? [[thing, some]] : [];
    }),
  );
  return {
    platform,
    isByHand,
    isDevice,
    values: values.flatMap(({ entities }) => entities).filter((entity) => !leftOut.has(entity)),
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
    const probes = projects.flatMap(
      ({ builds, critical, open, pulls, active }) =>
        builds[0] ?? critical ?? open ?? pulls ?? active ?? [],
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
const MEMORY = ["memory", "ram"];
/** What of a load is no load. */
const NOT_LOAD = ["temperature", "swap", "free", "available"];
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
const NOT_LEVEL = ["wear", "wearout", "health", "life", "busy", "io", "active", "iowait"];
const USED = ["used", "use", "usage", "allocated"];
const FREE = ["free", "available", "remaining"];
const TOTAL = ["total", "size", "capacity"];
/** What of a key does not say which storage it is. */
const NO_NAME = [...USED, ...FREE, ...TOTAL, "percent", "percentage", "perc", "pct", "bytes"];
/** Sizes of which there can be hundreds, or that are no storage. */
const NO_STORAGE = [...MEMORY, "swap", "dataset", "snapshot", "cache", "backup", "trash"];
/** A plain size says little, and many of them say nothing. */
const MAX_PLAIN = 3;
const DOWN = ["download", "down", "downstream", "downlink"];
const UP = ["upload", "up", "upstream", "uplink"];
/** More speeds than these are those of a switch or a router with its ports. */
const MAX_SPEEDS = 3;
const SERVER = ["node", "host", "server"];
/** Words of an address, and those that say it is the one in the internet. */
const ADDRESS = ["ip", "ipv4", "ipv6", "address"];
const OUTSIDE = ["external", "public", "wan"];
/** What somebody uses or watches is no server, also where it tells its load and its storage. */
const DEVICES = ["camera", "media_player", "vacuum", "lawn_mower", "climate", "device_tracker"];
/** What of a key that says whether something runs does not say what. */
const NO_APP = [
  ...["running", "state", "status", "is", "current", "power"],
  ...["vm", "container", "guest", "machine", "app", "service"],
];

/** What one device of an integration can be. */
interface Machine {
  thing: Thing;
  facts: Worded[];
  cpu?: string;
  memory?: string;
  status?: string;
  /** Each says whether one service runs. */
  running: string[];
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
  const apps = new Map<string, Map<string, string[]>>();
  for (const { fact, words } of facts) {
    const saysSo =
      fact.domain === "binary_sensor"
        ? fact.deviceClass === "running" || words.has("running")
        : isSensor(fact) && fact.options.includes("running");
    if (!saysSo || hasAny(words, SERVER)) continue;
    const app = [...words].filter((word) => !NO_APP.includes(word)).join("_");
    const keys = apps.get(app) ?? new Map<string, string[]>();
    // A binary sensor and an enumeration often share their key.
    const key = `${fact.domain}.${fact.key}`;
    apps.set(app, keys.set(key, [...(keys.get(key) ?? []), fact.id]));
  }
  // What is said twice of the same is one; the key that more of them have stands for all.
  const idsOf = (app: string): string[] =>
    [...(apps.get(app)?.values() ?? [])].reduce<string[]>(
      (most, ids) => (ids.length > most.length ? ids : most),
      [],
    );
  const named = [...apps.keys()].filter((app) => app !== "");
  // Beside its own state, a single other one is a job of the same device, such as its backup.
  return apps.has("") && named.length < 2 ? idsOf("") : named.flatMap(idsOf);
}

function machineOf(thing: Thing, facts: Worded[]): Machine {
  const loadOf = (wanted: string[]): string | undefined =>
    facts.find(
      ({ fact, words }) =>
        isSensor(fact) && fact.unit === "%" && hasAny(words, wanted) && !hasAny(words, NOT_LOAD),
    )?.fact.id;
  return {
    thing,
    facts,
    cpu: loadOf(PROCESSOR),
    memory: loadOf(MEMORY),
    status: facts.find(
      ({ fact, words }) =>
        (isSensor(fact) && fact.unit === "" && words.has("status") && hasAny(words, SERVER)) ||
        (fact.domain === "binary_sensor" && fact.deviceClass === "connectivity"),
    )?.fact.id,
    running: runningOf(facts),
    isComputer: facts.some(
      (item) =>
        roleOf(item) !== undefined ||
        (isSensor(item.fact) && item.words.has("status") && hasAny(item.words, SERVER)),
    ),
  };
}

const hasLoad = ({ cpu, memory }: Machine): boolean => (cpu ?? memory) !== undefined;

function technologyOf(groups: Group[]): Technology {
  const result: Technology = {
    servers: [],
    services: [],
    storages: [],
    lines: [],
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
    (!carrying.has(machine.thing.id) && (machine.running.length === 1 || isBesideGuests(machine)));
  const isServer = (machine: Machine): boolean =>
    hasLoad(machine) &&
    (machine.isComputer || machine.running.length > 0 || carrying.has(machine.thing.id));
  const servers = machines.filter((machine) => isServer(machine) && !isGuest(machine));
  // A single computer that also says that it runs is no guest, for it is on nothing.
  const [only, ...rest] = machines.filter(hasLoad);
  if (servers.length === 0 && only && rest.length === 0 && !only.thing.via && isServer(only))
    servers.push(only);
  const services = machines.filter((machine) => !servers.includes(machine) || carriesApps(machine));
  const running = services.flatMap((machine) => machine.running);
  const storages = machines.flatMap((machine) =>
    storagesOf(
      machine,
      servers.includes(machine) || hasLoad(machine) || machine.running.length > 0,
    ),
  );
  // The disk of a server is on a line only where nothing else says how full the storage is.
  if (!storages.some(({ isListed }) => isListed))
    for (const storage of storages)
      storage.isListed = servers.some(({ thing }) => thing === storage.thing);
  const lines = connectionsOf(
    machines.filter((machine) => !servers.includes(machine) && machine.running.length === 0),
  );
  const isEmpty = servers.length + running.length + storages.length + lines.length === 0;
  const others = isByHand && isEmpty ? values : [];
  result.servers.push(
    ...servers.map((server) => ({
      thing: server.thing,
      cpu: server.cpu,
      memory: server.memory,
      status: server.status,
      ...(server.running.length === 1 && { running: server.running[0] }),
    })),
  );
  result.services.push(...running);
  result.storages.push(...storages);
  result.lines.push(...lines);
  result.others.push(...others);
  result.faults.push(...all.flatMap(({ facts: own }) => faultsIn(own)));
  addOrigin(result.origins, platform, isDevice, facts, [
    ...servers.flatMap(({ cpu, memory }) => cpu ?? memory ?? []),
    ...storages.map(({ id }) => id),
    ...running,
    ...lines.flatMap(({ down, up, latency, others: own }) => down ?? up ?? own[0] ?? latency ?? []),
    ...others,
  ]);
}

/** A server with several of them on its own device; a single one says that it runs itself. */
const carriesApps = ({ running }: Machine): boolean => running.length > 1;

const faultsIn = (facts: Worded[]): Technology["faults"] =>
  facts.flatMap(({ fact, words }): Technology["faults"] => {
    if (isProblem(fact)) return [{ id: fact.id, fault: "on" }];
    const saysHealthy = domainOf(fact.id) === "binary_sensor" && words.has("healthy");
    return saysHealthy && fact.deviceClass === "" ? [{ id: fact.id, fault: "off" }] : [];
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
  return hasAny(words, TOTAL) ? "total" : "plain";
}

/** What of a key says which storage is meant: `pool_a` of `pool_a_used` and of `pool_a_total`. */
const storageNameOf = (words: Words): string =>
  [...words].filter((word) => !NO_NAME.includes(word)).join("_");

type OwnStorage = Pick<Storage, "id" | "level" | "used" | "free" | "total">;

/** The storages of a device whose keys have the same name for it. */
function storagesWithOneName(items: { role: Role; item: Worded }[]): OwnStorage[] {
  const of = (role: Role): Worded[] =>
    items.filter((entry) => entry.role === role).map(({ item }) => item);
  const [levels, used, free, totals] = [of("level"), of("used"), of("free"), of("total")];
  // Several with the same key: nothing but a name would say which values belong together.
  const isOne = [levels, used, free, totals].every((list) => list.length <= 1);
  const lead = [levels, used, free, of("plain")].find((list) => list.length > 0) ?? [];
  return lead.map((item) => ({
    id: item.fact.id,
    ...(lead === levels && { level: { id: item.fact.id, isFree: hasAny(item.words, FREE) } }),
    ...(lead === used && { used: item.fact.id }),
    ...(lead === free && { free: item.fact.id }),
    ...(isOne && {
      used: used[0]?.fact.id,
      free: free[0]?.fact.id,
      total: totals[0]?.fact.id,
    }),
  }));
}

const saysHowFull = ({ level, used, free, total }: OwnStorage): boolean =>
  level !== undefined || [used, free, total].filter((id) => id !== undefined).length > 1;

/** `isInside`: of a server or a service, whose own disk is not worth a line while there is space. */
function storagesOf({ thing, facts }: Machine, isInside: boolean): Storage[] {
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
  const own = telling.length > 0 ? telling : all.length <= MAX_PLAIN ? all : [];
  return own.map((storage) => ({
    ...storage,
    thing,
    isOneOfMany: own.length > 1,
    isListed: !isInside || own.length > 1 || (!saysHowFull(storage) && storage.free !== undefined),
  }));
}

const isGateway = ({ facts }: Machine): boolean =>
  facts.some(({ words }) => hasAny(words, OUTSIDE) && hasAny(words, ADDRESS));

/**
 * The connection to the internet, not a device that uses it: a router that knows the address
 * outside, or a speed test, which also measures the latency. Several alike in one integration are
 * the devices of a network.
 */
function connectionsOf(machines: Machine[]): Connection[] {
  const all = machines.flatMap((machine) => {
    const connection = connectionOf(machine);
    return connection ? [{ connection, isGateway: isGateway(machine) }] : [];
  });
  const gateways = all.filter((item) => item.isGateway);
  const found = gateways.length > 0 ? gateways : all.filter((item) => item.connection.latency);
  return found.length === 1 ? [found[0]!.connection] : [];
}

function connectionOf({ thing, facts }: Machine): Connection | undefined {
  const speeds = facts.filter(({ fact }) => isSensor(fact) && isDataRate(fact));
  const [down, up] = [DOWN, UP].map((wanted) => speeds.find(({ words }) => hasAny(words, wanted)));
  const others = speeds.filter((speed) => speed !== down && speed !== up);
  if (speeds.length === 0 || (!down && !up && others.length > MAX_SPEEDS)) return undefined;
  return {
    thing,
    down: down?.fact.id,
    up: up?.fact.id,
    latency: facts.find(({ fact }) => isSensor(fact) && fact.unit === "ms")?.fact.id,
    // Beside a direction, they are something else, such as the average of a day.
    others: down || up ? [] : others.map(({ fact }) => fact.id),
  };
}
