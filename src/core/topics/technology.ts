/** What the page Technology says of servers, storages and the internet. */
import {
  tellersOf,
  type Connection,
  type Keeper,
  type Server,
  type Storage,
  type Technology,
} from "../discovery/field-topics";
import { languageOf, t, type LocaleKey } from "../i18n";
import { nameOfDevice, nameOnDevice } from "../names";
import { formatPercent, isUnavailable, reportedNumber, reportedState, stateText } from "../state";
import type { HomeAssistant } from "../types";
import {
  isStarting,
  silentIds,
  silentLines,
  valuesText,
  type FieldLine,
  type Figure,
} from "./field-pages";
import { faultLine } from "./projects";

/** From here on, a storage is nearly full. */
const NEARLY_FULL = 90;
const SERVER_OFF = ["offline", "down", "unreachable", "off"];
const SERVER_ICON = "mdi:server";
const STORAGE_ICON = "mdi:harddisk";
/** So far may the use of a storage be apart that two servers tell one after the other. */
const SHARED_TOLERANCE = 0.01;

/**
 * Faults, then servers that do not answer, silent integrations, storages that are silent alone and
 * those that are nearly full.
 */
export function technologyNeeds(hass: HomeAssistant, technology: Technology): FieldLine[] {
  const { faults, servers, storages, origins } = technology;
  const silent = isStarting(hass) ? [] : silentServers(hass, servers, origins);
  return [
    ...faults
      .filter((item) => hass.states[item.id]?.state === item.fault && !isStopped(hass, item))
      .map(({ id }) => faultLine(hass, id)),
    ...silent.map((server): FieldLine => {
      const entity = entityOf(server);
      return {
        entity,
        name: nameOfDevice(hass, entity),
        text: t(hass, "device_not_reachable"),
        need: t(hass, "device_not_reachable"),
        icon: "mdi:server-off",
        // One of its values can come back without the others.
        after: (now: HomeAssistant): "done" | "silent" =>
          [server.cpu, server.memory, server.status, server.running].some(
            (id) => id && reportedState(now, id) !== undefined,
          )
            ? "done"
            : "silent",
        isWarning: true,
      };
    }),
    ...silentLines(hass, origins),
    ...silentNodes(hass, technology),
    ...silentStorages(hass, technology).map((storage) =>
      silentStorageLine(hass, technology, storage),
    ),
    ...oneOfEach(hass, storages)
      .filter(({ fullest }) => isNearlyFull(hass, fullest))
      .sort((a, b) => levelOf(hass, b.fullest)! - levelOf(hass, a.fullest)!)
      .map(({ lead, fullest }) => ({
        ...storageLine(hass, { lead, fullest }),
        // What it is calculated from can be missing while the entity still has a state.
        after: afterStorage(technology, lead, (now) => levelOf(now, lead) !== undefined),
        need: t(hass, "storage_full", { percent: formatPercent(hass, levelOf(hass, fullest)!) }),
        isWarning: true,
      })),
  ];
}

/**
 * What is so of a storage whose own line is not among those that need the user. Where it still needs
 * them, the line of another entity or server that tells of it says so.
 */
const afterStorage =
  (
    technology: Technology,
    storage: Storage,
    isKnown: (now: HomeAssistant) => boolean,
  ): NonNullable<FieldLine["after"]> =>
  (now) => {
    if (isNearlyFull(now, storage) || isSilentAlone(now, technology, storage)) return "told";
    return isKnown(now) ? "done" : "silent";
  };

const isRunning = (hass: HomeAssistant, id: string): boolean =>
  ["on", "running"].includes(hass.states[id]?.state ?? "");

/** Somebody stopped it, so that it has no load to tell, and nothing about it is a fault. */
export const isStopped = (hass: HomeAssistant, { running }: Pick<Server, "running">): boolean =>
  running !== undefined && reportedState(hass, running) !== undefined && !isRunning(hass, running);

const entityOf = ({ cpu, memory }: Server): string => cpu ?? memory!;

/** Never while load arrives, whatever else is off. A server that is off tells none, or zero. */
const isOff = (hass: HomeAssistant, { status, cpu, memory }: Server): boolean =>
  status !== undefined &&
  SERVER_OFF.includes(reportedState(hass, status)?.toLowerCase() ?? "") &&
  ![cpu, memory].some((id) => (reportedNumber(hass, id) ?? 0) > 0);

