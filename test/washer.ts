import type { HomeAssistant } from "../src/core/types";
import type { FixtureEntity } from "./fixture";
import { socket } from "./homes/parts";
import { topicHass } from "./topics";

export const NOW = new Date("2026-12-29T18:20:00Z"); // 19:20 in Zurich
export const hoursAgo = (hours: number): string =>
  new Date(NOW.getTime() - hours * 3_600_000).toISOString();

/** What each part of the machine says; a part that is not named is missing. */
export interface Says {
  state: string;
  changed?: string;
  time?: string;
  progress?: string;
  program?: string;
  phase?: string;
  pause?: string;
  resume?: string;
  unload?: string;
  /** The names of the tasks that are due. */
  due?: string[];
}

const OPTIONS = ["off", "running", "paused", "delay_wait", "finished", "clean", "interrupted"];

/** A machine as `ha_washdata` describes it, with the parts that are given. */
export function washer(says: Says, name = "washer", area = "bath"): FixtureEntity[] {
  const part = (
    domain: string,
    key: string,
    state: string | undefined,
    attributes: Record<string, unknown> = {},
  ): FixtureEntity[] =>
    state === undefined
      ? []
      : [
          {
            id: `${domain}.${name}_${key}`,
            device: name,
            deviceName: name === "washer" ? "Washing machine" : name,
            area,
            key,
            platform: "ha_washdata",
            state,
            attributes,
          },
        ];
  const { state, changed, time, progress, program, phase, pause, resume, unload, due } = says;
  return [
    ...part("sensor", "state", state, {
      device_class: "enum",
      options: OPTIONS,
      friendly_name: `${name} state`,
    }).map((entity) => ({ ...entity, changed })),
    ...part("sensor", "time_remaining", time, {
      device_class: "duration",
      unit_of_measurement: "min",
    }).map((entity) => ({ ...entity, changed })),
    ...part("sensor", "cycle_progress", progress, { unit_of_measurement: "%" }),
    ...part("sensor", "program", program),
    ...part("sensor", "phase", phase),
    ...part("button", "pause_cycle", pause),
    ...part("button", "resume_cycle", resume),
    ...part("button", "mark_unloaded", unload),
    ...part("binary_sensor", "maintenance_due", due && (due.length > 0 ? "on" : "off"), {
      due_tasks: due?.map((task) => ({ id: task.toLowerCase(), name: task })),
    }),
  ];
}

export const WASHER = "sensor.washer_state";
/** Running, with everything it can say. */
export const RUNNING: Says = {
  state: "running",
  time: "42",
  progress: "62",
  program: "easy_care",
  phase: "rinse",
};

/** A bathroom with a light, so that it is a room. */
export const bathroom = (...entities: FixtureEntity[]): HomeAssistant =>
  topicHass([{ id: "light.bath", area: "bath" }, ...entities], { bath: "Bathroom" });

/** The socket in the bathroom, `switch.plug`, beside a machine. */
export const withSocket = (state = "on", ...more: FixtureEntity[]): HomeAssistant =>
  bathroom(
    ...washer(RUNNING),
    ...socket("plug", "bath").map((entity) =>
      entity.id === "switch.plug" ? { ...entity, state } : entity,
    ),
    ...more,
  );
