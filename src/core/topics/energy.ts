/**
 * What the tile and the page of energy say: where the electricity comes from, what it costs and
 * what uses it. What is silent or not whole is missing or says so, and is never shown as a sum.
 */
import { relative } from "../ago";
import type { FullHouseConfig } from "../config";
import type { Consumer, EnergyItems } from "../discovery/energy-items";
import { asTitle, languageOf, t, type LocaleKey } from "../i18n";
import { nameInRoom, nameOfDevice } from "../names";
import { formatPercent, lookOf, reportedNumber, reportedState, stateText } from "../state";
import type { HomeAssistant } from "../types";
import type { DayValue } from "./activity";
import { formatNumber } from "./activity-text";
import type { SumsState } from "./day-sums";
import type { EnergyPrefs, PrefsState, Term } from "./energy-prefs";
import { dayOf, daysAfter } from "./events";
import type { FieldLine, Figure } from "./field-pages";
import { roomName } from "./security";

export interface EnergyNow {
  main: Figure;
  /** At most three. */
  others: Figure[];
  /** Measured at devices, because there is no meter of the home. */
  isMeasured: boolean;
}

export interface EnergyWeek {
  days: DayValue[];
  /** What the bars show, with the unit. */
  caption: string;
  figures: Figure[];
  /** Measured at devices, because there is no counter of the home. */
  isMeasured: boolean;
}

/** What is known of the last days. */
export interface Past {
  sums: SumsState;
  now: Date;
}

type Units = Readonly<Record<string, number>>;
const WATTS: Units = { W: 1, kW: 1000, MW: 1_000_000 };
const KILOWATT_HOURS: Units = { Wh: 0.001, kWh: 1, MWh: 1000, GWh: 1_000_000 };

const DAYS = 7;
const MAX_FIGURES = 3;
const MAX_TOP = 4;
/** With less, a device only waits. */
const LEAST_WATTS = 5;
/** So far below zero a use can be: sensors report in turn, and counters are rounded. */
const TOLERANCE = { watts: 50, kilowattHours: 0.05 };
/** In place of a small number that nobody knows. */
const UNKNOWN = "–";

/** The number of a sensor in another unit; one that is not known here could be anything. */
function numberIn(hass: HomeAssistant, id: string, units: Units): number | undefined {
  const unit = String(hass.states[id]?.attributes.unit_of_measurement);
  const value = reportedNumber(hass, id);
  return value === undefined || !Object.hasOwn(units, unit) ? undefined : value * units[unit]!;
}

/** In watts. */
export const powerOf = (hass: HomeAssistant, id: string): number | undefined =>
  numberIn(hass, id, WATTS);

function powerText(hass: HomeAssistant, watts: number): string {
  // Zero can be negative, and would be written so.
  const whole = Math.round(watts) || 0;
  return Math.abs(whole) < 1000
    ? `${formatNumber(hass, whole)} W`
    : `${formatNumber(hass, whole / 1000, 1)} kW`;
}

const energyText = (hass: HomeAssistant, kilowattHours: number): string =>
  `${formatNumber(hass, kilowattHours, 1)} kWh`;

const figureOf = (
  hass: HomeAssistant,
  value: number | undefined,
  label: string,
  write: (hass: HomeAssistant, value: number) => string,
): Figure => ({ value: value === undefined ? UNKNOWN : write(hass, value), label });

const prefsIn = (state: PrefsState): EnergyPrefs | undefined =>
  state.is === "known" ? state.prefs : undefined;

const termsOf = (ids: (string | undefined)[]): Term[] =>
  ids.flatMap((id) => (id === undefined ? [] : [{ id, sign: 1 as const }]));

/** Two sources can name the same sensor, such as two tariffs of one meter. */
const distinct = (terms: Term[] = []): Term[] => [
  ...new Map(terms.map((term) => [term.id, term])).values(),
];

/** Without any of its sensors, a kind counts as not set up. If only some are gone, they are silent. */
const inHome = (hass: HomeAssistant, terms: Term[] | undefined): Term[] =>
  terms?.some(({ id }) => hass.states[id]) ? distinct(terms) : [];

