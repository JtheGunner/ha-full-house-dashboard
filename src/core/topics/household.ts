import type { FullHouseConfig } from "../config";
import type { Found, WearPart } from "../discovery/abilities";
import type { Thing } from "../discovery/inventory";
import type { Rated } from "../discovery/rating";
import { areaRank } from "../home-model";
import { languageOf, t, type LocaleKey } from "../i18n";
import { nameOfDevice, nameOnDevice } from "../names";
import { DUE_PERCENT, isPercentage } from "../preset";
import { lookOf, reportedNumber, reportedState, stateText } from "../state";
import type { HomeAssistant } from "../types";
import { MACHINE_ICON, machineOf, needsUser, type MachineView } from "./machine";

/** One device in a list. */
export interface Line {
  /** What a tap opens; the same for a device whatever its state. */
  entity: string;
  name: string;
  text: string;
  icon: string;
  /** What is left of its most worn part, in percent. */
  level?: number;
  isWarning?: boolean;
}

export interface HouseholdView {
  machines: MachineView[];
  vacuums: string[];
  /** The most urgent first. */
  needs: Line[];
  fine: Line[];
  /** How many devices cannot be reached. They are neither in `needs` nor in `fine`. */
  unreachable: number;
}

/** What was found on one device, as far as it still exists. */
interface Device {
  thing: Thing;
  machine?: Found;
  cleaners: string[];
  plants: string[];
  parts: WearPart[];
}

interface Need {
  text: string;
  /** The smaller, the more urgent. */
  rank: number;
  isWarning: boolean;
}

interface Level {
  text: string;
  /** What is left in percent, where that is known. */
  percent?: number;
  isDue: boolean;
}

const RANK = { machine: 0, maintenance: 1, part: 2, plant: 3 };
const PART_ICON = "mdi:progress-wrench";

const PLANT_READINGS = new Map<unknown, LocaleKey>([
  ["moisture", "plant_moisture"],
  ["conductivity", "plant_conductivity"],
  ["temperature", "plant_temperature"],
  ["humidity", "plant_humidity"],
  ["illuminance", "brightness"],
  ["brightness", "brightness"],
]);
const PLANT_LIMITS = new Map<unknown, LocaleKey>([
  ["low", "too_low"],
  ["high", "too_high"],
]);

export function householdOf(
  hass: HomeAssistant,
  config: FullHouseConfig,
  items: Rated[],
  now: Date,
): HouseholdView {
  const devices = devicesOf(hass, items);
  const reachable = devices.filter((device) => isReachable(hass, device));
  const lines = reachable.map((device) => ({
    device,
    ...lineOf(hass, device, needsOf(hass, device, now)),
  }));
  const rankOf = areaRank(hass, config);
  const sorted = lines.sort(
    (a, b) => a.rank - b.rank || rankOf(a.device.thing.areaId) - rankOf(b.device.thing.areaId),
  );
  return {
    machines: devices.flatMap(({ machine }) => (machine ? [machineOf(hass, machine, now)] : [])),
    vacuums: devices.flatMap(({ cleaners }) => cleaners),
    needs: sorted.filter(({ rank }) => rank < Infinity).map(({ line }) => line),
    // A machine or vacuum without parts has its card and nothing to add.
    fine: sorted
      .filter(({ rank, line }) => rank === Infinity && line.text !== "")
      .map(({ line }) => line),
    unreachable: devices.length - reachable.length,
  };
}

/** The devices that cannot be reached, with their names. */
export const unreachableInHousehold = (
  hass: HomeAssistant,
  items: Rated[],
): { thing: Thing; name: string }[] =>
  devicesOf(hass, items)
    .filter((device) => !isReachable(hass, device))
    .map((device) => ({ thing: device.thing, name: nameOfDevice(hass, entityOf(hass, device)) }));

function devicesOf(hass: HomeAssistant, items: Rated[]): Device[] {
  const exists = (id: string): boolean => hass.states[id] !== undefined;
  const devices = new Map<Thing, Device>();
  for (const item of items) {
    if (!item.isShown) continue;
    const { thing, ability, program, parts } = item;
    const device = devices.get(thing) ?? { thing, cleaners: [], plants: [], parts: [] };
    if (program && exists(program.state)) device.machine = item;
    if (ability === "cleans") device.cleaners.push(...item.entities.filter(exists));
    if (ability === "care") device.plants.push(...item.entities.filter(exists));
    device.parts.push(...(parts ?? []).filter(({ sensor }) => exists(sensor)));
    if (mainOf(device).length + device.parts.length > 0) devices.set(thing, device);
  }
  return [...devices.values()];
}

/** What stands for the device itself, not for a part of it. */
const mainOf = ({ machine, cleaners, plants }: Device): string[] => [
  ...(machine?.program ? [machine.program.state] : []),
  ...cleaners,
  ...plants,
];

const isReported = (hass: HomeAssistant, id: string): boolean =>
  reportedState(hass, id) !== undefined;

