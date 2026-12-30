import { MOWER, supports, VACUUM } from "./features";
import { domainOf } from "./state";
import type { HassEntityState } from "./types";

export interface RobotAction {
  service: string;
  /** Whether it interrupts the robot; else it lets it go on. */
  isPause: boolean;
}

const ROBOTS = new Map([
  ["vacuum", { working: ["cleaning", "returning"], features: VACUUM, start: "start" }],
  ["lawn_mower", { working: ["mowing", "returning"], features: MOWER, start: "start_mowing" }],
]);

/** Pause while a robot works or returns, go on while it is paused, each only if it can do that. */
export function robotAction(state: HassEntityState): RobotAction | undefined {
  const robot = ROBOTS.get(domainOf(state.entity_id));
  if (!robot) return undefined;
  const { working, features, start } = robot;
  if (working.includes(state.state) && supports(state, features.PAUSE))
    return { service: "pause", isPause: true };
  if (state.state === "paused" && supports(state, features.START))
    return { service: start, isPause: false };
  return undefined;
}
