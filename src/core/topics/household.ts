import type { FullHouseConfig } from "../config";
import type { Found } from "../discovery/abilities";
import type { Thing } from "../discovery/inventory";
import type { Rated } from "../discovery/rating";
import { areaRank } from "../home-model";
import { t, type LocaleKey } from "../i18n";
import { nameOfDevice, nameOnDevice } from "../names";
import { partLevels, sensorsOf, type DevicePart, type PartLevel } from "../preset";
import { formatPercent, isUnavailable, lookOf, reportedState, stateText } from "../state";
import type { HassEntityState, HomeAssistant } from "../types";
import { distinctParts } from "../upkeep";
import { alertText, errorText, isAlerting, reportsError } from "../vacuum-preset";
import { dueMaintenance, MACHINE_ICON, machineOf, needsUser, type MachineView } from "./machine";

/** A piece of a text. Where space is short, the name is cut and the amount is not. */
export interface Piece {
  name: string;
  amount?: string;
}

/** One device in a list. */
export interface Line {
  /** What a tap opens; the same for a device whatever its state. */
  entity: string;
  name: string;
  text: string;
  /** The text in pieces, if one of them has an amount. */
  pieces?: Piece[];
  icon: string;
  /** What is left of its most worn part, in percent; only where the text says it as well. */
  level?: number;
  isWarning?: boolean;
  /** Whether it stands open, so that it stands out among closed ones. */
  isOpen?: boolean;
}

export interface HouseholdView {
  machines: MachineView[];
  vacuums: string[];
  /** The most urgent first. */
  needs: Line[];
  fine: Line[];
  /** The devices that count as `unreachable`. */
  silent: Line[];
  /** How many devices cannot be reached, at least in part, and have no known need. */
  unreachable: number;
}

/** What was found on one device. */
interface Device {
  thing: Thing;
  machine?: Found;
  cleaners: string[];
  plants: string[];
  parts: DevicePart[];
}

interface Need {
  text: string;
  /** The worn part that it is about. */
  part?: Piece;
  /** The smaller, the more urgent. */
  rank: number;
  isWarning: boolean;
}

interface Level extends Piece {
  amount: string;
  /** What is left in percent, where that is known. */
  percent?: number;
  isDue: boolean;
}

const RANK = { machine: 0, maintenance: 1, part: 2, plant: 3 };
const PART_ICON = "mdi:progress-wrench";

/** The icon of a device that only one of its parts stands for. */
export function iconOfParts(part: HassEntityState | undefined): string {
  const own = part?.attributes.icon;
  return typeof own === "string" ? own : PART_ICON;
}

/** By reading and status. */
const PLANT_PROBLEMS = new Map<string, LocaleKey>([
  ["moisture low", "plant_moisture_low"],
  ["moisture high", "plant_moisture_high"],
  ["conductivity low", "plant_conductivity_low"],
  ["conductivity high", "plant_conductivity_high"],
  ["temperature low", "plant_temperature_low"],
  ["temperature high", "plant_temperature_high"],
  ["humidity low", "plant_humidity_low"],
  ["humidity high", "plant_humidity_high"],
  ["illuminance low", "plant_brightness_low"],
  ["illuminance high", "plant_brightness_high"],
  ["brightness low", "plant_brightness_low"],
  ["brightness high", "plant_brightness_high"],
  ["battery low", "device_battery_low"],
]);

export function householdOf(
  hass: HomeAssistant,
  config: FullHouseConfig,
  items: Rated[],
  now: Date,
): HouseholdView {
  const devices = devicesOf(hass, items);
  const lines = devices.flatMap((device) => {
    const needs = needsOf(hass, device, now);
    const isKnown = needs.length > 0 || !isUnreachable(hass, device);
    return isKnown ? [{ device, ...lineOf(hass, device, needs) }] : [];
  });
  const rankOf = areaRank(hass, config);
  const sorted = lines.sort(
    (a, b) => a.rank - b.rank || rankOf(a.device.thing.areaId) - rankOf(b.device.thing.areaId),
  );
  const silent = devices.filter((device) => !lines.some((line) => line.device === device));
  return {
    machines: devices.flatMap(({ machine }) => (machine ? [machineOf(hass, machine, now)] : [])),
    vacuums: devices.flatMap(({ cleaners }) => cleaners),
    needs: sorted.filter(({ rank }) => rank < Infinity).map(({ line }) => line),
    // A machine or vacuum without parts has its card and nothing to add.
    fine: sorted
      .filter(({ rank, line }) => rank === Infinity && line.text !== "")
      .map(({ line }) => line),
    silent: silent.map((device) => ({
      ...lineOf(hass, device, []).line,
      text: t(hass, "device_not_reachable"),
      pieces: undefined,
      level: undefined,
    })),
    unreachable: silent.length,
  };
}

