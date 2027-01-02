/**
 * What the recognised values of energy are for a page: the meter of the home, the sun, prices, and
 * what measures its own use. Told by class and the words of the key; what stays unclear is left out.
 */
import type { Source } from "./fields";
import { wordsOfId } from "./id-words";
import type { Fact, Thing } from "./inventory";
import { isOfSolar, OTHER_PRICE } from "./meanings";

/** The entities of one meter, where it has them. */
interface Metered {
  power?: string;
  energy?: string;
}

export interface Consumer extends Metered {
  thing: Thing;
}

export interface EnergyItems {
  /** Power and counter of the whole home, as far as recognised. */
  grid: Metered;
  solar: Metered[];
  price?: string;
  nextPrice?: string;
  carbon?: string;
  /** What measures its own use; never a meter of the home, a phase or solar. */
  consumers: Consumer[];
}

/** So many statements are enough for a page. */
const ENOUGH = 3;

/** A figure or a line of its own each. */
const countOf = ({ price, nextPrice, carbon, solar, consumers }: EnergyItems): number =>
  [price, nextPrice, carbon].filter((id) => id !== undefined).length +
  solar.length +
  consumers.length;

const hasGrid = ({ grid }: EnergyItems): boolean => (grid.power ?? grid.energy) !== undefined;

export const hasAnyEnergy = (items: EnergyItems): boolean => hasGrid(items) || countOf(items) > 0;

/** The meter of the home says enough alone. */
export const hasEnergyPage = (items: EnergyItems): boolean =>
  hasGrid(items) || countOf(items) >= ENOUGH;

type Words = ReadonlySet<string>;

/** A power or a counter. */
interface Measured {
  fact: Fact;
  isPower: boolean;
  /** Whether its key speaks of the grid or the sun. */
  isOfGrid: boolean;
  words: Words;
}

/** A device with everything that it measures, also what is not shown: that says what it is. */
interface Meter {
  thing: Thing;
  measured: Measured[];
  isSwitching: boolean;
  isOfHome: boolean;
  hasSun: boolean;
  hasBattery: boolean;
  /** Whether it calls what it gives to the grid "production", as meters with tariffs do. */
  givesProduction: boolean;
}

const SUN = ["solar", "pv", "photovoltaic", "photovoltaics"];
const PRODUCTION = ["production"];
const IMPORT = ["import", "imported"];
const TARIFF = ["tariff"];
const GIVEN = [
  ...["export", "exported", "feed", "feedin", "return", "returned", "sold", "selling"],
  ...["injection", "injected"],
];
/** The one or the other direction, depending on who speaks. */
const UNCLEAR = ["delivery", "delivered"];
const BATTERY = ["battery", "batteries", "discharge", "discharged", "discharging"];
/** One way of several, such as from the sun to the grid. */
const FLOW = ["to"];
const EXPECTED = [
  ...["forecast", "forecasted", "estimate", "estimated", "expected", "predicted", "tomorrow"],
];
/** No value of now, or none that was measured. */
const OTHER_TIME = [
  ...EXPECTED,
  ...["next", "remaining", "yesterday", "last", "previous", "prev"],
  ...["average", "avg", "mean", "median", "min", "max", "minimum", "maximum", "lowest", "highest"],
  ...["limit", "target", "setpoint", "rated", "nominal"],
];
/** What is agreed for a tariff, or the highest power of a month. */
const NO_POWER = [...TARIFF, "peak"];
const PARTS = [
  ...["phase", "l1", "l2", "l3", "string", "mppt"],
  ...[...TARIFF, "t1", "t2", "t3", "t4", "peak", "offpeak", "low", "high"],
];
/** A counter that starts anew says the same as one that does not, but less of it. */
const PERIOD = [
  ...["today", "daily", "day", "week", "weekly", "month", "monthly", "year", "yearly", "annual"],
];
/** Few ids have one of these. Only those are compared with the rest of the device, see `wordsOfId`. */
const TELLING = new RegExp(
  `_(${[...GIVEN, ...UNCLEAR, ...BATTERY, ...FLOW, ...OTHER_TIME, ...PARTS, ...PERIOD].join("|")})(_|$)`,
);

const hasAny = (words: Words, wanted: string[]): boolean => wanted.some((word) => words.has(word));

/** Without a key, what the id says besides the name of the device. */
function wordsOf(fact: Fact, { facts }: Thing): Words {
  const text = fact.key || (TELLING.test(fact.id) ? wordsOfId(fact, facts) : "");
  return new Set(text.toLowerCase().split("_"));
}