/** Without those of an integration that says nothing at all, which is one line. */
function silentServers(
  hass: HomeAssistant,
  servers: Server[],
  origins: Technology["origins"],
): Server[] {
  const silent = silentIds(hass, origins);
  return servers.filter(
    (server) =>
      !silent.has(entityOf(server)) &&
      (isOff(hass, server) ||
        (!isStopped(hass, server) &&
          [server.cpu, server.memory].every((id) => !id || isUnavailable(hass.states[id])))),
  );
}

/** Whether all that is known of a node is whether it is there, so that it is no server of its own. */
const isNode = ({ cpu, memory, running }: Server): boolean =>
  (cpu ?? memory ?? running) === undefined;

/**
 * Whether a server or a guest was stopped or tells its load no longer, at least in part. What is on
 * it is then not silent alone.
 */
function isHostOut(hass: HomeAssistant, host: Server): boolean {
  return (
    isStopped(hass, host) ||
    isOff(hass, host) ||
    [host.cpu, host.memory, isNode(host) && host.status].some(
      (id) => id && isUnavailable(hass.states[id]),
    )
  );
}

/** One line for each node that is out with its storages, because no list has it. */
function silentNodes(hass: HomeAssistant, technology: Technology): FieldLine[] {
  const nodes = new Map<string, Server>();
  for (const storage of technology.storages)
    for (const host of storage.hosts)
      if (isNode(host) && isHostOut(hass, host) && isSilentNow(hass, technology, storage))
        nodes.set(host.status!, host);
  const text = t(hass, "device_not_reachable");
  return [...nodes].map(([entity, node]) => ({
    entity,
    name: nameOfDevice(hass, entity),
    text,
    need: text,
    icon: "mdi:server-off",
    after: (now) => (isHostOut(now, node) ? "silent" : "done"),
    isWarning: true,
  }));
}

/**
 * Whether a storage has fallen silent while the rest of its integration answers. `restored` is what Home Assistant says of an entity that its integration has not brought back: it
 * is still to come or gone for good.
 */
function isSilentNow(hass: HomeAssistant, { origins }: Technology, storage: Storage): boolean {
  const known = tellersOf(storage).flatMap((id) => hass.states[id] ?? []);
  return (
    known.length > 0 &&
    known.every((state) => isUnavailable(state) && state.attributes.restored !== true) &&
    !isStarting(hass) &&
    !silentIds(hass, origins).has(storage.id)
  );
}

/** The same while what it is on answers, and no other server tells of the same storage. */
const isSilentAlone = (hass: HomeAssistant, technology: Technology, storage: Storage): boolean =>
  isSilentNow(hass, technology, storage) &&
  !storage.hosts.some((host) => isHostOut(hass, host)) &&
  !isToldByOther(hass, technology, storage);

/** Only by the name: how large it is, the one that is silent does not say. */
function isToldByOther(hass: HomeAssistant, { storages }: Technology, storage: Storage): boolean {
  if (storage.isOneOfMany) return false;
  const name = sharedName(hass, storage);
  return storages.some(
    (other) =>
      other.thing !== storage.thing &&
      !other.isOneOfMany &&
      hasValue(hass, other) &&
      sharedName(hass, other) === name,
  );
}

/** One for each name, because nothing else is known of what two servers share while it is silent. */
function silentStorages(hass: HomeAssistant, technology: Technology): Storage[] {
  const first = new Map<string, Storage>();
  return technology.storages.filter((storage) => {
    if (!isSilentAlone(hass, technology, storage)) return false;
    const name = sharedName(hass, storage);
    const known = first.get(name) ?? storage;
    first.set(name, known);
    return known.thing === storage.thing;
  });
}

function silentStorageLine(
  hass: HomeAssistant,
  technology: Technology,
  storage: Storage,
): FieldLine {
  const { id, isOneOfMany, hosts, thing } = storage;
  const text = t(hass, "device_not_reachable");
  // The name of a server would say that the whole of it is out.
  const isInside = hosts.some((host) => host.thing === thing && !isNode(host));
  return {
    entity: id,
    name: isOneOfMany || isInside ? nameOnDevice(hass, id) : nameOfDevice(hass, id),
    text,
    need: text,
    icon: "mdi:harddisk-remove",
    after: afterStorage(
      technology,
      storage,
      (now) => hasValue(now, storage) || isToldByOther(now, technology, storage),
    ),
    isWarning: true,
  };
}

/** How full a storage is, in percent, where that is known. */
function levelOf(hass: HomeAssistant, storage: Storage): number | undefined {
  if (storage.levels)
    return storage.levels
      .map(({ id, isFree }) => {
        const value = reportedNumber(hass, id);
        return value === undefined || !isFree ? value : 100 - value;
      })
      .find((value) => value !== undefined);
  const { taken, size } = sizesOf(hass, storage);
  return taken === undefined || !size ? undefined : (taken / size) * 100;
}

