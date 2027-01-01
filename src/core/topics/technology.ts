/** What the page Technology says of servers, storages and the internet. */
import type { Connection, Server, Storage, Technology } from "../discovery/field-topics";
import { languageOf, t, type LocaleKey } from "../i18n";
import { nameOfDevice, nameOnDevice } from "../names";
import { formatPercent, isUnavailable, reportedNumber, reportedState, stateText } from "../state";
import type { HomeAssistant } from "../types";
import { silentIds, silentLines, type FieldLine, type Figure } from "./field-pages";
import { faultLine } from "./projects";

/** From here on, a storage is nearly full. */
const NEARLY_FULL = 90;
const SERVER_OFF = ["offline", "down", "unreachable", "off"];
const SERVER_ICON = "mdi:server";
const STORAGE_ICON = "mdi:harddisk";

/** Faults, then servers that do not answer, silent integrations and storages that are nearly full. */
export function technologyNeeds(
  hass: HomeAssistant,
  { faults, servers, storages, origins }: Technology,
): FieldLine[] {
  return [
    ...faults
      .filter((item) => hass.states[item.id]?.state === item.fault && !isStopped(hass, item))
      .map(({ id }) => faultLine(hass, id)),
    ...silentServers(hass, servers, origins).map((server): FieldLine => {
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
    ...withoutCopies(
      hass,
      storages.filter((storage) => isNearlyFull(hass, storage)),
    )
      .sort((a, b) => levelOf(hass, b)! - levelOf(hass, a)!)
      .map((storage) => ({
        ...storageLine(hass, storage),
        // What it is calculated from can be missing while the entity still has a state.
        after: (now: HomeAssistant): "done" | "silent" =>
          levelOf(now, storage) === undefined ? "silent" : "done",
        need: t(hass, "storage_full", { percent: formatPercent(hass, levelOf(hass, storage)!) }),
        isWarning: true,
      })),
  ];
}

const isRunning = (hass: HomeAssistant, id: string): boolean =>
  ["on", "running"].includes(hass.states[id]?.state ?? "");

/** Somebody stopped it, so that it has no load to tell, and nothing about it is a fault. */
const isStopped = (hass: HomeAssistant, { running }: Pick<Server, "running">): boolean =>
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

/** How full a storage is, in percent, where that is known. */
function levelOf(hass: HomeAssistant, { level, used, free, total }: Storage): number | undefined {
  if (level) {
    const value = reportedNumber(hass, level.id);
    return value === undefined || !level.isFree ? value : 100 - value;
  }
  const [taken, left, size] = [used, free, total].map((id) => bytesOf(hass, id));
  const all = size ?? (taken === undefined || left === undefined ? undefined : taken + left);
  const full = taken ?? (all === undefined || left === undefined ? undefined : all - left);
  return full === undefined || !all ? undefined : (full / all) * 100;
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

/**
 * Each host of a cluster can tell a storage that all of them share. It is the same only where name,
 * key and sizes are; the same percentage alone can be chance.
 */
function withoutCopies(hass: HomeAssistant, storages: Storage[]): Storage[] {
  const seen = new Set<string>();
  return storages.filter(({ id, used, free, total }) => {
    const sizes = [used, free, total].map((size) => bytesOf(hass, size));
    if (sizes.every((size) => size === undefined)) return true;
    const { platform, translation_key } = hass.entities[id] ?? {};
    const copy = JSON.stringify([platform, translation_key, nameOfDevice(hass, id), ...sizes]);
    if (seen.has(copy)) return false;
    seen.add(copy);
    return true;
  });
}

const isNearlyFull = (hass: HomeAssistant, storage: Storage): boolean =>
  // As it is written, so that no line says "90 %" and is fine.
  Math.round(levelOf(hass, storage) ?? 0) >= NEARLY_FULL;

function storageLine(hass: HomeAssistant, storage: Storage): FieldLine {
  const { id, free, isOneOfMany } = storage;
  const level = levelOf(hass, storage);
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
    entity: id,
    name: isOneOfMany ? nameOnDevice(hass, id) : nameOfDevice(hass, id),
    text,
    icon: STORAGE_ICON,
    level,
  };
}

/** The storages that are not nearly full, which the list of what needs the user has. */
export const storageLines = (hass: HomeAssistant, { storages }: Technology): FieldLine[] =>
  withoutCopies(
    hass,
    storages.filter(
      (storage) =>
        storage.isListed &&
        !isNearlyFull(hass, storage) &&
        [storage.id, storage.free].some((id) => id && reportedState(hass, id)),
    ),
  ).map((storage) => storageLine(hass, storage));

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
      const state = hass.states[isStopped(hass, server) ? server.running! : entityOf(server)];
      const isTold = cpu !== undefined || memory !== undefined;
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
          level: memory ?? cpu,
        },
      ];
    });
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
