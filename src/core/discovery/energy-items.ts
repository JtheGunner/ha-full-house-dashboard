/**
 * What the recognised values of energy are for a page: the meter of the home, the sun, prices, and
 * what measures its own use. Decided in this order for each device; what stays unclear is left out,
 * because no figure is better than a wrong one.
 */
import {
  byId,
  hasBands,
  isCharger,
  isExpected,
  isOfPeriod,
  isOfPhase,
  isTotal,
  isUsable,
  knowsGrid,
  measuredIn,
  measuredOf,
  nextPriceIn,
  priceIn,
  saysBattery,
  saysCharged,
  saysDelivered,
  saysDirection,
  saysGrid,
  saysHeat,
  saysImport,
  saysLoad,
  saysMade,
  saysSun,
  saysSurelySun,
  saysTariff,
  saysUsed,
  sortedBy,
  wholesIn,
  type Measured,
} from "./energy-words";
import type { Source } from "./fields";
import type { Fact, Thing } from "./inventory";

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

/** The entities of each statement, which is a figure or a line of its own. */
export const statementsOf = (items: EnergyItems): string[][] => {
  const { price, nextPrice, carbon, solar, consumers } = items;
  const metered = [...solar, ...consumers].map(({ power, energy }) => [power, energy]);
  return [[price], [nextPrice], [carbon], ...metered]
    .map((ids) => ids.flatMap((id) => id ?? []))
    .filter((ids) => ids.length > 0);
};

const hasValue = ({ power, energy }: Metered): boolean => (power ?? energy) !== undefined;

export const hasAnyEnergy = (items: EnergyItems): boolean =>
  hasValue(items.grid) || statementsOf(items).length > 0;

/** The meter of the home says enough alone. */
export const hasEnergyPage = (items: EnergyItems): boolean =>
  hasValue(items.grid) || statementsOf(items).length >= ENOUGH;

/** What the page shows, by ids. */
export interface OnPage {
  things: ReadonlySet<string>;
  /** Those of which nothing is missing there. */
  wholeThings: ReadonlySet<string>;
  entities: ReadonlySet<string>;
}

/**
 * A line opens everything that its device tells, while the figures of the grid and the sun open
 * nothing. The phases of a device belong to it.
 */
export function onPageOf(items: EnergyItems, sources: Source[]): OnPage {
  const things = sources.flatMap((source) => source.things);
  const thingsWith = (entities: ReadonlySet<string>): string[] =>
    things.filter(({ facts }) => facts.some(({ id }) => entities.has(id))).map(({ id }) => id);
  const entities = entitiesOf(items);
  const shown = new Set(thingsWith(entities));
  const phases = things.filter(
    (thing) => thing.via !== undefined && shown.has(thing.via) && isPhase(measuredIn(thing)),
  );
  const phaseIds = phases.map(({ id }) => id);
  return {
    things: new Set([...shown, ...phaseIds]),
    wholeThings: new Set([
      ...thingsWith(entitiesOf({ ...items, grid: {}, solar: [] })),
      ...phaseIds,
    ]),
    entities,
  };
}

function entitiesOf(items: EnergyItems): ReadonlySet<string> {
  const { grid, solar, price, nextPrice, carbon, consumers } = items;
  const metered = [grid, ...solar, ...consumers].flatMap(({ power, energy }) => [power, energy]);
  return new Set([price, nextPrice, carbon, ...metered].flatMap((id) => id ?? []));
}

/** A device by everything that it measures, also what is not shown: that says what it is. */
interface Meter {
  thing: Thing;
  measured: Measured[];
  isSwitching: boolean;
  isCharging: boolean;
  /** Whether its values name the grid of the home or a tariff. */
  isOfHome: boolean;
  hasTariff: boolean;
  hasSun: boolean;
  /** Whether it makes something, and nothing says that it is the sun. */
  isUnclear: boolean;
  hasBattery: boolean;
}

type IsShown = (fact: Fact, thing: Thing) => boolean;
type RankOf = (item: Measured) => number;

/**
 * What the sources of energy have for the page. `isShown` keeps out what the user left out and what
 * tells about a person.
 */
export function energyItemsOf(sources: Source[], isShown: IsShown): EnergyItems {
  const meanings = new Map(
    sources.flatMap(({ values }) =>
      values.flatMap(({ meaning, entities }) => entities.map((id) => [id, meaning] as const)),
    ),
  );
  const byHand = new Set(sources.flatMap(({ things, isByHand }) => (isByHand ? things : [])));
  const meters = [...new Set(sources.flatMap(({ things }) => things))].map((thing) =>
    meterOf(thing, meanings),
  );
  return {
    grid: gridOf(meters, isShown),
    solar: solarOf(meters, isShown),
    ...pricesOf(meters, meanings, isShown),
    consumers: consumersOf(meters, byHand, isShown),
  };
}