interface Sizes {
  taken: number | undefined;
  left: number | undefined;
  size: number | undefined;
}

/** In bytes; what is used and how much there is are worked out where no entity has them. */
function sizesOf(hass: HomeAssistant, { used, free, total }: Storage): Sizes {
  const [taken, left, all] = [used, free, total].map((id) => bytesOf(hass, id));
  const size = all ?? (taken === undefined || left === undefined ? undefined : taken + left);
  return {
    taken: taken ?? (size === undefined || left === undefined ? undefined : size - left),
    left,
    size,
  };
}

const PREFIXES = ["", "K", "M", "G", "T", "P", "E"];

/** A size in bytes; `GB` counts in thousands, `GiB` in steps of 1024. */
function bytesOf(hass: HomeAssistant, id: string | undefined): number | undefined {
  const value = reportedNumber(hass, id);
  if (id === undefined || value === undefined) return undefined;
  const [, prefix, binary] = /^([KMGTPE]?)(i?)B$/i.exec(unitOf(hass, id)) ?? [];
  if (prefix === undefined) return undefined;
  return value * (binary ? 1024 : 1000) ** PREFIXES.indexOf(prefix.toUpperCase());
}

/** What a storage that several servers share has in common, besides its sizes. */
function sharedName(hass: HomeAssistant, { id }: Storage): string {
  const { platform, translation_key } = hass.entities[id] ?? {};
  return JSON.stringify([platform, translation_key, nameOfDevice(hass, id)]);
}

/** A storage of which more than one entity or server may tell. */
interface Told {
  /** The first of them, which stands for it whichever says the most. */
  lead: Storage;
  /** The one that says the most, because the others may not know it yet. */
  fullest: Storage;
}

/**
 * Each storage once. Two mount points of a device are the same disk where size and use are, also
 * where all of them have the same key and only the level says which sizes belong to which. Each
 * host of a cluster can tell a storage that all of them share, one a moment after the other: it is
 * the same where name, key and size are, and the use nearly is. The same percentage alone can be
 * chance.
 */
function oneOfEach(hass: HomeAssistant, storages: Storage[]): Told[] {
  const found: (Told & { sizes: Sizes; name: string })[] = [];
  for (const storage of storages) {
    const [sizes, name] = [ownSizesOf(hass, storage, storages), sharedName(hass, storage)];
    const same = found.find((other) =>
      other.lead.thing === storage.thing
        ? sizes.size !== undefined && sizes.taken !== undefined && isAlike(sizes, other.sizes, 0)
        : other.name === name && isAlike(sizes, other.sizes, SHARED_TOLERANCE),
    );
    if (!same) found.push({ lead: storage, fullest: storage, sizes, name });
    else if ((levelOf(hass, storage) ?? 0) > (levelOf(hass, same.fullest) ?? 0))
      same.fullest = storage;
  }
  return found;
}

/** Whether the same is known of both, and it is the same but for a part of the whole. */
function isAlike(one: Sizes, other: Sizes, tolerance: number): boolean {
  const whole = Math.max(one.size ?? 0, other.size ?? 0);
  const isNear = (what: keyof Sizes, by: number): boolean => {
    const [a, b] = [one[what], other[what]];
    return a === undefined || b === undefined ? a === b : Math.abs(a - b) <= whole * by;
  };
  return (
    [one.taken, one.left, one.size].some((value) => value !== undefined) &&
    // Where it is the sum of two rounded values, it is not exact either.
    isNear("size", tolerance / 10) &&
    isNear("taken", tolerance) &&
    isNear("left", tolerance)
  );
}

/** A level is rounded, so a pair of sizes may be that far from it. */
const SAME_LEVEL = 1;

/**
 * The sizes by which a storage is known. Where its device has several with the same key, they are
 * those that make up its level, if only one pair of them does and as many tell this pair as have
 * the level. Else one of them could be another disk that does not tell its sizes.
 */