/** An inverter can tell only the power of a roof, and another device only its counter. */
function roofsIn({ solar }: EnergyItems): EnergyItems["solar"] {
  const powers = solar.filter(({ energy }) => energy === undefined);
  const counters = solar.filter(({ power }) => power === undefined);
  const [inverter, counter] = [powers[0], counters[0]];
  if (!inverter || !counter || powers.length > 1 || counters.length > 1) return solar;
  const whole = solar.filter((roof) => roof !== inverter && roof !== counter);
  return [...whole, { power: inverter.power, energy: counter.energy }];
}

/**
 * What was recognised of the roofs, where it is surely all and nothing twice: one roof can be told
 * by two integrations. Only the preferences know how many there are; where they name none, it is one.
 */
function ofEveryRoof(ids: (string | undefined)[], prefs: EnergyPrefs | undefined): Term[] {
  const isEach = ids.length === (prefs?.roofs || 1) && ids.every((id) => id !== undefined);
  return isEach ? termsOf(ids) : [];
}

/** The sum with the signs, or nothing where there is no part or one of them is not known. */
function sumOf(terms: Term[], valueOf: (id: string) => number | undefined): number | undefined {
  const values = terms.flatMap(({ id, sign }) => {
    const value = valueOf(id);
    return value === undefined ? [] : [value * sign];
  });
  return values.length > 0 && values.length === terms.length
    ? values.reduce((sum, value) => sum + value, 0)
    : undefined;
}

/** Nobody uses less than nothing: then the values do not fit together. */
const useOf = (sum: number | undefined, tolerance: number): number | undefined =>
  sum === undefined || sum < -tolerance ? undefined : Math.max(0, sum);

/** The sun only gives; what its inverter needs at night is part of the use. */
const solarPower = (hass: HomeAssistant, terms: Term[]): number | undefined =>
  sumOf(terms, (id) => {
    const watts = powerOf(hass, id);
    return watts === undefined ? undefined : Math.max(0, watts);
  });

/** What the preferences have of a kind wins, else what was recognised stands in. */
function gridPowers(hass: HomeAssistant, { grid }: EnergyItems, state: PrefsState): Term[] {
  const chosen = inHome(hass, prefsIn(state)?.gridPower);
  return chosen.length > 0 ? chosen : termsOf([grid.power]);
}

/** None where one of several roofs does not tell it, or one could be counted twice. */
function solarPowers(hass: HomeAssistant, items: EnergyItems, state: PrefsState): Term[] {
  const prefs = prefsIn(state);
  const chosen = inHome(hass, prefs?.solarPower);
  if (chosen.length > 0) return prefs?.isPowerWhole.solar ? chosen : [];
  return ofEveryRoof(
    roofsIn(items).map(({ power }) => power),
    prefs,
  );
}

/** The same for the counters, which need no entity. */
function solarCounters(items: EnergyItems, state: PrefsState): Term[] {
  const prefs = prefsIn(state);
  if (prefs && prefs.solarEnergy.length > 0)
    return prefs.solarEnergy.length === prefs.roofs ? distinct(prefs.solarEnergy) : [];
  return ofEveryRoof(
    roofsIn(items).map(({ energy }) => energy),
    prefs,
  );
}

const leaveOutSun = ({ roofs }: EnergyPrefs, { solar }: EnergyItems): boolean =>
  roofs === 0 && solar.length > 0;

/** The use needs every source, and only the preferences can name them all. */
function powerOfUse(
  hass: HomeAssistant,
  items: EnergyItems,
  state: PrefsState,
): number | undefined {
  const prefs = prefsIn(state);
  if (!prefs || prefs.gridPower.length === 0 || leaveOutSun(prefs, items)) return undefined;
  const { grid, solar, battery } = prefs.isPowerWhole;
  if (!grid || !solar || !battery) return undefined;
  const sun = prefs.roofs > 0 ? solarPower(hass, distinct(prefs.solarPower)) : 0;
  const others = sumOf([...distinct(prefs.gridPower), ...distinct(prefs.batteryPower)], (id) =>
    powerOf(hass, id),
  );
  const sum = sun === undefined || others === undefined ? undefined : others + sun;
  return useOf(sum, TOLERANCE.watts);
}

