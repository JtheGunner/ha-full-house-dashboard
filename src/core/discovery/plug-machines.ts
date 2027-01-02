/** Which machine runs behind a smart plug, as the power it drew in the past tells. */
import type { FullHouseConfig, PlugMachine } from "../config";
import { PLUG_MACHINES } from "../config";
import type { Relation } from "../relations/types";
import type { HomeAssistant } from "../types";

export interface MachineBehind {
  switchId: string;
  machine: PlugMachine;
}

const isPlugMachine = (value: string): value is PlugMachine =>
  (PLUG_MACHINES as readonly string[]).includes(value);

/**
 * The plugs with a machine behind them. A device with several switches is left out, because nothing
 * tells which of them gives the machine its power.
 */
export function machinesBehind(
  hass: HomeAssistant,
  relations: readonly Relation[] = [],
): MachineBehind[] {
  const machines = new Map<string, Set<PlugMachine>>();
  for (const { relation, a, b, shown } of relations) {
    const device = hass.entities[a]?.device_id;
    if (relation !== "machine" || !shown || !device || !isPlugMachine(b)) continue;
    machines.set(device, (machines.get(device) ?? new Set()).add(b));
  }
  if (machines.size === 0) return [];
  const switches = new Map<string, string[]>();
  for (const { entity_id: id, device_id: device, entity_category } of Object.values(
    hass.entities,
  )) {
    if (!device || !machines.has(device) || entity_category || !id.startsWith("switch.")) continue;
    switches.set(device, [...(switches.get(device) ?? []), id]);
  }
  return [...machines].flatMap(([device, [machine, ...others]]) => {
    const [switchId, ...more] = switches.get(device) ?? [];
    const isClear = machine && switchId && others.length === 0 && more.length === 0;
    return isClear ? [{ switchId, machine }] : [];
  });
}

/** The switches that the user said have a machine behind them. */
export const confirmedPlugs = ({ topics }: Pick<FullHouseConfig, "topics">): string[] =>
  Object.entries(topics?.machines ?? {}).flatMap(([id, machine]) => (machine ? [id] : []));