/**
 * What the sources of energy have for the page. `isShown` keeps out what the user left out and what
 * tells about a person.
 */
export function energyItemsOf(
  sources: Source[],
  isShown: (fact: Fact, thing: Thing) => boolean,
): EnergyItems {
  const meanings = new Map(
    sources.flatMap(({ values }) =>
      values.flatMap(({ meaning, entities }) => entities.map((id) => [id, meaning] as const)),
    ),
  );
  const byHand = new Set(sources.flatMap(({ things, isByHand }) => (isByHand ? things : [])));
  const meters = [...new Set(sources.flatMap(({ things }) => things))].map((thing) =>
    meterOf(thing, meanings),
  );
  const shownOf = (
    { thing, measured }: Meter,
    fits: (item: Measured) => boolean,
    rankOf: (item: Measured) => number = () => 0,
  ): Metered => {
    const fitting = measured.filter((item) => isOfNow(item) && fits(item));
    const first = (isPower: boolean): string | undefined =>
      wholesIn(fitting.filter((item) => item.isPower === isPower))
        .filter(({ fact }) => isShown(fact, thing))
        .sort((a, b) => rankIn(a, rankOf) - rankIn(b, rankOf))[0]?.fact.id;
    const [power, energy] = [first(true), first(false)];
    return { ...(power && { power }), ...(energy && { energy }) };
  };

  const suns = new Set(meters.filter(({ hasSun }) => hasSun).map(({ thing }) => thing.id));
  const homes = new Set(meters.filter(({ isOfHome }) => isOfHome).map(({ thing }) => thing.id));
  const isPartOf = ({ thing }: Meter, wholes: ReadonlySet<string>): boolean =>
    thing.via !== undefined && wholes.has(thing.via);

  const grids = meters
    .filter(({ isOfHome }) => isOfHome)
    .map((meter) => ({
      meter,
      values: shownOf(meter, (item) => isOfGrid(item, meter), rankOfGrid),
    }));
  const solar = meters
    .filter((meter) => meter.hasSun && !isForecast(meter) && !isPartOf(meter, suns))
    .map((meter) => ({
      thing: meter.thing,
      values: shownOf(meter, (item) => isOfSun(item, meter.givesProduction)),
    }))
    .filter(({ values }) => hasValue(values));
  const solarDevices = solar.filter(({ thing }) => thing.isDevice);

  const consumers = meters
    .filter(
      (meter) =>
        // A helper without a device only repeats what a device measures.
        (meter.thing.isDevice || byHand.has(meter.thing)) &&
        // What a service measures is the home.
        !meter.thing.isService &&
        !meter.isOfHome &&
        !meter.hasSun &&
        !meter.hasBattery &&
        // The phases of a meter and the inverters of a solar system can be devices of their own.
        (meter.isSwitching || !(isPartOf(meter, homes) || isPartOf(meter, suns))),
    )
    .map((meter): Consumer => ({ thing: meter.thing, ...shownOf(meter, () => true) }))
    .filter(hasValue);

  return {
    grid: gridOf(grids),
    solar: (solarDevices.length > 0 ? solarDevices : solar).map(({ values }) => values),
    ...pricesOf(meters, meanings, isShown),
    consumers,
  };
}

const hasValue = ({ power, energy }: Metered): boolean => (power ?? energy) !== undefined;

function meterOf(thing: Thing, meanings: ReadonlyMap<string, string>): Meter {
  const measured = thing.facts.flatMap((fact): Measured[] => {
    const meaning = meanings.get(fact.id) ?? "";
    return ["grid", "power", "energy"].includes(meaning)
      ? [
          {
            fact,
            isPower: fact.deviceClass === "power",
            isOfGrid: meaning === "grid",
            words: wordsOf(fact, thing),
          },
        ]
      : [];
  });
  const isSwitching = thing.facts.some(({ domain, category }) => domain === "switch" && !category);
  const says = (wanted: string[]): boolean => measured.some(({ words }) => hasAny(words, wanted));
  const isOfHome =
    !isSwitching &&
    measured.some(
      ({ isOfGrid: isGrid, isPower, words }) =>
        isGrid &&
        (hasAny(words, ["grid", ...IMPORT, "export"]) || (!isPower && hasAny(words, TARIFF))),
    );
  const givesProduction = isOfHome && says([...IMPORT, ...TARIFF]) && !says(["grid"]);
  return {
    thing,
    measured,
    isSwitching,
    isOfHome,
    givesProduction,
    hasSun: measured.some((item) => isOfSun(item, givesProduction)),
    hasBattery: says(BATTERY),
  };
}

