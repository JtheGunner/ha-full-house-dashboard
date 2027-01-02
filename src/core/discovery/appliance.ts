/**
 * What stands for an appliance in its room. Its switch, its lamp or the setting of a zone says less
 * than its state or the temperature inside, so a room must not take them for the device.
 */
import type { HassEntityRegistryEntry, HomeAssistant } from "../types";
import { factOf, type Fact } from "./inventory";
import { isCooler, programIn } from "./program";
import { isFuel, isOdometer, isRange, tellsPlace, trackedKindOf, withWords } from "./tracked";
import { namesConsumable, TIME_UNITS, timeMeaning } from "./words";

export interface Appliance {
  kind: "vehicle" | "machine" | "cooler" | "thermometer" | "scale" | "sprinkler" | "timer" | "care";
  /** What stands on its card, the first of which leads to its popup. */
  values: string[];
}

const MAX_VALUES = 3;
/** Other than the air around it, and not the warmth of the electronics either. */
const IN_FOOD = /(^|_)(food|meat|probe|core|internal)(_|$)/;
const OF_KITCHEN = /(^|_)(food|meat|probe|cook|cooking|grill|ambient)(_|$)/;
const LIMIT = /(^|_)(alarm|target|setpoint|min|max|minimum|maximum|peak|low|high)(_|$)/;
/** Only a kitchen scale can be set to zero with the bowl on it. */
const TARE = /(^|_)tare(_|$)/;
/** What an animal or the garden got, and when. */
const CARE = /(^|_)(fed|feed|feeding|watering|irrigation|cleaned|emptied|refill)(_|$)/;
/** What switches or moves something by itself and stands for its device. */
const OPERATED = ["switch", "valve", "climate", "cover", "fan", "vacuum", "lawn_mower"];

const isTemperature = ({ domain, deviceClass, key, category }: Fact): boolean =>
  domain === "sensor" && deviceClass === "temperature" && !category && !LIMIT.test(key);

/** The boiler for the steam of a coffee machine, by the key of its integration. */
export const makesSteam = (key: string): boolean => /(^|_)steam(_|$)/.test(key);

const tellsTime = ({ domain, deviceClass, unit }: Fact): boolean =>
  domain === "sensor" &&
  (deviceClass === "timestamp" || deviceClass === "duration" || TIME_UNITS.includes(unit));

const LARGE_BATTERY = /(^|_)(soc|battery_level|battery_percentage|state_of_charge)(_|$)/;
const CHARGING = /(^|_)charging_(state|status)$/;

/** How full it is and how far it gets, each in the order of its entities; the whole range first. */
function valuesOfVehicle(facts: Fact[]): string[] {
  const shortest = (matches: (fact: Fact) => boolean): Fact[] =>
    facts
      .filter((fact) => fact.domain === "sensor" && matches(fact))
      .sort((a, b) => a.key.length - b.key.length)
      .slice(0, 1);
  const isCharge = ({ deviceClass, unit }: Fact): boolean =>
    deviceClass === "battery" && unit === "%";
  const named = shortest((fact) => isCharge(fact) && LARGE_BATTERY.test(fact.key));
  const values = [
    ...(named.length > 0 ? named : shortest(isCharge)),
    ...shortest(isFuel),
    ...shortest(isRange),
    ...shortest(({ key }) => CHARGING.test(key)),
  ];
  const others = [
    shortest(isOdometer),
    // One that tells nothing else is led by its lock or a door.
    facts
      .filter(
        ({ domain, deviceClass, category }) =>
          !category && (domain === "lock" || deviceClass === "lock"),
      )
      .slice(0, 1),
    facts
      .filter((fact) => !fact.category && !tellsPlace({ ...fact, key: fact.key || fact.id }))
      .slice(0, 1),
  ];
  const found = values.length > 0 ? values : (others.find((list) => list.length > 0) ?? []);
  return found.slice(0, MAX_VALUES).map(({ id }) => id);
}

/** What stands for a vehicle, or nothing when it is none or tells only where it is. */
export function vehicleIn(told: Fact[]): Appliance | undefined {
  const facts = withWords(told);
  if (trackedKindOf(facts) !== "vehicle") return undefined;
  const values = valuesOfVehicle(facts);
  return values.length > 0 ? { kind: "vehicle", values } : undefined;
}

