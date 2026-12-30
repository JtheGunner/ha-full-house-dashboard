import type { FullHouseConfig } from "../config";
import type { Found } from "../discovery/abilities";
import type { Thing } from "../discovery/inventory";
import type { Rated } from "../discovery/rating";
import { areaRank } from "../home-model";
import { t, type LocaleKey } from "../i18n";
import { nameOfDevice, nameOnDevice } from "../names";
import { levelOf, partLevels, sensorsOf, type DevicePart, type PartLevel } from "../preset";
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

/** An entity that told a problem, and what it says of that problem now. */
export interface Teller {
  id: string;
  /** Whether the problem is still there; undefined while the entity cannot say. */
  says(hass: HomeAssistant): boolean | undefined;
}

/** Tells a problem by one state. */
export const byState = (id: string, problem: string): Teller => ({
  id,
  says: (hass) => {
    const state = reportedState(hass, id);
    return state === undefined ? undefined : state === problem;
  },
});

/** What a device needs, for the hints. */
export interface DeviceNeeds {
  thing: Thing;
  /** What a tap opens. */
  entity: string;
  name: string;
  icon: string;
  needs: Need[];
}

/** What was found on one device. */
interface Device {
  thing: Thing;
  machine?: Found;
  cleaners: string[];
  plants: string[];
  parts: DevicePart[];
}

export type NeedKind = "finished" | "fault" | "maintenance" | "part" | "plant" | "plant_battery";

export interface Need {
  kind: NeedKind;
  text: string;
  /** The entity that tells it; none for parts, of which several can be meant. */
  source?: string;
  /** All that tell it. */
  tellers: Teller[];
  /** The worn part that it is about. */
  part?: Piece;
  /** The same part, as long as no other is due. */
  onlyPart?: Piece;
  /** The names of all parts that are due, the most worn first. */
  dueParts?: string[];
  /** The smaller, the more urgent. */
  rank: number;
  isWarning: boolean;
}

interface Level extends Piece {
  amount: string;
  teller: Teller;
  /** What is left in percent, where that is known. */
  percent?: number;
  isDue: boolean;
}

const RANK: Record<NeedKind, number> = {
  finished: 0,
  fault: 0,
  maintenance: 1,
  part: 2,
  plant: 3,
  plant_battery: 3,
};
/** A finished machine is no hint: it has its card, and its tile says so. */
export const isHint = ({ kind }: Pick<Need, "kind">): boolean => kind !== "finished";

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

/** Where the hints are shown, what they say can be left out. */
export function householdOf(
  hass: HomeAssistant,
  config: FullHouseConfig,
  items: Rated[],
  now: Date,
  withoutHints = false,
): HouseholdView {
  const known = devicesOf(hass, items)
    .map((device) => ({ device, needs: needsOf(hass, device, now) }))
    .filter(({ needs }) => !withoutHints || needs.length === 0 || !needs.every(isHint));
  const devices = known.map(({ device }) => device);
  const lines = known.flatMap(({ device, needs }) => {
    if (needs.length === 0 && isUnreachable(hass, device)) return [];
    const said = withoutHints ? needs.filter((need) => !isHint(need)) : needs;
    return [{ device, ...lineOf(hass, device, said) }];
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

/** The needs of each device, without those that a left-out entity tells. */
export const needsIn = (
  hass: HomeAssistant,
  items: Rated[],
  now: Date,
  leftOut: ReadonlySet<string>,
): DeviceNeeds[] =>
  devicesOf(hass, items).map((device) => {
    const entity = entityOf(device);
    const parts = device.parts.filter(
      (part) => !sensorsOf(part).some(({ sensor }) => leftOut.has(sensor)),
    );
    return {
      thing: device.thing,
      entity,
      name: nameOfDevice(hass, entity),
      icon: iconOf(hass, device, entity),
      needs: needsOf(hass, { ...device, parts }, now).filter(
        ({ source }) => source === undefined || !leftOut.has(source),
      ),
    };
  });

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
  const add = (
    kind: NeedKind,
    text: string,
    rest: Pick<Need, "source" | "tellers" | "part" | "onlyPart" | "dueParts">,
  ): void => {
    needs.push({ kind, text, rank: RANK[kind], isWarning: isHint({ kind }), ...rest });
  };
  if (machine && needsUser(hass, machine, now)) {
    const { figure, state, entity } = machineOf(hass, machine, now);
    const says: Teller["says"] = (later) => {
      const view = machineOf(later, machine, now);
      return view.state === "unreachable" ? undefined : view.state === state;
    };
    add(state === "stopped" ? "fault" : "finished", figure, {
      source: entity,
      tellers: [{ id: entity, says }],
    });
  }
  for (const cleaner of cleaners)
    if (hass.states[cleaner]?.state === "error")
      add("fault", faultOf(hass, thing, cleaner), {
        source: cleaner,
        tellers: [byState(cleaner, "error")],
      });
  const maintenance = machine?.program?.maintenance;
  if (machine && maintenance && dueMaintenance(hass, machine))
    add("maintenance", t(hass, "maintenance_due"), {
      source: maintenance,
      tellers: [byState(maintenance, "on")],
    });
  const due = levelsOf(hass, parts).filter(({ isDue }) => isDue);
  const worst = worstOf(hass, due);
  if (worst)
    add("part", textOf(worst), {
      tellers: due.map(({ teller }) => teller),
      part: worst,
      onlyPart: due.length === 1 ? worst : undefined,
      dueParts: due.map(({ name }) => name),
    });
  for (const plant of plants)
    for (const { text, isBattery } of plantProblems(hass, plant) ?? [])
      add(isBattery ? "plant_battery" : "plant", text, {
        source: plant,
        tellers: [plantTeller(plant, isBattery)],
      });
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

/** The most worn of the parts that are due, and how many more are. */
function worstOf(hass: HomeAssistant, [worst, ...others]: Level[]): Piece | undefined {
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
    // Another sensor of the part may still report while the one that said it is due does not.
    teller: { id: source, says: (later) => levelOf(later, source, isUsed)?.isDue },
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
function plantProblems(
  hass: HomeAssistant,
  plant: string,
): { text: string; isBattery?: boolean }[] | undefined {
  const state = hass.states[plant];
  if (state?.state !== "problem") return undefined;
  const problems = problemsIn(state.attributes);
  const known = problems.filter(({ status }) => status !== "unavailable");
  if (problems.length > 0 && known.length === 0) return [];
  const texts = known.flatMap(({ reading, status }) => {
    const text = PLANT_PROBLEMS.get(`${reading} ${status}`);
    return text ? [{ text: t(hass, text), isBattery: reading === "battery" }] : [];
  });
  return texts.length > 0 ? texts : [{ text: t(hass, "needs_care") }];
}

/** Its battery is a problem of its own. A plant names a sensor that is silent among its problems. */
const plantTeller = (plant: string, isBattery = false): Teller => ({
  id: plant,
  says: (hass) => {
    if (reportedState(hass, plant) === undefined) return undefined;
    const problems = plantProblems(hass, plant) ?? [];
    if (problems.some((problem) => (problem.isBattery ?? false) === isBattery)) return true;
    const { state, attributes } = hass.states[plant]!;
    const isSilent = problemsIn(attributes).some(
      ({ reading, status }) => status === "unavailable" && (reading === "battery") === isBattery,
    );
    return state === "problem" && isSilent ? undefined : false;
  },
});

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