/** Diagnostics are here only where the integration tells all of it so. */
const isOfSun = ({ fact, words }: Measured, givesProduction: boolean): boolean =>
  isOfSolar({ ...fact, category: undefined }) && (!givesProduction || hasAny(words, SUN));

/** A service can expect what the sun will give, which nobody measures. */
const isForecast = ({ thing, measured }: Meter): boolean =>
  thing.isService && measured.some(({ words }) => hasAny(words, EXPECTED));

const isOfNow = ({ isPower, words }: Measured): boolean =>
  !hasAny(words, [...OTHER_TIME, ...BATTERY, ...FLOW]) &&
  !(isPower && hasAny(words, NO_POWER)) &&
  (hasAny(words, IMPORT) || !hasAny(words, GIVEN));

/** Beside the sun or a battery, a value that does not name the grid can be anything. */
const isOfGrid = ({ isOfGrid: isGrid, words }: Measured, meter: Meter): boolean =>
  !hasAny(words, [...SUN, ...PRODUCTION]) && (isGrid || !(meter.hasSun || meter.hasBattery));

/**
 * The power in both directions says more than what is taken, while the counter is wanted for what
 * is taken. A value that does not name the grid stands in.
 */
function rankOfGrid({ isOfGrid: isGrid, isPower, words }: Measured): number {
  if (!isGrid) return hasAny(words, UNCLEAR) ? 3 : 2;
  return hasAny(words, IMPORT) === isPower ? 1 : 0;
}

/** The values for all of it. One of several phases or tariffs is never taken for the whole. */
function wholesIn(items: Measured[]): Measured[] {
  const wholes = items.filter(({ words }) => !hasAny(words, PARTS));
  return wholes.length > 0 || items.length > 1 ? wholes : items;
}

const rankIn = (item: Measured, rankOf: (item: Measured) => number): number =>
  (hasAny(item.words, PERIOD) ? 10 : 0) + rankOf(item);

/** Power and counter can be on two devices. Of several meters, the one that is surest counts. */
function gridOf(found: { meter: Meter; values: Metered }[]): Metered {
  const rank = ({ meter: { thing, measured }, values }: (typeof found)[number]): number =>
    // A meter behind that of the home also counts an import, but knows neither grid nor tariff.
    (thing.isDevice ? 0 : 4) +
    (measured.some(({ words }) => hasAny(words, ["grid", ...TARIFF])) ? 0 : 2) +
    (values.power && values.energy ? 0 : 1);
  const sorted = [...found].sort((a, b) => rank(a) - rank(b)).map(({ values }) => values);
  const power = sorted.find((values) => values.power)?.power;
  const energy = sorted.find((values) => values.energy)?.energy;
  return { ...(power && { power }), ...(energy && { energy }) };
}

/** What a socket says of a price is only what somebody set there. */
function pricesOf(
  meters: Meter[],
  meanings: ReadonlyMap<string, string>,
  isShown: (fact: Fact, thing: Thing) => boolean,
): Pick<EnergyItems, "price" | "nextPrice" | "carbon"> {
  const of = (meaning: string, from: Meter[]): Fact[] =>
    from.flatMap(({ thing }) =>
      thing.facts.filter((fact) => meanings.get(fact.id) === meaning && isShown(fact, thing)),
    );
  const prices = of(
    "price",
    meters.filter(({ isSwitching }) => !isSwitching),
  );
  const price = prices.find((fact) => isPriceOf("now", fact))?.id;
  const nextPrice = prices.find((fact) => isPriceOf("next", fact))?.id;
  const carbon = of("carbon", meters)[0]?.id;
  return {
    ...(price && { price }),
    ...(nextPrice && { nextPrice }),
    ...(carbon && { carbon }),
  };
}

function isPriceOf(time: "now" | "next", { key, id }: Fact): boolean {
  // Most have no device of several parts, so the id is all there is.
  const words = (key || id.slice(id.indexOf(".") + 1)).split("_");
  const others = words.filter((word) => word !== "next");
  const isNext = others.length < words.length;
  return (
    isNext === (time === "next") &&
    // Gas is sold by the kilowatt-hour as well, and "next day" is no hour.
    !others.some((word) => word === "gas" || (isNext && PERIOD.includes(word))) &&
    !OTHER_PRICE.test(others.join("_"))
  );
}
