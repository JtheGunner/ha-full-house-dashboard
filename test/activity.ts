/** Invented devices that tell about one person, and a Home Assistant that knows their past. */
import type { FullHouseConfig, TopicsConfig } from "../src/core/config";
import { discoveryOf, type Discovery } from "../src/core/discovery/discovery";
import { buildHome } from "../src/core/home-model";
import type { HomeAssistant } from "../src/core/types";
import type { FixtureEntity } from "./fixture";
import { person, tracker } from "./presence";
import { topicHass } from "./topics";

/** A Wednesday, 13:00 in Zurich. */
export const NOW = new Date("2026-12-30T12:00:00Z");
export const TODAY = "2026-12-30";

type Rest = Partial<FixtureEntity> & { unit?: string; kind?: string; isMeasured?: boolean };
/** A sensor with a class of its own (`kind`) and statistics unless `isMeasured` is false. */
export function measured(
  device: string,
  key: string,
  state: string,
  { unit, kind, isMeasured = true, attributes, ...rest }: Rest = {},
): FixtureEntity {
  return {
    id: `sensor.${device}_${key}`,
    device,
    deviceName: device.charAt(0).toUpperCase() + device.slice(1),
    key,
    platform: `mystery_${device}`,
    state,
    changed: "2026-12-30T10:00:00Z",
    updated: "2026-12-30T11:55:00Z",
    attributes: {
      ...(unit && { unit_of_measurement: unit }),
      ...(kind && { device_class: kind }),
      ...(isMeasured && { state_class: "measurement" }),
      ...attributes,
    },
    ...rest,
  };
}

const time = (device: string, key: string, state: string, rest: Rest = {}): FixtureEntity =>
  measured(device, key, state, { kind: "timestamp", isMeasured: false, ...rest });

/** An account of an integration for watches. When it was synchronised is told by a part of it. */
export const watch = (sync = "2026-12-30T11:50:00+00:00"): FixtureEntity[] => [
  measured("watch", "steps", "6240", { unit: "steps" }),
  measured("watch", "distance", "4.41", { unit: "km", kind: "distance" }),
  measured("watch", "floors", "9", { unit: "floors" }),
  measured("watch", "active_calories", "312.4", { unit: "kcal", kind: "energy" }),
  measured("watch", "total_calories", "1580", { unit: "kcal", kind: "energy" }),
  measured("watch", "resting_heart_rate", "58", { unit: "bpm" }),
  measured("watch", "sleep_asleep", "430", { unit: "min", kind: "duration" }),
  measured("watch", "sleep_awake", "21", { unit: "min", kind: "duration" }),
  measured("watch", "sleep_deep", "80", { unit: "min", kind: "duration" }),
  measured("watch", "sleep_rem", "100", { unit: "min", kind: "duration" }),
  measured("watch", "sleep_light", "250", { unit: "min", kind: "duration" }),
  time("watch", "sleep_start_time", "2026-12-29T22:05:00+00:00"),
  time("watch", "sleep_end_time", "2026-12-30T05:40:00+00:00"),
  time("band", "last_sync_time", sync, { category: "diagnostic", via: "watch" }),
];

/** The companion app of a phone: no keys, and all steps since it was switched on. */
export const phone = (name = "phone", state = "81500"): FixtureEntity[] => [
  measured(name, "steps", state, {
    key: "",
    platform: "mobile_app",
    unit: "steps",
    attributes: { state_class: "total_increasing" },
  }),
  measured(name, "distance", "51234", {
    key: "",
    platform: "mobile_app",
    unit: "m",
    kind: "distance",
  }),
  tracker(name, "home", { type: "gps", device: name, platform: "mobile_app" }),
];

export const scale = (): FixtureEntity[] => [
  measured("scale", "weight", "74.23", { unit: "kg", kind: "weight" }),
  measured("scale", "body_fat", "21", { unit: "%" }),
];

/** Something below the mattress that only knows the parts of a night. */
export const sleepMat = (): FixtureEntity[] => [
  measured("mat", "deep_sleep", "1.5", { unit: "h", kind: "duration" }),
  measured("mat", "light_sleep", "4.5", { unit: "h", kind: "duration" }),
  measured("mat", "rem_sleep", "1.25", { unit: "h", kind: "duration" }),
];

/** What a device can have beside, and what the dashboard takes for a part, a door or a program. */
const BESIDE: Record<string, (device: string) => FixtureEntity> = {
  "what is left of a part": (device) => measured(device, "filter_left", "45", { unit: "%" }),
  "a level in doubt": (device) => measured(device, "filter", "45", { unit: "%" }),
  "a contact in doubt": (device) => ({
    ...{ id: `binary_sensor.${device}_lid`, device, key: "lid", platform: `mystery_${device}` },
    attributes: { device_class: "door" },
  }),
  "a program in doubt": (device) =>
    measured(device, "run", "running", {
      kind: "enum",
      isMeasured: false,
      attributes: { options: ["running", "paused", "finished"] },
    }),
};
/** Each of them alone, two and all together, for a device. */
export const DOUBTS: [string, (device: string) => FixtureEntity[]][] = [
  ...Object.entries(BESIDE).map(([name, of]): (typeof DOUBTS)[number] => [
    name,
    (device) => [of(device)],
  ]),
  [
    "two levels",
    (device) => ["what is left of a part", "a level in doubt"].map((name) => BESIDE[name]!(device)),
  ],
  ["all of them", (device) => Object.values(BESIDE).map((of) => of(device))],
];

