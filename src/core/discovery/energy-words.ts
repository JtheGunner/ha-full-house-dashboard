/** What a power, a counter or a price says by the words of its key, for the page about energy. */
import { wordsOfId } from "./id-words";
import type { Fact, Thing } from "./inventory";
import { EXPECTED, OTHER_PRICE, OTHER_TIMES, PRODUCTION, SUN } from "./meanings";

/** A power or a counter. */
export interface Measured {
  fact: Fact;
  isPower: boolean;
  words: ReadonlySet<string>;
}

const GRID = ["grid"];
const TARIFF = ["tariff"];
/** The counters of a meter with two prices, where the key says nothing of a tariff. */
const BANDS = ["high", "low", "normal", "peak", "offpeak", "t1", "t2", "t3", "t4"];
const IMPORT = ["import", "imported"];
const USED = ["consumption", "consumed", "usage", "used", "input"];
/** What the home or a part of it uses, wherever that comes from. */
const LOAD = ["load", "house", "home", "household"];
const MADE = [PRODUCTION, "produced"];
const GIVEN = [
  ...["export", "exported", "feed", "feedin", "return", "returned", "sold", "selling"],
  ...["injection", "injected"],
];
/** The one or the other direction, depending on who speaks. */
const DELIVERED = ["delivery", "delivered"];
const BATTERY = ["battery", "batteries", "discharge", "discharged", "discharging"];
/** One way of several, such as from the sun to the grid. */
const FLOW = ["to"];
/** What a device makes of what it uses. */
const OUTPUT = ["output", "heat", "thermal"];
const HEAT = ["heat", "thermal"];
/** What a charger says of a car; a storage has words of a battery besides. */
const CHARGING = ["charging", "charger", "session", "added"];
const LIMITS = ["limit", "target", "setpoint", "rated", "nominal"];
const PHASE = ["phase", "l1", "l2", "l3"];
const PARTS = [...PHASE, ...BANDS, ...TARIFF, "string", "mppt"];
const DAYS = [
  ...["today", "daily", "day", "week", "weekly", "month", "monthly", "year", "yearly", "annual"],
];
/** A counter that starts anew says the same as one that does not, but less of it. */
const PERIOD = [...DAYS, "hour", "hourly", "session"];

const DIRECTIONS = [...IMPORT, ...GIVEN];
const ALL = [
  ...[...DIRECTIONS, ...GRID, ...USED, ...LOAD, ...MADE, ...DELIVERED, ...SUN, ...BATTERY],
  ...[...FLOW, ...OUTPUT, ...LIMITS, ...PARTS, ...PERIOD, ...OTHER_TIMES],
];
/** Few ids have one of these. Only those are compared with the rest of the device. */
const TELLING = new RegExp(`[._](${ALL.join("|")})\\d*(_|$)`);
/** No device is called so, which the first words of an id else can be. */
const NO_NAME = new RegExp(`^(${DIRECTIONS.join("|")})(_|$)`);
const PHASE_OF_ID = new RegExp(`[._](${PHASE.join("|")})(_|$)`);

const hasAny = ({ words }: Pick<Measured, "words">, ...lists: string[][]): boolean =>
  lists.some((list) => list.some((word) => words.has(word)));

/** Without a key, what the id says besides the name of the device. */
export function measuredOf(fact: Fact, { facts }: Thing): Measured {
  const text = fact.key || (TELLING.test(fact.id) ? wordsOfId(fact, facts, NO_NAME) : "");
  // What a heat pump uses is not its heat.
  const words = text.toLowerCase().replace("heat_pump", "pump").split("_");
  // "pv1" is about the sun as well.
  const plain = words.map((word) => word.replace(/(?<=[a-z]{2})\d+$/, ""));
  return { fact, isPower: fact.deviceClass === "power", words: new Set([...words, ...plain]) };
}

/** All powers and counters of a device; diagnostics only where it has nothing else. */
export function measuredIn(thing: Thing): Measured[] {
  const all = thing.facts.filter(
    ({ domain, deviceClass }) => domain === "sensor" && ["power", "energy"].includes(deviceClass),
  );
  const plain = all.filter(({ category }) => !category);
  return (plain.length > 0 ? plain : all).map((fact) => measuredOf(fact, thing));
}

/** An id can have the name of anything, so what something surely is only a key can say. */
const isKeyed = ({ fact }: Measured): boolean => fact.key !== "";

export const saysGrid = (item: Measured): boolean =>
  isKeyed(item) && hasAny(item, GRID) && !hasAny(item, BATTERY, FLOW);
export const saysTariff = (item: Measured): boolean =>
  isKeyed(item) && !item.isPower && hasAny(item, TARIFF);
export const saysSun = (item: Measured): boolean => hasAny(item, SUN) && !hasAny(item, HEAT);
export const saysSurelySun = (item: Measured): boolean => isKeyed(item) && saysSun(item);
export const saysMade = (item: Measured): boolean => hasAny(item, MADE) && !hasAny(item, HEAT);
export const saysHeat = (item: Measured): boolean => hasAny(item, HEAT);
export const saysBattery = (item: Measured): boolean => hasAny(item, BATTERY);
export const saysUsed = (item: Measured): boolean => hasAny(item, USED);
export const saysLoad = (item: Measured): boolean => hasAny(item, LOAD);
export const saysImport = (item: Measured): boolean => hasAny(item, IMPORT);
export const saysDelivered = (item: Measured): boolean => hasAny(item, DELIVERED);
export const saysDirection = (item: Measured): boolean => hasAny(item, DIRECTIONS);
/** Of a counter: what was charged is a part of what was taken. */
export const saysCharged = (item: Measured): boolean =>
  isKeyed(item) && !item.isPower && hasAny(item, CHARGING);
