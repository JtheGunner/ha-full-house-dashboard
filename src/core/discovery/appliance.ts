/**
 * What stands for an appliance in its room. Its switch, its lamp or the setting of a zone says less
 * than its state or the temperature inside, so a room must not take them for the device.
 */
import type { HassEntityRegistryEntry, HomeAssistant } from "../types";
import { factOf, type Fact } from "./inventory";
import { isCooler, programIn } from "./program";
import { TIME_UNITS, timeMeaning } from "./words";

export interface Appliance {
  kind: "machine" | "cooler" | "thermometer" | "scale" | "sprinkler" | "timer";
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
/** What switches or moves something by itself and stands for its device. */
const OPERATED = ["switch", "valve", "climate", "cover", "fan", "vacuum", "lawn_mower"];

const isTemperature = ({ domain, deviceClass, key, category }: Fact): boolean =>
  domain === "sensor" && deviceClass === "temperature" && !category && !LIMIT.test(key);

/** The boiler for the steam of a coffee machine, by the key of its integration. */
export const makesSteam = (key: string): boolean => /(^|_)steam(_|$)/.test(key);

const tellsTimeLeft = ({ domain, deviceClass, unit, key }: Fact): boolean =>
  domain === "sensor" &&
  (deviceClass === "timestamp" || deviceClass === "duration" || TIME_UNITS.includes(unit)) &&
  timeMeaning(key) !== undefined;

export function applianceIn(facts: Fact[]): Appliance | undefined {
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
  const running = main.filter(
    ({ domain, deviceClass }) => domain === "binary_sensor" && deviceClass === "running",
  );
  // A button that stops the water does not say whether it flows.
  const isWatering = running.length === 1 && /(^|_)(watering|irrigat\w+)/.test(running[0]!.key);
  if (isWatering) return first("sprinkler", running);
  const told = main.filter(({ deviceClass }) => deviceClass !== "battery");
  // A tap with a clockwork knows nothing but when it closes.
  return told.length === 1 && told.every(tellsTimeLeft) ? first("timer", told) : undefined;
}

/** The same for the entities of one device in the registry, as far as they have a state. */
export const applianceOf = (
  hass: HomeAssistant,
  entries: HassEntityRegistryEntry[],
): Appliance | undefined =>
  applianceIn(
    entries
      .filter(({ entity_id: id, hidden }) => hass.states[id] && !hidden)
      .map((entry, index) => factOf(hass, entry.entity_id, entry, undefined, index)),
  );
