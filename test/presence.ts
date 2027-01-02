import type { SourceCheck, SourceChecks } from "../src/core/topics/presence";
import type { FixtureEntity } from "./fixture";

/** A week in which a source changed now and then. */
export const STEADY: SourceCheck = { changes: 12, days: 7, automations: 0 };
export const JUMPY: SourceCheck = { ...STEADY, changes: 46 };

/** Every source is steady, except for these. */
export const checksWith =
  (others: Record<string, SourceCheck | undefined> = {}): SourceChecks =>
  (id) =>
    id in others ? others[id] : STEADY;

const titleOf = (name: string): string =>
  (name.charAt(0).toUpperCase() + name.slice(1)).replaceAll("_", " ");

/** Somebody with the trackers that are assigned to them; `source` is the one Home Assistant follows. */
export const person = (
  name: string,
  state: string,
  trackers: string[] = [],
  source?: string,
): FixtureEntity => ({
  id: `person.${name}`,
  state,
  platform: "person",
  attributes: {
    friendly_name: titleOf(name),
    user_id: `user-${name}`,
    device_trackers: trackers.map((tracker) => `device_tracker.${tracker}`),
    ...(source && { source: `device_tracker.${source}` }),
  },
});

export const tracker = (
  name: string,
  state: string,
  { type = "router", attributes, ...rest }: Partial<FixtureEntity> & { type?: string } = {},
): FixtureEntity => ({
  id: `device_tracker.${name}`,
  state,
  category: "diagnostic",
  attributes: { friendly_name: titleOf(name), source_type: type, ...attributes },
  ...rest,
});

/** A helper that names what it combines. */
export const combining = (id: string, state: string, members: string[]): FixtureEntity => ({
  id,
  state,
  platform: "group",
  attributes: { friendly_name: titleOf(id.split(".")[1]!), entity_id: members },
});

/** A helper that does not tell what it reads. */
export const template = (
  name: string,
  state: string,
  rest: Partial<FixtureEntity> = {},
): FixtureEntity => ({
  id: `binary_sensor.${name}`,
  state,
  platform: "template",
  attributes: { friendly_name: titleOf(name), device_class: "presence" },
  ...rest,
});

/** What Home Assistant answers about the past of its sources, by the number of their changes. */
export function historyWith(changes: Record<string, number>, now = Date.now()): unknown {
  const start = now / 1000 - 6.9 * 86_400;
  const rows = (id: string, count: number): unknown[] => {
    const [home, away] = id.startsWith("binary_sensor.") ? ["on", "off"] : ["home", "not_home"];
    return Array.from({ length: count + 1 }, (_, index) => ({
      s: index % 2 === 0 ? home : away,
      lu: start + index * 3600,
    }));
  };
  return Object.fromEntries(Object.entries(changes).map(([id, count]) => [id, rows(id, count)]));
}
