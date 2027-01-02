/** Which sensors and counters Home Assistant's own energy page uses for grid, solar and battery. */
import { isRecord, type FullHouseConfig } from "../config";
import type { HomeAssistant } from "../types";
import { isStarting } from "./field-pages";
import { KeptAnswers, recordOf, RETRY_MS } from "./kept-answers";
import { wantedPrefs } from "./wanted-prefs";

/** One sensor of a power or an energy, and whether it counts for or against. */
export interface Term {
  id: string;
  sign: 1 | -1;
  /** The sensors that Home Assistant made it from. */
  madeOf?: string[];
}

export interface EnergyPrefs {
  /** Positive is taken from the grid. */
  gridPower: Term[];
  solarPower: Term[];
  /** Positive is taken from the battery. */
  batteryPower: Term[];
  /** Of every battery, or of none. */
  charge: string[];
  /** Statistics of counters. */
  gridEnergy: Term[];
  solarEnergy: Term[];
  batteryEnergy: Term[];
  /** Of everything that is taken from the grid, or of nothing. */
  cost: string[];
  /** Whether every source of a kind has its power, so that their sum is the whole. */
  isPowerWhole: { grid: boolean; solar: boolean; battery: boolean };
  /** Whether nothing that the preferences count is missing here. */
  isEnergyWhole: boolean;
  /** How many solar systems there are, also those without a sensor. */
  roofs: number;
}

type Answer = { is: "none" } | { is: "known"; prefs: EnergyPrefs };
export type PrefsState = { is: "loading" } | { is: "failed" } | Answer;

type Fields = Record<string, unknown>;
type Signs = Record<string, Term["sign"]>;

const TOTALS: Signs = { stat_energy_from: 1, stat_energy_to: -1 };
/** From the battery's point of view: what goes to somewhere is what it gives. */
const DIRECTIONS: Signs = {
  stat_energy_to_home: 1,
  stat_energy_to_grid: 1,
  stat_energy_from_grid: -1,
  stat_energy_from_solar: -1,
};
const POWER: Signs[] = [
  { stat_rate: 1 },
  { stat_rate_inverted: -1 },
  { stat_rate_from: 1, stat_rate_to: -1 },
  {
    stat_rate_to_home: 1,
    stat_rate_to_grid: 1,
    stat_rate_from_grid: -1,
    stat_rate_from_solar: -1,
  },
];

/** They hardly ever change, but a dashboard on a wall is open for months. */
const KEEP_MS = 24 * 60 * 60_000;

interface Read {
  answer: Answer;
  isCostKnown: boolean;
}

const answers = new KeptAnswers<Read>("the energy preferences");

export const onEnergyPrefs = (listener: () => void): (() => void) => answers.listen(listener);

export const forgetEnergyPrefs = (): void => answers.forget();

/**
 * What is known of the preferences, without what the user left out of the dashboard.
 * One answer with the cost is enough for a day.
 */
export function energyPrefs(hass: HomeAssistant, config: FullHouseConfig): PrefsState {
  const state = answers.stateOf(hass, {
    key: "",
    read: () => readPrefs(hass),
    keepMs: ({ isCostKnown }) => (isCostKnown ? KEEP_MS : RETRY_MS),
  });
  if (state.is !== "known") return state;
  const { answer } = state.value;
  return answer.is === "known"
    ? { is: "known", prefs: wantedPrefs(hass, config, answer.prefs) }
    : answer;
}

const hasCode = (error: unknown, code: string): boolean => isRecord(error) && error.code === code;

/** Without its energy page, Home Assistant does not know the commands; nor before that is set up. */
const hasNoEnergyPage = (hass: HomeAssistant, error: unknown): boolean =>
  hasCode(error, "unknown_command") && !isStarting(hass);

async function readPrefs(hass: HomeAssistant): Promise<Read> {
  // Side by side, so that a silent one does not add its wait to that of the other. It never fails.
  const askedCost = costSensorsOf(hass);
  let sources: unknown;
  try {
    sources = (await recordOf(hass, { type: "energy/get_prefs" })).energy_sources;
  } catch (error) {
    // Home Assistant's way to say that nothing was set up.
    if (hasCode(error, "not_found") || hasNoEnergyPage(hass, error))
      return { answer: { is: "none" }, isCostKnown: true };
    throw error;
  }
  if (!Array.isArray(sources)) throw new Error("not an answer");
  const costSensors = await askedCost;
  return {
    answer: { is: "known", prefs: prefsOf(sources.filter(isRecord), costSensors ?? {}) },
    isCostKnown: costSensors !== undefined,
  };
}