/** How full it is says more than what it gives, but several are of different size. */
function batteryFigures(hass: HomeAssistant, state: PrefsState): Figure[] {
  const prefs = prefsIn(state);
  const charge = inHome(hass, termsOf(prefs?.charge ?? []));
  const powers = prefs?.isPowerWhole.battery ? inHome(hass, prefs.batteryPower) : [];
  const level = charge.length === 1 ? reportedNumber(hass, charge[0]!.id) : undefined;
  if (level !== undefined)
    return [{ value: formatPercent(hass, level), label: t(hass, "battery") }];
  const watts = sumOf(powers, (id) => powerOf(hass, id));
  if (watts !== undefined)
    return [
      {
        value: powerText(hass, Math.abs(watts)),
        label: t(hass, Math.round(watts) < 0 ? "into_battery" : "from_battery"),
      },
    ];
  const isSilent = charge.length === 1 || powers.length > 0;
  return isSilent ? [{ value: UNKNOWN, label: t(hass, "battery") }] : [];
}

/** What is silent in a main figure says so in words. */
function gridFigure(hass: HomeAssistant, grid: Term[]): Figure {
  const watts = sumOf(grid, (id) => powerOf(hass, id));
  if (watts === undefined) return { value: t(hass, "unavailable"), label: t(hass, "from_grid") };
  return {
    value: powerText(hass, Math.abs(watts)),
    label: t(hass, Math.round(watts) < 0 ? "into_grid" : "from_grid"),
  };
}

function measuredFigure(hass: HomeAssistant, powers: string[]): Figure {
  const values = powers.flatMap((id) => powerOf(hass, id) ?? []);
  return {
    value:
      values.length > 0
        ? powerText(
            hass,
            values.reduce((sum, value) => sum + value, 0),
          )
        : t(hass, "unavailable"),
    label: t(hass, "measured_at", { count: values.length }),
  };
}

/**
 * What flows now; nothing where no power is known of. Beside what devices measure stand today and
 * yesterday, once the past is asked for.
 */
export function energyNow(
  hass: HomeAssistant,
  items: EnergyItems,
  prefs: PrefsState,
  past?: Past,
): EnergyNow | undefined {
  const grid = gridPowers(hass, items, prefs);
  const sun = solarPowers(hass, items, prefs);
  const solar =
    sun.length > 0 ? [figureOf(hass, solarPower(hass, sun), t(hass, "solar"), powerText)] : [];
  const battery = batteryFigures(hass, prefs);
  if (grid.length > 0) {
    const use = powerOfUse(hass, items, prefs);
    const used = use === undefined ? [] : [figureOf(hass, use, t(hass, "use"), powerText)];
    const others = [...used, ...solar, ...battery];
    return { main: gridFigure(hass, grid), others, isMeasured: false };
  }
  const powers = items.consumers.flatMap(({ power }) => power ?? []);
  if (powers.length > 0) {
    const days = past ? lastDays(hass, items, prefs, past) : [];
    const others = [...days, ...solar, ...battery].slice(0, MAX_FIGURES);
    return { main: measuredFigure(hass, powers), others, isMeasured: true };
  }
  const [main] = solar;
  return main && { main, others: battery, isMeasured: false };
}

/**
 * What a counter shows where the home has nothing else. Its past can be missing, and comes later
 * where it is there.
 */
export function onlyReading(hass: HomeAssistant, items: EnergyItems): EnergyNow | undefined {
  const { price, nextPrice, carbon, consumers } = items;
  if ((price ?? nextPrice ?? carbon) !== undefined || consumers.length > 0) return undefined;
  const main = readingFigure(hass, items);
  return main && { main, others: [], isMeasured: false };
}

/** The first meter, and whose it is. */
function readingFigure(hass: HomeAssistant, items: EnergyItems): Figure | undefined {
  const [counter] = countersOf(items);
  if (counter === undefined) return undefined;
  const counted = numberIn(hass, counter, KILOWATT_HOURS);
  const name = nameOfDevice(hass, counter);
  return counted === undefined
    ? { value: t(hass, "unavailable"), label: name }
    : { value: energyText(hass, counted), label: `${t(hass, "meter_reading")} · ${name}` };
}

