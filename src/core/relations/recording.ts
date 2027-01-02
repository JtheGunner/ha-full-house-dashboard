/** Which entities can tell what belongs together, and their past as Home Assistant answers it. */
import { isRecord } from "../config";
import { takeInventory } from "../discovery/inventory";
import { meaningOf, speaksOfHealth } from "../discovery/meanings";
import { groupMembers } from "../groups";
import { domainOf } from "../state";
import type { HomeAssistant } from "../types";
import type { Change, Kind, Recorded } from "./types";

/** Presence is the class that some radars have instead of occupancy. */
const SENSES: Record<string, Kind> = {
  motion: "motion",
  occupancy: "occupancy",
  presence: "occupancy",
  door: "contact",
  window: "contact",
  opening: "contact",
  garage_door: "contact",
};
const MEASURES: Record<string, Kind> = {
  illuminance: "illuminance",
  power: "power",
};
const MEASURED: ReadonlySet<Kind> = new Set(Object.values(MEASURES));

/** Whether the values are numbers, which change far more often than on and off. */
export const isMeasured = (kind: Kind): boolean => MEASURED.has(kind);

/**
 * From then on nobody knows the value. It is neither on nor off and ends both; no comparison with
 * it is ever true.
 */
export const UNKNOWN = Number.NaN;

export type IsPrivate = (id: string) => boolean;

function kindOf(hass: HomeAssistant, id: string): Kind | undefined {
  const domain = domainOf(id);
  // A group is in no room and has no power of its own; its members are asked about themselves.
  if (domain === "light" || domain === "switch") return groupMembers(hass, id) ? undefined : domain;
  const kinds = { binary_sensor: SENSES, sensor: MEASURES }[domain];
  const deviceClass = String(hass.states[id]?.attributes.device_class);
  return kinds && Object.hasOwn(kinds, deviceClass) ? kinds[deviceClass] : undefined;
}

/** What is on a device that tells something about somebody's body or steps. */
function onPersonalDevices(hass: HomeAssistant): IsPrivate {
  const { things, withHidden } = takeInventory(hass);
  const personal = [...things, ...withHidden]
    .filter(({ facts }) =>
      facts.some((fact) => speaksOfHealth(fact) || meaningOf(fact)?.name === "steps"),
    )
    .flatMap(({ facts }) => facts.map(({ id }) => id));
  const ids = new Set(personal);
  return (id) => ids.has(id);
}

/**
 * Devices that somebody carries around, such as a phone or a tag: they belong to no room. Only a
 * router tells of things that stay; a tracker that says nothing at the moment may be any of them.
 */
function carriedDevices(hass: HomeAssistant): ReadonlySet<string> {
  const carried = new Set<string>();
  for (const { entity_id, device_id } of Object.values(hass.entities)) {
    if (!device_id || domainOf(entity_id) !== "device_tracker") continue;
    if (hass.states[entity_id]?.attributes.source_type !== "router") carried.add(device_id);
  }
  return carried;
}

/**
 * All entities that can tell something, ordered by id. Those that are unavailable are among them,
 * so that the list does not change each time a device loses its connection. What tells about somebody's
 * body is never among them, nor what `isPrivate` names.
 */
export function relevantEntities(
  hass: HomeAssistant,
  isPrivate: IsPrivate = () => false,
): Recorded[] {
  const isPersonal = onPersonalDevices(hass);
  const carried = carriedDevices(hass);
  const relevant: Recorded[] = [];
  for (const id of Object.keys(hass.states)) {
    const kind = kindOf(hass, id);
    if (!kind) continue;
    const entry = hass.entities[id];
    const device = entry?.device_id ?? null;
    if (entry?.hidden || entry?.entity_category) continue;
    if ((device && carried.has(device)) || isPersonal(id) || isPrivate(id)) continue;
    const area = entry?.area_id ?? (device && hass.devices[device]?.area_id) ?? null;
    relevant.push({ id, kind, device, area });
  }
  return relevant.sort((a, b) => (a.id < b.id ? -1 : 1));
}

/**
 * Whether its past is worth reading now. That of a lamp always is: without power it is unavailable,
 * and just that tells which switch gives it its power.
 */
export const isWorthReading = (hass: HomeAssistant, { id, kind }: Recorded): boolean =>
  kind === "light" || (hass.states[id]?.state ?? "unavailable") !== "unavailable";

function valueOf(kind: Kind, state: unknown): number {
  if (typeof state !== "string") return UNKNOWN;
  if (isMeasured(kind)) return state.trim() !== "" && Number.isFinite(+state) ? +state : UNKNOWN;
  if (state === "on") return 1;
  return state === "off" ? 0 : UNKNOWN;
}

/**
 * Adds one row of an answer, and only if the value is another one. Rows come ascending by time; the
 * first of each answer repeats the value from before the time that was asked for.
 */
export function addRow(changes: Change[], kind: Kind, row: unknown, start: number): void {
  if (!isRecord(row)) return;
  const at = Math.max(Number(row.lu) * 1000, start);
  if (!Number.isFinite(at)) return;
  const value = valueOf(kind, row.s);
  const last = changes.at(-1)?.[1];
  // Before the first value nothing is known anyway, but that a lamp is gone tells something.
  if (last === undefined ? Number.isNaN(value) && kind !== "light" : Object.is(value, last)) return;
  changes.push([at, value]);
}