/** The sensors that Home Assistant made for the cost, by the counter they belong to. */
async function costSensorsOf(hass: HomeAssistant): Promise<Fields | undefined> {
  try {
    const { cost_sensors } = await recordOf(hass, { type: "energy/info" });
    if (!isRecord(cost_sensors)) throw new Error("not an answer");
    return cost_sensors;
  } catch (error) {
    // Without its energy page, Home Assistant makes none.
    if (hasNoEnergyPage(hass, error)) return {};
    console.warn("Full House: the sensors of the energy cost could not be read", error);
    return undefined;
  }
}

function prefsOf(sources: Fields[], costSensors: Fields): EnergyPrefs {
  const ofType = (type: string): Fields[] => sources.filter((source) => source.type === type);
  const [grid, solar, battery] = [ofType("grid"), ofType("solar"), ofType("battery")];
  const flows = grid.flatMap(flowsOf);
  const hasPower = (source: Fields): boolean => powerOf(source).length > 0;
  return {
    gridPower: grid.flatMap(powerOf),
    solarPower: solar.flatMap(powerOf),
    batteryPower: battery.flatMap(powerOf),
    charge: ofEach(battery, ({ stat_soc }) => idsOf(stat_soc)),
    gridEnergy: flows.flatMap((flow) => termsOf(flow, TOTALS)),
    solarEnergy: solar.flatMap((source) => termsOf(source, { stat_energy_from: 1 })),
    batteryEnergy: battery.flatMap((source) => firstTerms(source, [TOTALS, DIRECTIONS])),
    cost: ofEach(
      flows.filter(({ stat_energy_from }) => idsOf(stat_energy_from).length > 0),
      (flow) => costOf(flow, costSensors),
    ),
    isPowerWhole: {
      grid: grid.every(hasPower),
      solar: solar.every(hasPower),
      battery: battery.every(hasPower),
    },
    isEnergyWhole: true,
    roofs: solar.length,
  };
}

/** What every source has; nothing where one has none, because a part would pass for the whole. */
function ofEach(sources: Fields[], idsIn: (source: Fields) => string[]): string[] {
  const found = sources.map(idsIn);
  return found.every((ids) => ids.length > 0) ? found.flat() : [];
}

/** The grid itself, or in the old format each of its tariffs. */
const flowsOf = (grid: Fields): Fields[] =>
  termsOf(grid, TOTALS).length > 0
    ? [grid]
    : [...recordsIn(grid.flow_from), ...recordsIn(grid.flow_to)];

/** Home Assistant makes `stat_rate` from `power_config`, so only one of them counts. */
function powerOf(source: Fields): Term[] {
  const made = termsOf(source, { stat_rate: 1 });
  const { power_config, power } = source;
  const configured = isRecord(power_config) ? firstTerms(power_config, POWER) : [];
  if (made.length > 0)
    return configured.length > 0
      ? made.map((term) => ({ ...term, madeOf: configured.map(({ id }) => id) }))
      : made;
  return configured.length > 0 ? configured : recordsIn(power).flatMap(powerOf);
}

function costOf({ stat_cost, stat_energy_from }: Fields, costSensors: Fields): string[] {
  const own = idsOf(stat_cost);
  if (own.length > 0) return own;
  return idsOf(stat_energy_from).flatMap((id) => idsOf(costSensors[id]));
}

const termsOf = (fields: Fields, signs: Signs): Term[] =>
  Object.entries(signs).flatMap(([field, sign]) =>
    idsOf(fields[field]).map((id) => ({ id, sign })),
  );

/** Of several ways to say the same, the first that is used. */
const firstTerms = (fields: Fields, ways: Signs[]): Term[] =>
  ways.map((signs) => termsOf(fields, signs)).find((terms) => terms.length > 0) ?? [];

/** The id in a field, or nothing if it is empty or has the wrong shape. */
const idsOf = (value: unknown): string[] =>
  typeof value === "string" && value !== "" ? [value] : [];

const recordsIn = (list: unknown): Fields[] => (Array.isArray(list) ? list.filter(isRecord) : []);
