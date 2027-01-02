/** The machines behind smart plugs: what to ask about them and how to answer. */
import type { FullHouseConfig, PlugMachine } from "../config";
import type { Discovery } from "../discovery/discovery";
import type { MachineBehind } from "../discovery/plug-machines";
import { t, type LocaleKey } from "../i18n";
import { friendlyName } from "../names";
import { forgetMachine, nameMachine } from "../topics-edit";
import type { HomeAssistant } from "../types";
import { askAgainChoices } from "./ask-again";
import type { Choice, LineState, Subject } from "./choices";
import type { Context, FoundLine } from "./lines";
import { isWithheld } from "./private";
import { SOCKET_ICON } from "./words";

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

/** A switch and the machine behind it; of a refusal whose relation is gone, only the switch. */
export interface MachineSubject {
  switchId: string;
  machine?: PlugMachine;
}

/** The switch has a line of its own only once the machine is confirmed. */
const machineSubject = (machine: MachineSubject): Subject => ({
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
  Object.entries(context.config.topics?.machines ?? {})
    .filter(
      ([switchId, answer]) =>
        answer === false && context.hass.states[switchId] && !isWithheld(context, switchId),
    )
    .map(([switchId]) => ({
      ...refusedLine(context, switchId),
      group: "left_out",
      isPrivate: true,
    }));

/** With the question, as long as the past of the plug still tells of a machine. */
function refusedLine({ hass, discovery }: Context, switchId: string): FoundLine {
  const key = `machine ${switchId}`;
  const behind = discovery.plugs.refused.find((plug) => plug.switchId === switchId);
  if (behind) return machineLine({ hass }, key, behind);
  const text = t(hass, "found_has_switch");
  return {
    key,
    group: "left_out",
    name: friendlyName(hass.states[switchId], switchId),
    text,
    icon: SOCKET_ICON,
    kind: key,
    things: "found_field_sources",
    shared: text,
    subject: machineSubject({ switchId }),
  };
}

export function machineStateOf(
  hass: HomeAssistant,
  { topics }: FullHouseConfig,
  discovery: Discovery,
  { switchId }: MachineSubject,
): LineState {
  if (!hass.states[switchId]) return { is: "settled" };
  const answer = topics?.machines?.[switchId];
  if (answer === false) return { is: "left_out" };
  // Another choice of the user gives it its switch back.
  if (answer) return { is: discovery.sockets.has(switchId) ? "accepted" : "settled" };
  return { is: "suggested" };
}

export function machineChoicesOf(
  { switchId, machine }: MachineSubject,
  state: LineState,
): Choice[] {
  if (!machine) return askAgainChoices(state, (config) => forgetMachine(config, switchId));
  const { is } = state;
  return [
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
}

/** What to say after an answer. */
export function machineText(
  hass: HomeAssistant,
  { machine }: MachineSubject,
  { is }: LineState,
): string {
  if (is === "settled") return t(hass, "found_settled");
  if (!machine && is === "suggested") return t(hass, "found_asks_again");
  return t(hass, is === "accepted" ? "found_no_switch" : "found_has_switch");
}