export const ADA = person("ada", "home", ["phone"]);
export const BEN = person("ben", "home", ["bens_phone"]);

/** The home as a user sees it, by the name of their person. */
export const seenBy = (hass: HomeAssistant, name: string, isAdmin = false): HomeAssistant => ({
  ...hass,
  user: { id: `user-${name}`, is_admin: isAdmin },
});

export const homeWith = (
  entities: FixtureEntity[],
  { user = "ada", isAdmin = false, language = "en" } = {},
): HomeAssistant => seenBy(topicHass(entities, {}, language), user, isAdmin);

export function discover(
  hass: HomeAssistant,
  topics?: TopicsConfig,
  more: Partial<FullHouseConfig> = {},
): { config: FullHouseConfig; discovery: Discovery } {
  const config: FullHouseConfig = {
    type: "custom:full-house",
    ...(topics && { topics }),
    ...more,
  };
  return { config, discovery: discoveryOf(hass, config, buildHome(hass, config)) };
}

/** The values of some sensors over time, as `[time, value]`. */
export type Values = Record<string, [at: string, value: string | number][]>;

const HOUR = 3_600_000;

/** What Home Assistant answers about them, as its history and as its statistics by the hour. */
export function answersOf(values: Values, now = NOW): NonNullable<HomeAssistant["callWS"]> {
  const pointsOf = (id: string) =>
    (values[id] ?? []).map(([at, value]) => ({ at: Date.parse(at), value }));
  const history = (id: string, start: number): unknown[] => {
    const points = pointsOf(id);
    const before = points.filter(({ at }) => at <= start).at(-1);
    return [
      ...(before ? [{ s: String(before.value), lu: start / 1000 }] : []),
      ...points
        .filter(({ at }) => at > start && at <= now.getTime())
        .map(({ at, value }) => ({ s: String(value), lu: at / 1000 })),
    ];
  };
  const statistics = (id: string, start: number, step: number): unknown[] => {
    const rows = [];
    for (let from = start; from + step <= now.getTime(); from += step) {
      const last = pointsOf(id)
        .filter(({ at }) => at < from + step)
        .at(-1);
      const value = Number(last?.value);
      if (!Number.isFinite(value)) continue;
      const inside = pointsOf(id).filter(({ at }) => at >= from && at < from + step);
      const all = [value, ...inside.map((point) => Number(point.value)).filter(Number.isFinite)];
      const isCounter = id.includes("steps");
      rows.push({
        start: from,
        ...(isCounter ? { state: value } : { min: Math.min(...all), max: Math.max(...all) }),
      });
    }
    return rows;
  };
  return (async (message: Record<string, unknown>) => {
    const start = Date.parse(String(message.start_time));
    const ids = (message.entity_ids ?? message.statistic_ids) as string[];
    const isHistory = message.type === "history/history_during_period";
    const step = message.period === "day" ? 24 * HOUR : HOUR;
    return Object.fromEntries(
      ids.map((id) => [id, isHistory ? history(id, start) : statistics(id, start, step)]),
    );
  }) as NonNullable<HomeAssistant["callWS"]>;
}

/** The steps of a week: nothing after midnight, some at noon and the whole in the evening. */
export const weekOfSteps = (totals = [5200, 8100, 7400, 3900, 9600, 8800]): [string, number][] =>
  totals.flatMap((total, index): [string, number][] => {
    const day = `2026-12-${24 + index}`;
    return [
      [`${day}T00:30:00Z`, 0],
      [`${day}T11:00:00Z`, Math.round(total / 2)],
      [`${day}T20:00:00Z`, total],
    ];
  });

/** A week of the watch in which everything was worn and synchronised until now. */
export const wornWeek = (): Values => ({
  "sensor.watch_steps": [
    ...weekOfSteps(),
    ["2026-12-30T00:30:00Z", 0],
    ["2026-12-30T10:00:00Z", 6240],
  ],
  "sensor.watch_distance": [
    ["2026-12-29T00:30:00Z", 0],
    ["2026-12-29T20:00:00Z", 6.2],
    ["2026-12-30T00:30:00Z", 0],
    ["2026-12-30T10:00:00Z", 4.41],
  ],
  "sensor.watch_floors": [
    ["2026-12-29T00:30:00Z", 0],
    ["2026-12-29T20:00:00Z", 12],
    ["2026-12-30T00:30:00Z", 0],
    ["2026-12-30T10:00:00Z", 9],
  ],
  "sensor.watch_active_calories": [
    ["2026-12-30T00:30:00Z", 0],
    ["2026-12-30T10:00:00Z", 312.4],
  ],
  "sensor.watch_resting_heart_rate": [
    ["2026-12-20T06:00:00Z", 60],
    ["2026-12-25T06:00:00Z", 56],
    ["2026-12-28T06:00:00Z", 61],
    ["2026-12-30T06:00:00Z", 58],
  ],
  "sensor.watch_sleep_asleep": [
    ["2026-12-20T06:00:00Z", 400],
    ["2026-12-28T06:00:00Z", 474],
    ["2026-12-29T06:00:00Z", 390],
    ["2026-12-30T06:00:00Z", 430],
  ],
  "sensor.watch_sleep_end_time": [
    ["2026-12-20T06:00:00Z", "2026-12-20T05:50:00+00:00"],
    ["2026-12-28T06:00:00Z", "2026-12-28T05:50:00+00:00"],
    ["2026-12-29T06:00:00Z", "2026-12-29T05:30:00+00:00"],
    ["2026-12-30T06:00:00Z", "2026-12-30T05:40:00+00:00"],
  ],
});