/** The devices that count as `unreachable`, with their names. */
export const unreachableInHousehold = (
  hass: HomeAssistant,
  items: Rated[],
  now: Date,
): { thing: Thing; name: string }[] =>
  devicesOf(hass, items)
    .filter((device) => isUnreachable(hass, device) && needsOf(hass, device, now).length === 0)
    .map((device) => ({ thing: device.thing, name: nameOfDevice(hass, entityOf(device)) }));

function devicesOf(hass: HomeAssistant, items: Rated[]): Device[] {
  const devices = new Map<Thing, Device>();
  for (const item of items) {
    if (!item.isShown) continue;
    const { thing, ability, entities, program, parts = [] } = item;
    const device = devices.get(thing) ?? { thing, cleaners: [], plants: [], parts: [] };
    devices.set(thing, device);
    if (program) device.machine = item;
    if (ability === "cleans") device.cleaners.push(...entities);
    if (ability === "care") device.plants.push(...entities);
    device.parts.push(...parts);
  }
  return [...devices.values()].map((device) => ({
    ...device,
    parts: distinctParts(hass, device.parts),
  }));
}

/** What stands for the device itself, not for a part of it. */
const mainOf = ({ machine, cleaners, plants }: Device): string[] => [
  ...(machine?.program ? [machine.program.state] : []),
  ...cleaners,
  ...plants,
];

/**
 * Whether something about the device cannot be known right now. A level or a maintenance that is
 * only unknown was never reported and does not count, unless the device has nothing else to say.
 */
function isUnreachable(hass: HomeAssistant, device: Device): boolean {
  const { machine, plants, parts } = device;
  const main = mainOf(device);
  const maintenance = machine?.program?.maintenance;
  const isSilent = (part: DevicePart): boolean =>
    levelsOf(hass, [part]).length === 0 &&
    sensorsOf(part).some(({ sensor }) => isUnavailable(hass.states[sensor]));
  return (
    main.some((id) => reportedState(hass, id) === undefined) ||
    parts.some(isSilent) ||
    (maintenance !== undefined && isUnavailable(hass.states[maintenance])) ||
    (main.length === 0 && levelsOf(hass, parts).length === 0) ||
    plants.some((id) => plantProblems(hass, id)?.length === 0)
  );
}

function entityOf(device: Device): string {
  // The popup of an air purifier shows its filters; that of other devices would hide the part.
  const purifier = device.thing.facts.find(({ domain }) => domain === "fan");
  return mainOf(device)[0] ?? purifier?.id ?? device.parts[0]!.sensor;
}

function needsOf(hass: HomeAssistant, device: Device, now: Date): Need[] {
  const { thing, machine, cleaners, plants, parts } = device;
  const needs: Need[] = [];
  if (machine && needsUser(hass, machine, now)) {
    const { figure, state } = machineOf(hass, machine, now);
    needs.push({ text: figure, rank: RANK.machine, isWarning: state === "stopped" });
  }
  for (const cleaner of cleaners)
    if (hass.states[cleaner]?.state === "error")
      needs.push({ text: faultOf(hass, thing, cleaner), rank: RANK.machine, isWarning: true });
  if (machine && dueMaintenance(hass, machine))
    needs.push({ text: t(hass, "maintenance_due"), rank: RANK.maintenance, isWarning: true });
  const worst = worstDue(hass, parts);
  if (worst) needs.push({ text: textOf(worst), part: worst, rank: RANK.part, isWarning: true });
  for (const plant of plants)
    for (const text of plantProblems(hass, plant) ?? [])
      needs.push({ text, rank: RANK.plant, isWarning: true });
  return needs;
}