/** Today and yesterday of the measured devices; a counter of the home says it below the bars. */
function lastDays(
  hass: HomeAssistant,
  items: EnergyItems,
  prefs: PrefsState,
  { sums, now }: Past,
): Figure[] {
  const week = energyWeek(hass, items, prefs, sums, now);
  if (!week?.isMeasured) return [];
  const [yesterday, today] = week.days.slice(-2);
  return [
    figureOf(hass, today?.value, t(hass, "today"), energyText),
    figureOf(hass, yesterday?.value, asTitle(relative(hass, 1, "day")), energyText),
  ];
}

/** The price and the carbon of the electricity. A tap opens all that its service tells. */
export const electricityLines = (hass: HomeAssistant, items: EnergyItems): FieldLine[] => [
  ...priceLines(hass, items),
  ...carbonLines(hass, items),
];

function priceLines(hass: HomeAssistant, { price, nextPrice }: EnergyItems): FieldLine[] {
  const entity = price ?? nextPrice;
  if (entity === undefined) return [];
  const isNextKnown = nextPrice !== undefined && reportedState(hass, nextPrice) !== undefined;
  const text = [
    stateText(hass, hass.states[entity]),
    ...(price !== undefined && isNextKnown
      ? [t(hass, "next_hour_price", { price: stateText(hass, hass.states[nextPrice]) })]
      : []),
  ];
  // A list with values of two devices would have nothing else of either.
  const deviceOf = (id: string): unknown => hass.entities[id]?.device_id ?? id;
  const isOfSame = nextPrice !== undefined && deviceOf(nextPrice) === deviceOf(entity);
  return [
    {
      entity,
      name: t(hass, price === undefined ? "price_next_hour" : "price_now"),
      text: text.join(" · "),
      icon: "mdi:tag-outline",
      opens: [...new Set([entity, ...(isOfSame ? [nextPrice] : [])])],
    },
  ];
}

const gramsOf = (hass: HomeAssistant, id: string): number | undefined =>
  numberIn(hass, id, { "gCO2eq/kWh": 1 });

function carbonLines(hass: HomeAssistant, { carbon }: EnergyItems): FieldLine[] {
  if (carbon === undefined) return [];
  const grams = gramsOf(hass, carbon);
  return [
    {
      entity: carbon,
      name: t(hass, "carbon_of_grid"),
      text:
        grams === undefined
          ? stateText(hass, hass.states[carbon])
          : t(hass, "carbon_per_kwh", { amount: formatNumber(hass, grams) }),
      icon: "mdi:molecule-co2",
      opens: [carbon],
    },
  ];
}

/** What measures its own use, the highest power first; what has none at the moment comes last. */
export function consumerLines(
  hass: HomeAssistant,
  { consumers }: EnergyItems,
  config: FullHouseConfig,
): { top: FieldLine[]; all: FieldLine[] } {
  const sorted = consumers
    .map((consumer) => ({
      watts: consumer.power === undefined ? undefined : powerOf(hass, consumer.power),
      consumer,
    }))
    // Two without a power are equal, where the difference is no number.
    .sort((a, b) => (b.watts ?? -Infinity) - (a.watts ?? -Infinity) || 0)
    .map(({ watts, consumer }) => ({ watts, line: consumerLine(hass, consumer, watts, config) }));
  const busy = sorted.filter(({ watts = 0 }) => watts >= LEAST_WATTS);
  return {
    top: busy.slice(0, MAX_TOP).map(({ line }) => line),
    all: sorted.map(({ line }) => line),
  };
}

