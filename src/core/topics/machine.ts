import type { Found, ProgramParts } from "../discovery/abilities";
import { machineState, type ProgramState } from "../discovery/words";
import { t } from "../i18n";
import { nameOfDevice } from "../names";
import {
  domainOf,
  DURATIONS,
  formatTime,
  reportedNumber,
  reportedState,
  stateText,
} from "../state";
import type { HomeAssistant } from "../types";

/** What a card says about a machine that runs a program. */
export interface MachineView {
  /** The sensor for its state. */
  entity: string;
  name: string;
  icon: string;
  state: ProgramState | "unreachable";
  /** The time that is left, else what it does. */
  figure: string;
  /** Whether the figure is a time, which is short, and not words. */
  isTime?: boolean;
  /** What it does, where the figure does not say it, and the program. */
  detail: string;
  /** From 0 to 100. */
  progress?: number;
  program?: string;
  phase?: string;
  /** The time of day at which it is done. */
  doneAt?: string;
}

/** Fits every machine; which one it is cannot be told from what integrations say. */
export const MACHINE_ICON = "mdi:progress-clock";
const MINUTE = 60_000;
/** A machine that stays finished until it is switched off would remind for days. */
const REMIND_MS = 12 * 60 * MINUTE;
/** The load is still inside, so this state reminds as long as it lasts. */
const STILL_LOADED = "clean";
/** What integrations report while there is no program or phase. */
const NOTHING = ["none", "no_program", "not_running"];

const programOf = ({ program, entities }: Found): ProgramParts =>
  program ?? { state: entities[0] ?? "" };

export function machineOf(hass: HomeAssistant, found: Found, now: Date): MachineView {
  const program = programOf(found);
  const state = stateOf(hass, program, now);
  const icon = hass.states[program.state]?.attributes.icon;
  return {
    entity: program.state,
    name: nameOfDevice(hass, program.state),
    icon: typeof icon === "string" ? icon : MACHINE_ICON,
    state,
    ...saysOf(hass, program, state, now),
  };
}

/** Whether a program is under way, also while it is paused or waits for its start. */
export const isRunning = (hass: HomeAssistant, found: Found, now = new Date()): boolean =>
  ["running", "paused", "waiting"].includes(stateOf(hass, programOf(found), now));

/** The names of the maintenance that is due, as far as they are known; undefined when none is. */
export function dueMaintenance(hass: HomeAssistant, found: Found): string[] | undefined {
  const { maintenance } = programOf(found);
  const state = maintenance ? hass.states[maintenance] : undefined;
  if (state?.state !== "on") return undefined;
  const tasks = state.attributes.due_tasks;
  if (!Array.isArray(tasks)) return [];
  return tasks
    .map((task: unknown) => (Object(task) as Record<string, unknown>).name)
    .filter((name) => typeof name === "string");
}

/** Whether it is finished or stopped, and nobody has seen to it yet. */
export function needsUser(hass: HomeAssistant, found: Found, now: Date): boolean {
  const program = programOf(found);
  if (!["finished", "stopped"].includes(stateOf(hass, program, now))) return false;
  const { state, last_changed } = hass.states[program.state]!;
  if (state === STILL_LOADED || !last_changed) return true;
  return now.getTime() - Date.parse(last_changed) < REMIND_MS;
}

/** Whether there is something to see: a program that is under way, or one that needs the user. */
export const isBusy = (hass: HomeAssistant, found: Found, now: Date): boolean =>
  isRunning(hass, found, now) || needsUser(hass, found, now);