function lineOf(hass: HomeAssistant, device: Device, needs: Need[]): { rank: number; line: Line } {
  const entity = entityOf(device);
  const levels = levelsOf(hass, device.parts);
  const [worst] = levels;
  // Of several parts, the text has the most worn one; the popup lists them all.
  const part = needs.length > 0 ? needs.find((need) => need.part)?.part : worst;
  const others =
    needs.length > 0
      ? needs.filter((need) => !need.part).map(({ text }) => text)
      : device.plants.map((id) => stateText(hass, hass.states[id]));
  const pieces: Piece[] = [
    ...(others.length > 0 ? [{ name: others.join(" · ") }] : []),
    ...(part ? [part] : []),
  ];
  return {
    // Without a need it is beyond all others.
    rank: Math.min(...needs.map(({ rank }) => rank)),
    line: {
      entity,
      name: nameOfDevice(hass, entity),
      text: pieces.map(textOf).join(" · "),
      pieces: part && pieces,
      icon: iconOf(hass, device, entity),
      // Beside a need, the text has only the parts that are due.
      level: needs.length === 0 || worst?.isDue ? worst?.percent : undefined,
      isWarning: needs.some(({ isWarning }) => isWarning),
    },
  };
}

function iconOf(hass: HomeAssistant, { machine }: Device, entity: string): string {
  const state = hass.states[entity];
  const own = state?.attributes.icon;
  if (typeof own === "string") return own;
  if (machine) return MACHINE_ICON;
  return entity.startsWith("sensor.") ? iconOfParts(state) : lookOf(state).icon;
}

/** The levels that are known, the most urgent first. */
const levelsOf = (hass: HomeAssistant, parts: DevicePart[]): Level[] =>
  partLevels(hass, { parts }).map((level) => describe(hass, level));

/** The most worn part that is due, and how many more are. */
function worstDue(hass: HomeAssistant, parts: DevicePart[]): Piece | undefined {
  const [worst, ...others] = levelsOf(hass, parts).filter(({ isDue }) => isDue);
  if (!worst || others.length === 0) return worst;
  const { name, amount } = worst;
  return { name, amount: t(hass, "parts_and_more", { first: amount, count: others.length }) };
}

const textOf = ({ name, amount }: Piece): string =>
  amount === undefined ? name : `${name} ${amount}`;

function describe(
  hass: HomeAssistant,
  { source, value, isPercent, isUsed, isDue }: PartLevel,
): Level {
  const amount = isPercent ? formatPercent(hass, value) : stateText(hass, hass.states[source]);
  return {
    name: nameOnDevice(hass, source),
    amount: isUsed ? t(hass, isPercent ? "part_left" : "part_used", { amount }) : amount,
    percent: isPercent ? value : undefined,
    isDue,
  };
}

/** Why a vacuum or mower stopped, as the preset for vacuums recognises it. */
function faultOf(hass: HomeAssistant, { facts }: Thing, cleaner: string): string {
  const reasons = facts
    .map(({ id }) => id)
    .filter((id) => reportsError(hass, id) && isAlerting(hass, id));
  return reasons.length > 0
    ? reasons.map((id) => alertText(hass, id)).join(" · ")
    : errorText(hass, hass.states[cleaner]!);
}

/**
 * What the plant lacks, as far as it says so. Undefined without a problem, and empty when the only
 * problem is that its sensors cannot be reached.
 */
function plantProblems(hass: HomeAssistant, plant: string): string[] | undefined {
  const state = hass.states[plant];
  if (state?.state !== "problem") return undefined;
  const problems = problemsIn(state.attributes);
  const known = problems.filter(({ status }) => status !== "unavailable");
  if (problems.length > 0 && known.length === 0) return [];
  const texts = known.flatMap(({ reading, status }) => {
    const text = PLANT_PROBLEMS.get(`${reading} ${status}`);
    return text ? [t(hass, text)] : [];
  });
  return texts.length > 0 ? texts : [t(hass, "needs_care")];
}

/**
 * Home Assistant itself has a text such as "moisture low, temperature unavailable", other
 * integrations a list.
 */
function problemsIn({
  problems,
  problem,
}: Record<string, unknown>): { reading: string; status: string }[] {
  const pairs: unknown[][] =
    Array.isArray(problems) && problems.length > 0
      ? problems.map((entry: unknown) => {
          const { sensor_type, status } = Object(entry) as Record<string, unknown>;
          return [sensor_type, status];
        })
      : typeof problem === "string"
        ? problem.split(", ").map((entry) => entry.split(" "))
        : [];
  return pairs.map(([reading, status]) => ({
    reading: String(reading),
    status: String(status).toLowerCase(),
  }));
}