function consumerLine(
  hass: HomeAssistant,
  { thing, power, energy }: Consumer,
  watts: number | undefined,
  config: FullHouseConfig,
): FieldLine {
  const entity = (power ?? energy)!;
  const counted = power === undefined ? numberIn(hass, entity, KILOWATT_HOURS) : undefined;
  const text =
    watts !== undefined
      ? powerText(hass, watts)
      : counted !== undefined
        ? // All that it ever counted, which is not its use of today.
          `${energyText(hass, counted)} · ${t(hass, "meter_reading")}`
        : t(hass, "unavailable");
  const room = roomName(hass, config, thing.areaId);
  return {
    entity,
    name: nameInRoom(nameOfDevice(hass, entity), room),
    text: [text, ...(room === undefined ? [] : [room])].join(" · "),
    icon: lookOf(hass.states[entity]).icon,
    // As a list, it is opened with the rest of the device.
    opens: [power, energy].flatMap((id) => id ?? []),
  };
}

/** What can stand above the seven bars. */
export const WEEK_CAPTIONS = ["week_use", "week_from_grid", "week_measured"] as const;

/** What the seven bars are made of. */
interface Bars {
  terms: Term[];
  caption: (typeof WEEK_CAPTIONS)[number];
  is: "use" | "grid" | "measured";
}

/**
 * Only the preferences know every source of a home, and only with all of them it is the use. Else
 * it is what came from the grid, without what was given back.
 */
function barsOf(items: EnergyItems, state: PrefsState): Bars {
  const { grid, consumers } = items;
  const prefs = prefsIn(state);
  const chosen = distinct(prefs?.gridEnergy);
  const imported = chosen.filter(({ sign }) => sign > 0);
  const isWhole =
    prefs?.isEnergyWhole && prefs.solarEnergy.length === prefs.roofs && !leaveOutSun(prefs, items);
  if (imported.length > 0 && isWhole)
    return {
      terms: [...chosen, ...distinct(prefs.solarEnergy), ...distinct(prefs.batteryEnergy)],
      caption: "week_use",
      is: "use",
    };
  const taken = imported.length > 0 ? imported : termsOf([grid.energy]);
  // While they arrive, the preferences can still name the counter of a meter.
  const isAwaited = state.is === "loading" && grid.power !== undefined;
  if (taken.length > 0 || isAwaited) return { terms: taken, caption: "week_from_grid", is: "grid" };
  const counters = consumers.map(({ energy }) => energy);
  return { terms: termsOf(counters), caption: "week_measured", is: "measured" };
}

/** The counters whose past the page needs; none where it would have no bars. */
export function weekIds(items: EnergyItems, prefs: PrefsState): string[] {
  const { terms } = barsOf(items, prefs);
  if (terms.length === 0) return [];
  const counters = [...terms, ...solarCounters(items, prefs)].map(({ id }) => id);
  return [...new Set([...counters, ...(prefsIn(prefs)?.cost ?? [])])];
}

/** While the past is being read, days and figures are there already, so that the page does not jump. */
export function energyWeek(
  hass: HomeAssistant,
  items: EnergyItems,
  prefs: PrefsState,
  sums: SumsState,
  now: Date,
): EnergyWeek | undefined {
  const { terms, caption, is } = barsOf(items, prefs);
  if ((terms.length === 0 && is === "measured") || sums.is === "failed") return undefined;
  const sumOn = (day: string, of: Term[]): number | undefined =>
    sumOf(of, (id) => (sums.is === "known" ? sums.sums.get(id)?.get(day) : undefined));
  const valueOn = (day: string): number | undefined => {
    if (is === "use") return useOf(sumOn(day, terms), TOLERANCE.kilowattHours);
    if (is === "grid") return sumOn(day, terms);
    // A device that was added later, or was off, does not take the day from the others.
    return sumOn(
      day,
      terms.filter((term) => sumOn(day, [term]) !== undefined),
    );
  };
  const today = dayOf(hass, now);
  const days = Array.from({ length: DAYS }, (_, index): DayValue => {
    const day = daysAfter(today, index + 1 - DAYS);
    const value = valueOn(day);
    return { day, ...(value !== undefined && { value }) };
  });
  if (sums.is === "known" && days.every(({ value }) => value === undefined)) return undefined;
  const figure = (
    value: number | undefined,
    label: LocaleKey,
    write: (hass: HomeAssistant, value: number) => string,
  ): Figure => figureOf(hass, value, t(hass, label), write);
  const isMeasured = is === "measured";
  const sun = solarCounters(items, prefs);
  const cost = distinct(termsOf(prefsIn(prefs)?.cost ?? []));
  return {
    days,
    caption: t(hass, caption),
    // A new day has no sums during its first hour, and its figures keep their place.
    figures: [
      // Of devices, it stands beside what they measure now.
      ...(isMeasured ? [] : [figure(days.at(-1)?.value, "today", energyText)]),
      ...(sun.length > 0 ? [figure(sumOn(today, sun), "solar_today", energyText)] : []),
      ...(hass.config?.currency && cost.length > 0
        ? [figure(sumOn(today, cost), "cost_today", costText)]
        : []),
    ],
    isMeasured,
  };
}