function ownSizesOf(hass: HomeAssistant, storage: Storage, storages: Storage[]): Sizes {
  const { sizes } = storage;
  const level = levelOf(hass, storage);
  const unknown = sizesOf(hass, storage);
  if (level === undefined || !sizes) return unknown;
  const [used, free, total] = [sizes.used, sizes.free, sizes.total].map((ids) =>
    ids.flatMap((id) => bytesOf(hass, id) ?? []),
  ) as [number[], number[], number[]];
  const isNear = (share: number, other: number): boolean =>
    Math.abs(share * 100 - other) <= SAME_LEVEL;
  const count = (list: number[], value: number): number =>
    list.filter((other) => other === value).length;
  const pairsWith = (others: number[], sizeOf: (taken: number, other: number) => number) =>
    [...new Set(used)].flatMap((taken) =>
      [...new Set(others)]
        .map((other) => ({
          taken,
          size: sizeOf(taken, other),
          told: Math.min(count(used, taken), count(others, other)),
        }))
        .filter(({ size }) => isNear(taken / size, level)),
    );
  // A system can keep a part for itself, which is in the size and in no level.
  const ofFree = pairsWith(free, (taken, left) => taken + left);
  const pairs = ofFree.length > 0 ? ofFree : pairsWith(total, (_, size) => size);
  const [only, ...others] = pairs;
  if (!only || others.length > 0) return unknown;
  const alike = storages.filter((other) => {
    const own = other.sizes === sizes ? levelOf(hass, other) : undefined;
    return own !== undefined && isNear(only.taken / only.size, own);
  });
  return only.told >= alike.length
    ? { taken: only.taken, left: undefined, size: only.size }
    : unknown;
}

const isNearlyFull = (hass: HomeAssistant, storage: Storage): boolean =>
  // As it is written, so that no line says "90 %" and is fine.
  Math.round(levelOf(hass, storage) ?? 0) >= NEARLY_FULL;

function storageLine(hass: HomeAssistant, { lead, fullest }: Told): FieldLine {
  const { id, free } = fullest;
  const level = levelOf(hass, fullest);
  const percent = level === undefined ? "" : formatPercent(hass, level);
  const left = free && reportedState(hass, free) ? stateText(hass, hass.states[free]) : undefined;
  const text =
    level === undefined
      ? left
        ? t(hass, "storage_free", { free: left })
        : stateText(hass, hass.states[id])
      : left
        ? t(hass, "storage_full_free", { percent, free: left })
        : t(hass, "storage_full", { percent });
  return {
    entity: lead.id,
    name: lead.isOneOfMany ? nameOnDevice(hass, lead.id) : nameOfDevice(hass, lead.id),
    text,
    icon: STORAGE_ICON,
    level,
  };
}

/** The storages that are not nearly full, which the list of what needs the user has. */
export const storageLines = (hass: HomeAssistant, { storages }: Technology): FieldLine[] =>
  oneOfEach(
    hass,
    storages.filter((storage) => storage.isListed && hasValue(hass, storage)),
  )
    .filter(({ fullest }) => !isNearlyFull(hass, fullest))
    .map((told) => storageLine(hass, told));

const hasValue = (hass: HomeAssistant, storage: Storage): boolean =>
  tellersOf(storage).some((id) => reportedState(hass, id) !== undefined);

/** The servers that answer. */
export function serverLines(hass: HomeAssistant, { servers, origins }: Technology): FieldLine[] {
  const silent = new Set(silentServers(hass, servers, origins));
  // What needs the user is not repeated.
  const ofSilent = silentIds(hass, origins);
  return servers
    .filter((server) => !silent.has(server) && !ofSilent.has(entityOf(server)))
    .flatMap((server): FieldLine[] => {
      const [cpu, memory] = [server.cpu, server.memory].map((id) => reportedNumber(hass, id));
      // Without a value it is still there: what Home Assistant calls the state says that.
      const isOut = isStopped(hass, server);
      const state = hass.states[isOut ? server.running! : entityOf(server)];
      // One that was stopped can still tell a load of zero.
      const isTold = !isOut && (cpu !== undefined || memory !== undefined);
      const load = (value: number | undefined, text: LocaleKey): string[] =>
        value === undefined ? [] : [t(hass, text, { percent: formatPercent(hass, value) })];
      return [
        {
          entity: entityOf(server),
          opens: [server.cpu, server.memory, server.status, server.running].flatMap(
            (id) => id ?? [],
          ),
          name: nameOfDevice(hass, entityOf(server)),
          text: isTold
            ? [...load(cpu, "load_cpu"), ...load(memory, "load_memory")].join(" · ")
            : stateText(hass, state),
          icon: SERVER_ICON,
          // One is enough: memory fills up, while the processor jumps.
          level: isOut ? undefined : (memory ?? cpu),
        },
      ];
    });
}

const KEEPER_ICONS: Record<Keeper["kind"], string> = {
  network: "mdi:router-network",
  computer: "mdi:desktop-tower",
  files: "mdi:folder-network",
  backup: "mdi:backup-restore",
};

