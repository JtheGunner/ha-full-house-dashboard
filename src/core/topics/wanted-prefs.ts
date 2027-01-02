/**
 * The energy preferences without what the user left out of the dashboard. Home Assistant knows
 * nothing of that choice, so they can name anything.
 */
import { entityIdSet, type FullHouseConfig } from "../config";
import { choiceOfOrigin } from "../discovery/fields";
import type { HomeAssistant } from "../types";
import type { EnergyPrefs, Term } from "./energy-prefs";

interface Kept {
  prefs: EnergyPrefs;
  entities: HomeAssistant["entities"];
  wanted: EnergyPrefs;
}
/** Every card asks with each new state, and the answer only depends on these. */
const known = new WeakMap<FullHouseConfig, Kept>();

export function wantedPrefs(
  hass: HomeAssistant,
  config: FullHouseConfig,
  prefs: EnergyPrefs,
): EnergyPrefs {
  const before = known.get(config);
  if (before?.prefs === prefs && before.entities === hass.entities) return before.wanted;
  const wanted = withoutLeftOut(prefs, leftOutIn(hass, config));
  known.set(config, { prefs, entities: hass.entities, wanted });
  return wanted;
}

/**
 * What is hidden in Home Assistant itself still counts: it hides the sensors of cost and power that
 * it makes for its energy page.
 */
function leftOutIn(
  { entities }: HomeAssistant,
  { hide, topics }: FullHouseConfig,
): (id: string) => boolean {
  const ids = new Set([...entityIdSet(hide), ...entityIdSet(topics?.leave_out)]);
  const choiceFor = choiceOfOrigin(topics);
  return (id) => {
    const entry = entities[id];
    // Statistics without an entity begin with the integration that they are from.
    const platform = entry?.platform ?? (id.includes(":") ? id.slice(0, id.indexOf(":")) : "");
    return ids.has(id) || choiceFor(platform, entry?.device_id ?? id)?.choice === "leave_out";
  };
}

/** Without the sensor for what is taken, the one for what is given would say that nothing is. */
const withoutGivenAlone = (all: Term[], wanted: Term[]): Term[] => {
  const hasTaken = (terms: Term[]): boolean => terms.some(({ sign }) => sign > 0);
  return hasTaken(all) && !hasTaken(wanted) ? [] : wanted;
};

/** A kind that lost a part is not whole any more, so that no part passes for all of it. */
function withoutLeftOut(prefs: EnergyPrefs, isLeftOut: (id: string) => boolean): EnergyPrefs {
  const isWanted = ({ id, madeOf = [] }: Term): boolean => ![id, ...madeOf].some(isLeftOut);
  const { isPowerWhole } = prefs;
  const { gridPower, solarPower, batteryPower, gridEnergy, solarEnergy, batteryEnergy } = prefs;
  const isWhole = (...kinds: Term[][]): boolean => kinds.every((terms) => terms.every(isWanted));
  // The cost of a counter tells what it counted.
  const taken = gridEnergy.filter(({ sign }) => sign > 0);
  const isCostWanted = isWhole(taken) && !prefs.cost.some(isLeftOut);
  return {
    ...prefs,
    gridPower: withoutGivenAlone(gridPower, gridPower.filter(isWanted)),
    solarPower: solarPower.filter(isWanted),
    batteryPower: batteryPower.filter(isWanted),
    // Of one among several batteries it would pass for that of all.
    charge: prefs.charge.some(isLeftOut) ? [] : prefs.charge,
    gridEnergy: gridEnergy.filter(isWanted),
    solarEnergy: solarEnergy.filter(isWanted),
    batteryEnergy: batteryEnergy.filter(isWanted),
    cost: isCostWanted ? prefs.cost : [],
    isPowerWhole: {
      grid: isPowerWhole.grid && isWhole(gridPower),
      solar: isPowerWhole.solar && isWhole(solarPower),
      battery: isPowerWhole.battery && isWhole(batteryPower),
    },
    isEnergyWhole: prefs.isEnergyWhole && isWhole(gridEnergy, solarEnergy, batteryEnergy),
  };
}