function stateOf(
  hass: HomeAssistant,
  { state, running, remaining, end }: ProgramParts,
  now: Date,
): MachineView["state"] {
  // Without a program the time is unknown, but the machine can be reached.
  if (state === remaining || state === end) {
    if (hass.states[state]?.state === "unknown") return "off";
    const isLeft = (reportedNumber(hass, state) ?? 0) > 0;
    const isAhead = state === end && Date.parse(reportedState(hass, state) ?? "") > now.getTime();
    if (reportedState(hass, state) !== undefined) return isLeft || isAhead ? "running" : "off";
  }
  const word = reportedState(hass, state);
  if (word === undefined) return "unreachable";
  const isOn = (id: string): boolean => hass.states[id]?.state === "on";
  if (domainOf(state) === "binary_sensor") return isOn(state) ? "running" : "off";
  return machineState(word) ?? (running && isOn(running) ? "running" : "off");
}

function saysOf(
  hass: HomeAssistant,
  program: ProgramParts,
  state: MachineView["state"],
  now: Date,
): Omit<MachineView, "entity" | "name" | "icon" | "state"> {
  if (state === "unreachable") return { figure: t(hass, "device_not_reachable"), detail: "" };
  const word = t(hass, `program_${state}`);
  if (state === "off") return { figure: word, detail: "" };
  const name = wordsOf(hass, program.program);
  if (state === "finished" || state === "stopped")
    return { figure: word, detail: name ?? "", program: name };

  const [byDuration, byTime] = endsOf(hass, program, state, now);
  const end = byDuration ?? byTime;
  // While it is paused, nobody knows when it is done; before the start, a duration does not say it.
  const doneTime = { running: end, waiting: byTime, paused: undefined }[state];
  const doneAt = doneTime && formatTime(hass, doneTime);
  // Before the start there is no phase yet.
  const phase = state === "waiting" ? undefined : wordsOf(hass, program.phase);
  const figure = (end && timeLeft(hass, end, now)) ?? phase ?? word;
  return {
    figure,
    isTime: end !== undefined,
    detail: [state === "running" || figure === word ? undefined : word, name]
      .filter((text) => text !== undefined)
      .join(" · "),
    progress: percentOf(hass, program.progress),
    program: name,
    phase,
    doneAt,
  };
}

/** When the program ends, by its duration and by its point in time, unless unknown or over. */
function endsOf(
  hass: HomeAssistant,
  { state: machine, remaining, end }: ProgramParts,
  state: MachineView["state"],
  now: Date,
): (Date | undefined)[] {
  const unit = remaining && hass.states[remaining]?.attributes.unit_of_measurement;
  const duration = (reportedNumber(hass, remaining) ?? NaN) * (DURATIONS[String(unit)] ?? NaN);
  // Between two reports the time goes on, unless the machine does not run. It counts from the later
  // change: what the machine said before its start only counts from the start. A change between two
  // words for running also moves it, so the time can be too long until the machine reports again.
  const reported = [remaining, machine].map((id) =>
    Date.parse((id && hass.states[id]?.last_changed) || ""),
  );
  const since = state === "running" ? Math.max(...reported) || now.getTime() : now.getTime();
  const times = [
    Math.min(since, now.getTime()) + duration,
    Date.parse((end && reportedState(hass, end)) || ""),
  ];
  return times.map((time) => (time > now.getTime() ? new Date(time) : undefined));
}

/** "42 min" or "1:20 h" */
function timeLeft(hass: HomeAssistant, end: Date, now: Date): string {
  const minutes = Math.max(1, Math.round((end.getTime() - now.getTime()) / MINUTE));
  if (minutes < 60) return t(hass, "minutes_left", { value: minutes });
  const value = `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
  return t(hass, "hours_left", { value });
}

/** The name of a program or phase, as long as there is one. */
function wordsOf(hass: HomeAssistant, entityId: string | undefined): string | undefined {
  const word = entityId && reportedState(hass, entityId);
  if (!entityId || !word || NOTHING.includes(word)) return undefined;
  const isOver = ["off", "finished", "stopped"].includes(machineState(word) ?? "");
  return isOver ? undefined : stateText(hass, hass.states[entityId]);
}

function percentOf(hass: HomeAssistant, entityId: string | undefined): number | undefined {
  const value = reportedNumber(hass, entityId);
  return value === undefined ? undefined : Math.min(100, Math.max(0, value));
}