/** Routers, watched addresses, the backup: what counts of each. A tap lists the rest. */
export function keeperLines(hass: HomeAssistant, { keepers, origins }: Technology): FieldLine[] {
  const silent = silentIds(hass, origins);
  return keepers.flatMap(({ kind, entities, headline }): FieldLine[] => {
    const entity = entities.find((id) => reportedState(hass, id) !== undefined) ?? entities[0];
    if (entity === undefined || silent.has(entity)) return [];
    const isTold = headline.some((id) => reportedState(hass, id) !== undefined);
    return [
      {
        entity,
        name: nameOfDevice(hass, entity),
        text: valuesText(hass, isTold ? headline : [entity]),
        icon: KEEPER_ICONS[kind],
        opens: entities.length > 1 ? entities : entity,
      },
    ];
  });
}

/** How many servers of the page were not stopped. */
export const countOfRunning = (hass: HomeAssistant, technology: Technology): number => {
  const stopped = technology.servers.filter((server) => isStopped(hass, server)).map(entityOf);
  return serverLines(hass, technology).filter(({ entity }) => !stopped.includes(entity)).length;
};

/**
 * What the page says of a server or a service, where there are some, somebody stopped all, and
 * nothing else is there that runs, such as a storage of its own or the internet.
 */
export function stoppedText(
  hass: HomeAssistant,
  { servers, services, storages, lines }: Technology,
): string | undefined {
  const known = services.filter((id) => reportedState(hass, id) !== undefined);
  const [first] = [...servers.flatMap(({ running }) => running ?? []), ...known];
  const isAll =
    servers.every((server) => isStopped(hass, server)) &&
    !known.some((id) => isRunning(hass, id)) &&
    storages.every(({ hosts }) => hosts.some((host) => isStopped(hass, host))) &&
    lines.length === 0;
  return first && isAll ? stateText(hass, hass.states[first]) : undefined;
}

/** What runs on the servers, those that do first; one that is stopped is no fault. */
export function serviceLines(
  hass: HomeAssistant,
  { services }: Technology,
): { count: number; lines: FieldLine[] } {
  const known = services.filter((id) => reportedState(hass, id) !== undefined);
  const running = known.filter((id) => isRunning(hass, id));
  const others = known.filter((id) => !isRunning(hass, id));
  const devices = known.map((id) => hass.entities[id]?.device_id);
  return {
    count: running.length,
    lines: [...running, ...others].map((id) => {
      const device = hass.entities[id]?.device_id;
      const isOneOfMany = devices.filter((other) => other === device).length > 1;
      return {
        entity: id,
        name: isOneOfMany ? nameOnDevice(hass, id) : nameOfDevice(hass, id),
        text: stateText(hass, hass.states[id]),
        icon: "mdi:cube-outline",
      };
    }),
  };
}

const unitOf = (hass: HomeAssistant, id: string): string =>
  String(hass.states[id]?.attributes.unit_of_measurement ?? "");

/** More digits than these say nothing. */
function speedText(hass: HomeAssistant, id: string): string {
  const value = reportedNumber(hass, id);
  if (value === undefined) return "–";
  const maximumFractionDigits = value < 10 ? 1 : 0;
  return new Intl.NumberFormat(languageOf(hass), { maximumFractionDigits }).format(value);
}

export function connectionFigures(
  hass: HomeAssistant,
  { down, up, latency, others, unclear }: Connection,
): Figure[] {
  const figure = (id: string | undefined, label: LocaleKey): Figure[] =>
    id ? [{ value: speedText(hass, id), label: t(hass, label, { unit: unitOf(hass, id) }) }] : [];
  // No key says which of them is which, so each has its own name.
  const named = (id: string): Figure => ({
    value: speedText(hass, id),
    label: `${unitOf(hass, id)} · ${nameOnDevice(hass, id)}`,
  });
  return [
    ...figure(down, "net_down"),
    ...figure(up, "net_up"),
    ...others.map(named),
    ...figure(latency, "net_latency"),
    ...unclear.map(named),
  ].slice(0, 4);
}

/** For more than one connection, which would be too many figures. */
export const connectionLine = (hass: HomeAssistant, connection: Connection): FieldLine => {
  const { down, up, latency, others } = connection;
  const entity = down ?? up ?? others[0] ?? latency!;
  return {
    entity,
    name: nameOfDevice(hass, entity),
    text: connectionFigures(hass, connection)
      .map(({ value, label }) => `${value} ${label}`)
      .join(" · "),
    icon: "mdi:speedometer",
  };
};
