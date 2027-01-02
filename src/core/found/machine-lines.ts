/** The machines behind smart plugs: what to ask about them and how to answer. */
import type { FullHouseConfig, PlugMachine } from "../config";
import type { Discovery } from "../discovery/discovery";
import type { MachineBehind } from "../discovery/plug-machines";
import { t, type LocaleKey } from "../i18n";
import { friendlyName } from "../names";
import { nameMachine } from "../topics-edit";
import type { HomeAssistant } from "../types";
import type { Choice, LineState, Subject } from "./choices";
import type { Context, FoundLine } from "./lines";

export const MACHINE_ICONS: Record<PlugMachine, string> = {
  cooling: "mdi:fridge-outline",
  dishwasher: "mdi:dishwasher",
  washing_machine: "mdi:washing-machine",
};
export const MACHINE_NAMES: Record<PlugMachine, LocaleKey> = {
  cooling: "machine_cooling",
  dishwasher: "machine_dishwasher",
  washing_machine: "machine_washing_machine",
};
const QUESTIONS: Record<PlugMachine, LocaleKey> = {
  cooling: "found_machine_cooling",
  dishwasher: "found_machine_dishwasher",
  washing_machine: "found_machine_washing_machine",
};

/** The switch has a line of its own only once the machine is confirmed. */
const machineSubject = (machine: MachineBehind): Subject => ({
  type: "machine",
  machine,
  ids: [],
  leads: [],
  leave: [],
  isSuggestion: true,
});

export function machineLine(
  { hass }: Pick<Context, "hass">,
  key: string,
  machine: MachineBehind,
): FoundLine {
  const text = t(hass, QUESTIONS[machine.machine]);
  return {
    key,
    group: "suggested",
    name: friendlyName(hass.states[machine.switchId], machine.switchId),
    text,
    icon: MACHINE_ICONS[machine.machine],
    // Never together: each is a question of its own.
    kind: key,
    things: "found_field_sources",
    shared: text,
    subject: machineSubject(machine),
  };
}

/** What the user said is no machine, so that the answer can be taken back. */
export const refusedMachineLines = (context: Context): FoundLine[] =>
  context.discovery.plugs.refused.map((machine) => ({
    ...machineLine(context, `machine ${machine.switchId}`, machine),
    group: "left_out",
    isPrivate: true,
  }));

export function machineStateOf(
  hass: HomeAssistant,
  { topics }: FullHouseConfig,
  discovery: Discovery,
  { switchId }: MachineBehind,
): LineState {
  if (!hass.states[switchId]) return { is: "settled" };
  const answer = topics?.machines?.[switchId];
  if (answer === false) return { is: "left_out" };
  // Another choice of the user gives it its switch back.
  if (answer) return { is: discovery.sockets.has(switchId) ? "accepted" : "settled" };
  return { is: "suggested" };
}

export const machineChoicesOf = (
  { switchId, machine }: MachineBehind,
  { is }: LineState,
): Choice[] => [
  {
    label: "is_machine",
    isPressed: is === "accepted",
    isDisabled: is === "settled",
    change: (config) => nameMachine(config, switchId, machine),
  },
  {
    label: "is_no_machine",
    isPressed: is === "left_out",
    isDisabled: is === "settled",
    change: (config) => nameMachine(config, switchId, false),
  },
];

/** What to say after an answer. */
export function machineText(hass: HomeAssistant, { is }: LineState): string {
  if (is === "settled") return t(hass, "found_settled");
  return t(hass, is === "accepted" ? "found_no_switch" : "found_has_switch");
}
