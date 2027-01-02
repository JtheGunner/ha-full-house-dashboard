import type { Artifact, NightlyRuns, Run } from "./sources.ts";

/** Which core and which frontend belong to a night, and why a night has no build. */

const DAY_MS = 24 * 60 * 60_000;
/** GitHub starts the builds late at times. Before this hour a missing one is not missed yet. */
export const EXPECTED_BY_HOUR = 5;
/** When the core usually starts to build; stands in for the start on a night without a core. */
const CORE_START = "T02:00:00Z";

/** A frontend that was ready when the core of a night began to build. */
export interface NightlyFrontend {
  /** Night it was made in (`20270101`): an earlier one when its own build failed. */
  night: string;
  commit: string;
  wheels: Artifact;
}

export interface Night {
  night: string;
  /** Start of the build. */
  started: string;
  commit: string;
  translations: Artifact;
  frontend: NightlyFrontend;
}

export interface MissingNight {
  night: string;
  reason: string;
}

/** The night (`20270101`) a time belongs to; the builds start between 01:00 and 03:00 UTC. */
export const nightOf = (time: string | Date): string =>
  new Date(time).toISOString().slice(0, 10).replaceAll("-", "");

/** The day (`2027-01-01`) of a night, moved by some days. */
export function dayOf(night: string, move = 0): string {
  const day = night.replace(/^(\d{4})(\d\d)(\d\d)$/, "$1-$2-$3");
  return new Date(Date.parse(day) + move * DAY_MS).toISOString().slice(0, 10);
}

const coreRunOf = (runs: NightlyRuns, night: string): Run | undefined =>
  runs.core.filter((run) => nightOf(run.created) === night).at(-1);

/** The newest night that should have a build by now. */
export function lastNight(runs: NightlyRuns, now: Date): string {
  const today = nightOf(now);
  const isExpected = now.getUTCHours() >= EXPECTED_BY_HOUR || coreRunOf(runs, today);
  return isExpected ? today : nightOf(new Date(now.getTime() - DAY_MS));
}

/**
 * The frontend that Home Assistant puts into the core of a night: the newest successful one that was
 * finished when the core began to build. A night without a core has one as well.
 */
export function frontendOf(runs: NightlyRuns, night: string): NightlyFrontend | string {
  const begin = Date.parse(coreRunOf(runs, night)?.started ?? `${dayOf(night)}${CORE_START}`);
  const run = runs.frontend
    .filter(({ conclusion, updated }) => conclusion === "success" && Date.parse(updated) <= begin)
    .at(-1);
  if (!run) return "no frontend was ready when the core began to build";
  const wheels = runs.wheels.get(run.id);
  if (!wheels) return `GitHub no longer keeps its frontend, see ${run.page}`;
  return { night: nightOf(run.created), commit: run.commit, wheels };
}

/** The build of a night, or the reason why there is none. */
export function findNight(runs: NightlyRuns, night: string): Night | MissingNight {
  const missing = (reason: string): MissingNight => ({ night, reason });
  const core = coreRunOf(runs, night);
  if (!core) return missing("Home Assistant started no build of the core");
  if (core.status !== "completed")
    return missing(`the core is still being built, see ${core.page}`);
  if (core.conclusion !== "success") {
    return missing(`the build of the core ended with "${core.conclusion}", see ${core.page}`);
  }
  const translations = runs.translations.get(core.id);
  if (!translations) return missing(`GitHub no longer keeps its translations, see ${core.page}`);
  const frontend = frontendOf(runs, night);
  if (typeof frontend === "string") return missing(frontend);
  return { night, started: core.started, commit: core.commit, translations, frontend };
}

/** Every night from `since` to the last one, the oldest first. */
export function findNights(
  runs: NightlyRuns,
  since: string,
  now: Date,
): { nights: Night[]; missing: MissingNight[] } {
  const nights: Night[] = [];
  const missing: MissingNight[] = [];
  const last = lastNight(runs, now);
  for (let night = since; night <= last; night = nightOf(dayOf(night, 1))) {
    const found = findNight(runs, night);
    if ("reason" in found) missing.push(found);
    else nights.push(found);
  }
  return { nights, missing };
}