/** Its parts say nothing about a machine or vacuum that is offline. */
function isReachable(hass: HomeAssistant, device: Device): boolean {
  const main = mainOf(device);
  return main.length > 0
    ? main.some((id) => isReported(hass, id))
    : device.parts.some((part) => levelOf(hass, part) !== undefined);
}

function entityOf(hass: HomeAssistant, device: Device): string {
  // The popup of an air purifier shows its filters; that of other devices would hide the part.
  const purifier = device.thing.facts.find(({ id, domain }) => domain === "fan" && hass.states[id]);
  return mainOf(device)[0] ?? purifier?.id ?? device.parts[0]!.sensor;
}

function needsOf(hass: HomeAssistant, { machine, plants, parts }: Device, now: Date): Need[] {
  const needs: Need[] = [];
  if (machine && needsUser(hass, machine, now)) {
    const { figure, state } = machineOf(hass, machine, now);
    needs.push({ text: figure, rank: RANK.machine, isWarning: state === "stopped" });
  }
  const maintenance = machine?.program?.maintenance;
  if (maintenance && hass.states[maintenance]?.state === "on")
    needs.push({ text: t(hass, "maintenance_due"), rank: RANK.maintenance, isWarning: true });
  for (const { text, isDue } of levelsOf(hass, parts))
    if (isDue) needs.push({ text, rank: RANK.part, isWarning: true });
  for (const plant of plants)
    if (hass.states[plant]?.state === "problem")
      needs.push({ text: plantProblem(hass, plant), rank: RANK.plant, isWarning: true });
  return needs;
}

function lineOf(hass: HomeAssistant, device: Device, needs: Need[]): { rank: number; line: Line } {
  const entity = entityOf(hass, device);
  const levels = levelsOf(hass, device.parts);
  const texts =
    needs.length > 0
      ? needs.map(({ text }) => text)
      : [
          ...device.plants
            .filter((id) => isReported(hass, id))
            .map((id) => stateText(hass, hass.states[id])),
          ...levels.map(({ text }) => text),
        ];
  return {
    // Without a need it is beyond all others.
    rank: Math.min(...needs.map(({ rank }) => rank)),
    line: {
      entity,
      name: nameOfDevice(hass, entity),
      text: texts.join(" · "),
      icon: iconOf(hass, device, entity),
      level: levels[0]?.percent,
      isWarning: needs.some(({ isWarning }) => isWarning),
    },
  };
}

function iconOf(hass: HomeAssistant, { machine }: Device, entity: string): string {
  const own = hass.states[entity]?.attributes.icon;
  if (typeof own === "string") return own;
  if (machine) return MACHINE_ICON;
  return entity.startsWith("sensor.") ? PART_ICON : lookOf(hass.states[entity]).icon;
}

/** The levels that are known, the most worn part first and times after percentages. */
const levelsOf = (hass: HomeAssistant, parts: WearPart[]): Level[] =>
  parts
    .map((part) => levelOf(hass, part))
    .filter((level) => level !== undefined)
    .sort(
      (a, b) =>
        Number(b.isDue) - Number(a.isDue) || (a.percent ?? Infinity) - (b.percent ?? Infinity) || 0,
    );

function levelOf(hass: HomeAssistant, { sensor, isUsed }: WearPart): Level | undefined {
  const value = reportedNumber(hass, sensor);
  if (value === undefined) return undefined;
  const name = nameOnDevice(hass, sensor);
  if (!isPercentage(hass, sensor)) {
    const time = `${name} ${stateText(hass, hass.states[sensor])}`;
    // How long a part has been used does not say when it is due.
    return isUsed
      ? { text: `${time} ${t(hass, "part_used")}`, isDue: false }
      : { text: time, isDue: value <= 0 };
  }
  // Printers say with a negative number that they do not know the level.
  if (value < 0) return undefined;
  const percent = isUsed ? Math.max(0, 100 - value) : value;
  const limit = hass.states[sensor]?.attributes.marker_low_level;
  const text = `${name} ${new Intl.NumberFormat(languageOf(hass), { maximumFractionDigits: 0 }).format(percent)} %`;
  return {
    text: isUsed ? `${text} ${t(hass, "part_left")}` : text,
    percent,
    isDue: percent <= (typeof limit === "number" && limit >= 0 ? limit : DUE_PERCENT),
  };
}

/** What the plant lacks, as far as it says so. */
function plantProblem(hass: HomeAssistant, plant: string): string {
  const problems: unknown = hass.states[plant]?.attributes.problems;
  const texts = (Array.isArray(problems) ? problems : []).flatMap((problem: unknown) => {
    const { sensor_type, status } = Object(problem) as Record<string, unknown>;
    const reading = PLANT_READINGS.get(sensor_type);
    const limit = PLANT_LIMITS.get(typeof status === "string" ? status.toLowerCase() : status);
    return reading && limit ? [`${t(hass, reading)} ${t(hass, limit)}`] : [];
  });
  return texts.length > 0 ? texts.join(" · ") : t(hass, "needs_care");
}