export const isExpected = (item: Measured): boolean => hasAny(item, EXPECTED);
export const isOfPeriod = (item: Measured): boolean => hasAny(item, PERIOD);
export const isTotal = (item: Measured): boolean => hasAny(item, ["total", "lifetime"]);
/** Also by the id, because the phases of a meter can be devices whose keys all say the same. */
export const isOfPhase = (item: Measured): boolean =>
  hasAny(item, PHASE) || PHASE_OF_ID.test(item.fact.id);

/**
 * Whether a device charges a car. It counts what it took from the grid and from the sun, and is
 * neither; only the system of a home knows the power of the grid or a battery as well.
 */
export const isCharger = (measured: Measured[]): boolean =>
  measured.some((item) => isKeyed(item) && hasAny(item, CHARGING)) &&
  !measured.some((item) => saysBattery(item) || (item.isPower && saysGrid(item)));

/**
 * Whether the grid that a device names is that of the home. What switches can be a charger without
 * a word for it, so it has to know the sun, a battery or the power of the grid besides.
 */
export function knowsGrid(measured: Measured[], isSwitching: boolean): boolean {
  if (isCharger(measured)) return false;
  const ofGrid = measured.filter(saysGrid);
  const isMoreThanSwitch =
    ofGrid.some(({ isPower }) => isPower) ||
    measured.some((item) => saysSurelySun(item) || saysBattery(item));
  return ofGrid.length > 0 && (!isSwitching || isMoreThanSwitch);
}

/** Whether counters for high and low stand on both sides, which only the meter of a home has. */
export function hasBands(measured: Measured[]): boolean {
  const bands = measured.filter(
    (item) => isKeyed(item) && !item.isPower && hasAny(item, BANDS) && !hasAny(item, SUN),
  );
  return (
    bands.some((item) => hasAny(item, USED, IMPORT)) &&
    bands.some((item) => hasAny(item, MADE, GIVEN))
  );
}

/** A value of now that says what is taken or made, not what is given away, stored or allowed. */
export const isUsable = (item: Measured): boolean =>
  !hasAny(item, OTHER_TIMES, LIMITS, BATTERY, FLOW, OUTPUT) &&
  // What is agreed for a tariff, or the highest power of a month.
  !(item.isPower && hasAny(item, TARIFF, ["peak"])) &&
  (hasAny(item, IMPORT) || !hasAny(item, GIVEN));

/** The same for all the strings of a roof or the outlets of a strip, with or without a number. */
const sharedKey = ({ fact }: Measured): string => fact.key.replace(/\d+/g, "#");

/**
 * The values for all of it. One of several phases, tariffs or strings is never taken for the whole;
 * keys that are equal or differ only by a number are such parts as well.
 */
export function wholesIn(items: Measured[]): Measured[] {
  const keys = items.map(sharedKey);
  const isPart = (item: Measured): boolean => {
    const own = sharedKey(item);
    const isOneOfMany = own !== "" && keys.indexOf(own) !== keys.lastIndexOf(own);
    return isOneOfMany || hasAny(item, PARTS);
  };
  return items.length > 1 ? items.filter((item) => !isPart(item)) : items;
}

/** For things that are equally good, because the order of the registry says nothing. */
export const byId = (a: { id: string }, b: { id: string }): number =>
  a.id < b.id ? -1 : a.id > b.id ? 1 : 0;

/** The better value first, and of two alike the one that says less besides; never by their order. */
export function sortedBy(items: Measured[], rankOf: (item: Measured) => number): Measured[] {
  const keyOf = ({ fact }: Measured): string => fact.key || fact.id;
  return [...items].sort(
    (a, b) =>
      rankOf(a) - rankOf(b) ||
      a.words.size - b.words.size ||
      byId({ id: keyOf(a) }, { id: keyOf(b) }) ||
      byId(a.fact, b.fact),
  );
}

const wordsOfPrice = ({ key, id }: Fact): string[] =>
  // Most have no device of several parts, so the id is all there is.
  (key || id.slice(id.indexOf(".") + 1)).split("_");

const isPrice = (words: string[]): boolean =>
  // Gas is sold by the kilowatt-hour as well.
  !words.includes("gas") && !OTHER_PRICE.test(words.join("_"));

/** The price of now, rather one that says so. */
export function priceIn(prices: Fact[]): Fact | undefined {
  const fitting = prices.filter((fact) => isPrice(wordsOfPrice(fact)));
  const saysNow = (fact: Fact): boolean =>
    wordsOfPrice(fact).some((word) => word === "current" || word === "now");
  return fitting.find(saysNow) ?? fitting[0];
}

/** The price of the next hour; "next day" is none. */
export const nextPriceIn = (prices: Fact[]): Fact | undefined =>
  prices.find((fact) => {
    const words = wordsOfPrice(fact);
    const others = words.filter((word) => word !== "next");
    const isNext = others.length < words.length;
    return isNext && isPrice(others) && !others.some((word) => DAYS.includes(word));
  });
