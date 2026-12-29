import type { Found, ProgramParts } from "../discovery/abilities";
import { programState, type ProgramState } from "../discovery/words";
import { asTitle, t } from "../i18n";
import { nameOfDevice } from "../names";
import { formatTime, reportedNumber, reportedState, stateText } from "../state";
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
  detail: string;
  /** From 0 to 100. */
  progress?: number;
}

/** Fits every machine; which one it is cannot be told from what integrations say. */
export const MACHINE_ICON = "mdi:progress-clock";
const MINUTE = 60_000;
const DURATIONS: Record<string, number> = {
  ms: 1,
  s: 1000,
  min: MINUTE,
  h: 60 * MINUTE,
  d: 24 * 60 * MINUTE,
  w: 7 * 24 * 60 * MINUTE,
};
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
  const state = stateOf(hass, program);
  const icon = hass.states[program.state]?.attributes.icon;
  return {
    entity: program.state,
    name: nameOfDevice(hass, program.state),
    icon: typeof icon === "string" ? icon : MACHINE_ICON,
    state,
    ...saysOf(hass, program, state, now),
  };
}

/** Whether it is finished or stopped, and nobody has seen to it yet. */
export function needsUser(hass: HomeAssistant, found: Found, now: Date): boolean {
  const program = programOf(found);
  if (!["finished", "stopped"].includes(stateOf(hass, program))) return false;
  const { state, last_changed } = hass.states[program.state]!;
  if (state === STILL_LOADED || !last_changed) return true;
  return now.getTime() - Date.parse(last_changed) < REMIND_MS;
}

function stateOf(hass: HomeAssistant, { state }: ProgramParts): MachineView["state"] {
  const word = reportedState(hass, state);
  return word === undefined ? "unreachable" : (programState(word) ?? "off");
}

function saysOf(
  hass: HomeAssistant,
  program: ProgramParts,
  state: MachineView["state"],
  now: Date,
): Pick<MachineView, "figure" | "detail" | "progress"> {
  if (state === "unreachable") return { figure: asTitle(t(hass, "not_reachable")), detail: "" };
  const word = t(hass, `program_${state}`);
  if (state === "off") return { figure: word, detail: "" };
  const name = wordsOf(hass, program.program);
  if (state === "finished" || state === "stopped") return { figure: word, detail: name ?? "" };

  const [byDuration, byTime] = endsOf(hass, program, now);
  const end = byDuration ?? byTime;
  // While it is paused, nobody knows when it is done; before the start, a duration does not say it.
  const doneAt = { running: end, waiting: byTime, paused: undefined }[state];
  // Before the start there is no phase yet.
  const phase = state === "waiting" ? undefined : wordsOf(hass, program.phase);
  const figure = (end && timeLeft(end, now)) ?? phase ?? word;
  return {
    figure,
    detail: [
      state === "running" || figure === word ? undefined : word,
      name,
      doneAt && `${t(hass, "done_at")} ${formatTime(hass, doneAt)}`,
    ]
      .filter((text) => text !== undefined)
      .join(" · "),
    progress: percentOf(hass, program.progress),
  };
}

/** When the program ends, by its duration and by its point in time, unless unknown or over. */
function endsOf(
  hass: HomeAssistant,
  { remaining, end }: ProgramParts,
  now: Date,
): (Date | undefined)[] {
  const unit = remaining && hass.states[remaining]?.attributes.unit_of_measurement;
  const duration = (reportedNumber(hass, remaining) ?? NaN) * (DURATIONS[String(unit)] ?? NaN);
  const times = [now.getTime() + duration, Date.parse((end && reportedState(hass, end)) || "")];
  return times.map((time) => (time > now.getTime() ? new Date(time) : undefined));
}

/** "42 min" or "1:20 h" */
function timeLeft(end: Date, now: Date): string {
  const minutes = Math.max(1, Math.round((end.getTime() - now.getTime()) / MINUTE));
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")} h`;
}

/** The name of a program or phase, as long as there is one. */
function wordsOf(hass: HomeAssistant, entityId: string | undefined): string | undefined {
  const word = entityId && reportedState(hass, entityId);
  if (!entityId || !word || NOTHING.includes(word)) return undefined;
  const isOver = ["off", "finished", "stopped"].includes(programState(word) ?? "");
  return isOver ? undefined : stateText(hass, hass.states[entityId]);
}

function percentOf(hass: HomeAssistant, entityId: string | undefined): number | undefined {
  const value = reportedNumber(hass, entityId);
  return value === undefined ? undefined : Math.min(100, Math.max(0, value));
}