export function applianceIn(facts: Fact[]): Appliance | undefined {
  const vehicle = vehicleIn(facts);
  if (vehicle) return vehicle;
  const machine = programIn(facts);
  if (machine?.isSure) return { kind: "machine", values: [machine.program.state] };
  const main = facts.filter(({ category }) => !category);
  const temperatures = main.filter(isTemperature);
  const first = (kind: Appliance["kind"], found: Fact[]): Appliance | undefined =>
    found.length > 0 ? { kind, values: found.slice(0, MAX_VALUES).map(({ id }) => id) } : undefined;

  if (isCooler(facts)) return first("cooler", temperatures);
  if (main.some(({ domain }) => OPERATED.includes(domain))) return undefined;
  if (facts.some(({ key }) => OF_KITCHEN.test(key))) {
    const inFood = first(
      "thermometer",
      temperatures.filter(({ key }) => IN_FOOD.test(key)),
    );
    if (inFood) return inFood;
  }
  if (main.some(({ key }) => TARE.test(key)))
    return first(
      "scale",
      main.filter(({ domain, deviceClass }) => domain === "sensor" && deviceClass === "weight"),
    );
  const weight = main.filter((fact) => fact.domain === "sensor" && fact.deviceClass === "weight");
  // What feeds or cleans up weighs the animal, and is no scale for the people.
  const isForAnimal = facts.some(({ key }) => CARE.test(key) || namesConsumable(key));
  if (weight.length > 0 && isForAnimal)
    return first("care", [
      ...main.filter(({ domain, options }) => domain === "sensor" && options.length > 0),
      ...main.filter(({ key, unit }) => unit === "%" && namesConsumable(key)),
      ...weight,
    ]);
  const running = main.filter(
    ({ domain, deviceClass }) => domain === "binary_sensor" && deviceClass === "running",
  );
  // A button that stops the water does not say whether it flows.
  const isWatering = running.length === 1 && /(^|_)(watering|irrigat\w+)/.test(running[0]!.key);
  if (isWatering) return first("sprinkler", running);
  const told = main.filter(({ deviceClass }) => deviceClass !== "battery");
  // A tap with a clockwork knows nothing but when it closes, a feeder when it has fed last.
  const isOfCare = told.some(({ key }) => timeMeaning(key) ?? CARE.test(key));
  return isOfCare && told.every(tellsTime) ? first("timer", told) : undefined;
}

const factsOf = (hass: HomeAssistant, entries: HassEntityRegistryEntry[]): Fact[] =>
  allFactsOf(
    hass,
    entries.filter(({ hidden }) => !hidden),
  );

const allFactsOf = (hass: HomeAssistant, entries: HassEntityRegistryEntry[]): Fact[] =>
  entries
    .filter(({ entity_id: id }) => hass.states[id])
    .map((entry, index) => factOf(hass, entry.entity_id, entry, undefined, index));

/** The same for the entities of one device in the registry, as far as they have a state. */
export const applianceOf = (
  hass: HomeAssistant,
  entries: HassEntityRegistryEntry[],
): Appliance | undefined => applianceIn(factsOf(hass, entries));

/** Only whether it is a vehicle, which takes less than to look for a machine. */
export const vehicleOf = (
  hass: HomeAssistant,
  entries: HassEntityRegistryEntry[],
): Appliance | undefined => vehicleIn(factsOf(hass, entries));

/** What one does with a vehicle every day: warm it up, lock it and charge it. */
const isUsedDaily = ({ domain, key, category }: Fact): boolean =>
  !category &&
  (["climate", "lock"].includes(domain) ||
    (domain === "switch" && /(^|_)(charge|charging)(_|$)/.test(key)));

/** What a popup leaves out or asks about, because the device of an entity is tracked. */
export function trackedDevice(
  hass: HomeAssistant,
  entityId: string,
): { kind: "vehicle" | "animal"; controls: string[] } | undefined {
  const device = hass.entities[entityId]?.device_id;
  if (!device) return undefined;
  // On all of it: what is hidden may never show more of the rest.
  const facts = withWords(
    allFactsOf(
      hass,
      Object.values(hass.entities).filter(({ device_id }) => device_id === device),
    ),
  );
  const kind = trackedKindOf(facts);
  return (
    kind && {
      kind,
      controls: facts.filter(isUsedDaily).map(({ id }) => id),
    }
  );
}
