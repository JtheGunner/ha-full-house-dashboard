import type { Rated } from "../discovery/rating";
import type { HomeAssistant } from "../types";
import { reportsError } from "../vacuum-preset";

const known = new WeakMap<Rated[], string[]>();

/**
 * The entities that decide what a topic says of its devices. Asked for with every new state, so
 * the answer is kept as long as the devices are the same.
 */
export function watchedIn(hass: HomeAssistant, items: Rated[]): string[] {
  const cached = known.get(items);
  if (cached) return cached;
  const ids = items.flatMap(({ ability, entities, thing: { facts } }) => [
    ...entities,
    ...facts
      .filter(
        ({ id, domain }) =>
          // Why a vacuum stopped, and the purifier that stands for its filters.
          (ability === "cleans" && reportsError(hass, id)) ||
          (ability === "wears" && domain === "fan"),
      )
      .map(({ id }) => id),
  ]);
  const watched = [...new Set(ids)];
  known.set(items, watched);
  return watched;
}