const costText = (hass: HomeAssistant, value: number): string =>
  new Intl.NumberFormat(languageOf(hass), {
    style: "currency",
    currency: hass.config?.currency,
  }).format(value);

/** What the tile says. Nothing of it asks for anything. */
export function energySummary(
  hass: HomeAssistant,
  items: EnergyItems,
  prefs: PrefsState,
): { figure: string; line: string } {
  const now = energyNow(hass, items, prefs);
  if (!now) return summaryWithoutPower(hass, items);
  const solar = solarPower(hass, solarPowers(hass, items, prefs));
  const isBesideSun = now.isMeasured || gridPowers(hass, items, prefs).length > 0;
  return {
    figure: now.main.value,
    line: [
      asTitle(now.main.label),
      ...(isBesideSun && solar !== undefined
        ? [t(hass, "solar_power", { power: powerText(hass, solar) })]
        : []),
    ].join(" · "),
  };
}

/** The price, else the carbon, else the reading of the first meter and whose it is. */
function summaryWithoutPower(
  hass: HomeAssistant,
  items: EnergyItems,
): { figure: string; line: string } {
  const price = items.price ?? items.nextPrice;
  if (price !== undefined)
    return {
      figure: stateText(hass, hass.states[price]),
      line: t(hass, items.price === undefined ? "price_next_hour" : "price_now"),
    };
  const { carbon } = items;
  if (carbon !== undefined) {
    const grams = gramsOf(hass, carbon);
    const figure =
      grams === undefined
        ? stateText(hass, hass.states[carbon])
        : `${formatNumber(hass, grams)} g/kWh`;
    return { figure, line: t(hass, "carbon_of_grid") };
  }
  const reading = readingFigure(hass, items);
  return reading
    ? { figure: reading.value, line: reading.label }
    : { figure: t(hass, "quiet"), line: t(hass, "nothing_needs_you") };
}

const countersOf = ({ grid, solar, consumers }: EnergyItems): string[] =>
  [grid, ...solar, ...consumers].flatMap(({ energy }) => energy ?? []);

/** The recognised sensors that the tile and the page show. */
export function energyWatched(items: EnergyItems): { tile: string[]; page: string[] } {
  const { grid, solar, consumers, price, nextPrice, carbon } = items;
  const idsOf = (ids: (string | undefined)[]): string[] => ids.flatMap((id) => id ?? []);
  const measured = idsOf(consumers.map(({ power }) => power));
  const powers = idsOf([grid.power, ...solar.map(({ power }) => power)]);
  const electricity = idsOf([price, nextPrice, carbon]);
  // The devices change all the time, and beside a meter the tile says nothing of them.
  const shown = grid.power === undefined ? [...powers, ...measured] : powers;
  // The sun alone can be left out, and then the tile says one of the others.
  const isSure = grid.power !== undefined || measured.length > 0;
  return {
    tile: isSure ? shown : [...shown, ...electricity, ...countersOf(items)],
    page: [...powers, ...measured, ...electricity, ...countersOf(items)],
  };
}

/** The sensors of the preferences that tile and page show, which need not be recognised. */
export function prefsWatched(state: PrefsState): string[] {
  const {
    gridPower = [],
    solarPower: sun = [],
    batteryPower = [],
    charge = [],
  } = prefsIn(state) ?? {};
  return [...[...gridPower, ...sun, ...batteryPower].map(({ id }) => id), ...charge];
}