/** Whether a device is one phase of another, and not one that knows its phases and their total. */
const isPhase = (measured: Measured[]): boolean => measured.length > 0 && measured.every(isOfPhase);

function meterOf(thing: Thing, meanings: ReadonlyMap<string, string>): Meter {
  // By their meaning only, because some integrations tell all of it as diagnostics.
  const measured = thing.facts
    .filter(({ id }) => ["grid", "power", "energy"].includes(meanings.get(id) ?? ""))
    .map((fact) => measuredOf(fact, thing));
  const isCharging = isCharger(measured);
  const isSwitching = thing.facts.some(({ domain, category }) => domain === "switch" && !category);
  // A socket or a charger can count by tariffs as well.
  const hasTariff =
    !isSwitching && !isCharging && (measured.some(saysTariff) || hasBands(measured));
  const isOfHome = hasTariff || knowsGrid(measured, isSwitching);
  const isHeating =
    measured.some(saysHeat) ||
    thing.facts.some(({ domain }) => domain === "climate" || domain === "water_heater");
  const makes = !hasTariff && !isHeating && measured.some(saysMade);
  const isUsing = measured.some((item) => saysUsed(item) || (saysImport(item) && !saysGrid(item)));
  const hasSun =
    !isCharging &&
    (measured.some(saysSurelySun) ||
      (makes && !isUsing && measured.some((item) => saysMade(item) && item.fact.key !== "")));
  return {
    thing,
    measured,
    isSwitching,
    isCharging,
    isOfHome,
    hasTariff,
    hasSun,
    isUnclear: !isSwitching && !isCharging && !hasSun && (makes || measured.some(saysSun)),
    hasBattery: measured.some(saysBattery),
  };
}

/** The best power and the best counter of a device among those that fit. */
function bestOf(
  { thing, measured }: Meter,
  isShown: IsShown,
  fits: (item: Measured) => boolean,
  rankOf: RankOf,
): { power?: Measured; energy?: Measured } {
  const fitting = measured.filter((item) => isUsable(item) && fits(item));
  const best = (isPower: boolean): Measured | undefined => {
    const wholes = wholesIn(fitting.filter((item) => item.isPower === isPower));
    const shown = wholes.filter(({ fact }) => isShown(fact, thing));
    return sortedBy(
      shown,
      (item) => rankOf(item) + (isOfPeriod(item) ? 10 : 0) - (isTotal(item) ? 0.5 : 0),
    )[0];
  };
  return { power: best(true), energy: best(false) };
}

const meteredOf = (power: Measured | undefined, energy: Measured | undefined): Metered => ({
  ...(power && { power: power.fact.id }),
  ...(energy && { energy: energy.fact.id }),
});

/** Of several meters of the home, the surest counts. Power and counter can be on two devices. */
function gridOf(meters: Meter[], isShown: IsShown): Metered {
  const homes = meters.filter(({ isOfHome }) => isOfHome);
  const phased = homes.filter(({ measured }) => measured.some(isOfPhase));
  // Where each phase is a device, one of them alone looks like the whole.
  const isOneOfPhases = (item: Measured, { thing }: Meter): boolean =>
    isOfPhase(item) && (thing.via !== undefined || phased.length > 1);
  const found = homes
    .map((meter) => ({
      meter,
      ...bestOf(
        meter,
        isShown,
        (item) => isOfGrid(item, meter) && !isOneOfPhases(item, meter),
        rankOfGrid(meter),
      ),
    }))
    .filter(({ power, energy }) => power ?? energy);
  const rank = ({ meter, power, energy }: (typeof found)[number]): number =>
    (meter.thing.isDevice ? 0 : 4) + (power && energy ? 0 : 2) + (meter.hasTariff ? 0 : 1);
  const [first, ...others] = [...found].sort(
    (a, b) => rank(a) - rank(b) || byId(a.meter.thing, b.meter.thing),
  );
  // A gap is filled only by what names the grid itself.
  const fill = (name: "power" | "energy"): Measured | undefined =>
    first?.[name] ?? others.flatMap((other) => other[name] ?? []).find(saysGrid);
  return meteredOf(fill("power"), fill("energy"));
}

function isOfGrid(item: Measured, { hasTariff, hasSun, hasBattery, isUnclear }: Meter): boolean {
  if (saysSun(item) || saysMade(item) || saysCharged(item)) return false;
  if (saysGrid(item)) return true;
  // What a home uses can come from the roof. Only a meter with tariffs calls so what it takes.
  if (saysLoad(item) || (saysUsed(item) && !hasTariff)) return false;
  return saysImport(item) || !(hasSun || hasBattery || isUnclear);
}

/**
 * The power in both directions says more than what is taken, while the counter is wanted for what
 * is taken.
 */
const rankOfGrid =
  ({ hasTariff }: Meter): RankOf =>
  (item) => {
    if (saysGrid(item)) return saysImport(item) === item.isPower ? 1 : 0;
    const isTaken = saysImport(item) || (hasTariff && saysUsed(item));
    return 20 + (isTaken ? 0 : saysDelivered(item) ? 2 : 1);
  };

const idsOf = (meters: Meter[]): ReadonlySet<string> =>
  new Set(meters.map(({ thing }) => thing.id));

const isPartOf = ({ thing }: Meter, wholes: ReadonlySet<string>): boolean =>
  thing.via !== undefined && wholes.has(thing.via);

/** One source for each device; its inverters can be devices of their own, which it has already. */
function solarOf(meters: Meter[], isShown: IsShown): Metered[] {
  const suns = meters.filter(({ hasSun }) => hasSun);
  const ids = idsOf(suns);
  const found = suns
    .filter((meter) => !isForecast(meter) && !isPartOf(meter, ids))
    .map((meter) => {
      const { power, energy } = bestOf(
        meter,
        isShown,
        (item) => saysSun(item) || (saysMade(item) && !meter.hasTariff),
        (item) => (saysSun(item) ? 0 : 1),
      );
      return { thing: meter.thing, values: meteredOf(power, energy) };
    })
    .filter(({ values }) => hasValue(values));
  // A helper without a device only repeats what a device measures.
  const ofDevices = found.filter(({ thing }) => thing.isDevice);
  return (ofDevices.length > 0 ? ofDevices : found).map(({ values }) => values);
}

/** A service can expect what the sun will give, which nobody measures. */
const isForecast = ({ thing, measured }: Meter): boolean =>
  thing.isService && measured.some(isExpected);

function consumersOf(meters: Meter[], byHand: ReadonlySet<Thing>, isShown: IsShown): Consumer[] {
  const homes = idsOf(meters.filter(({ isOfHome }) => isOfHome));
  // Behind what makes something are its inverters, also where nobody says that it is the sun.
  const makers = idsOf(meters.filter(({ hasSun, isUnclear }) => hasSun || isUnclear));
  const measuresItself = (meter: Meter): boolean => {
    const { thing, measured, isOfHome, hasSun, hasBattery, isUnclear } = meter;
    // What a service measures is the home, and a helper only repeats what a device measures.
    if (thing.isService || !(thing.isDevice || byHand.has(thing))) return false;
    if (isOfHome || hasSun || hasBattery || isUnclear) return false;
    if (meter.isSwitching) return true;
    if (thing.via !== undefined && isPhase(measured)) return false;
    if (meter.isCharging) return true;
    // It can be the meter of the home, unless another one surely is.
    if (measured.some(saysDirection) && homes.size === 0) return false;
    return !isPartOf(meter, makers);
  };
  return meters
    .filter(measuresItself)
    .map((meter): Consumer => {
      const { power, energy } = bestOf(
        meter,
        isShown,
        (item) => !saysMade(item) && !isShare(item, meter),
        (item) => (saysUsed(item) || saysImport(item) ? 0 : 1),
      );
      return { thing: meter.thing, ...meteredOf(power, energy) };
    })
    .filter(hasValue);
}

/** What a charger took from the grid is only a part where it counts the sun as well. */
const isShare = (item: Measured, { isCharging, measured }: Meter): boolean =>
  isCharging && measured.some(saysSun) && (saysSun(item) || saysGrid(item));

/** What a socket says of a price is only what somebody set there. */
function pricesOf(
  meters: Meter[],
  meanings: ReadonlyMap<string, string>,
  isShown: IsShown,
): Pick<EnergyItems, "price" | "nextPrice" | "carbon"> {
  const of = (meaning: string, from: Meter[]): Fact[] =>
    from
      .flatMap(({ thing }) =>
        thing.facts.filter((fact) => meanings.get(fact.id) === meaning && isShown(fact, thing)),
      )
      .sort(byId);
  const prices = of(
    "price",
    meters.filter(({ isSwitching }) => !isSwitching),
  );
  const [price, nextPrice, [carbon]] = [priceIn(prices), nextPriceIn(prices), of("carbon", meters)];
  return {
    ...(price && { price: price.id }),
    ...(nextPrice && { nextPrice: nextPrice.id }),
    ...(carbon && { carbon: carbon.id }),
  };
}
