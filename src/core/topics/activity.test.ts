import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  ADA,
  answersOf,
  BEN,
  discover,
  homeWith,
  measured,
  NOW,
  phone,
  scale,
  sleepMat,
  TODAY,
  watch,
  weekOfSteps,
  wornWeek,
  type Values,
} from "../../../test/activity";
import type { FixtureEntity } from "../../../test/fixture";
import type { TopicsConfig } from "../config";
import type { HomeAssistant } from "../types";
import { activityOf, myDevices, withPast, type Activity } from "./activity";
import { askPasts, forgetActivityPasts, onActivityPast, pastOf } from "./activity-store";

beforeEach(forgetActivityPasts);

const OF_ADA: TopicsConfig = {
  owners: {
    watch: "person.ada",
    scale: "person.ada",
    mat: "person.ada",
    phone: "person.ada",
  },
};

interface Asked {
  values?: Values;
  now?: Date;
  hasWeight?: boolean;
  callWS?: HomeAssistant["callWS"];
}

/** What the page says once Home Assistant has answered. */
async function told(
  entities: FixtureEntity[],
  { values = {}, now = NOW, hasWeight = true, callWS = answersOf(values) }: Asked = {},
): Promise<Activity> {
  const hass = { ...homeWith([...entities, ADA, BEN]), callWS };
  const devices = myDevices(hass, discover(hass, OF_ADA).discovery);
  const answered = new Promise<void>((resolve) => {
    const stop = onActivityPast(() => {
      stop();
      resolve();
    });
  });
  askPasts(hass, withPast(devices), now);
  if (withPast(devices).length > 0) await answered;
  return activityOf(hass, devices, (id) => pastOf(hass, id, now), now, { hasWeight });
}

/** The state that a sensor has now. */
const withNow = (
  entities: FixtureEntity[],
  states: Record<string, Partial<FixtureEntity>>,
): FixtureEntity[] =>
  entities.map((entity) => ({ ...entity, ...states[entity.id.replace("sensor.", "")] }));
const without = (entities: FixtureEntity[], part: string): FixtureEntity[] =>
  entities.filter(({ id }) => !id.includes(part));

describe("a watch that is worn", () => {
  it("tells of today, the week, the last night and the pulse", async () => {
    const activity = await told(watch(), { values: wornWeek() });
    expect(activity.today).toMatchObject({
      is: "known",
      figures: {
        day: TODAY,
        steps: 6240,
        others: [
          { kind: "distance", value: 4.41, unit: "km" },
          { kind: "floors", value: 9 },
          { kind: "calories", value: 312.4, unit: "kcal" },
        ],
      },
      stamp: {
        at: new Date("2026-12-30T11:50:00Z"),
        isSync: true,
        by: "sensor.band_last_sync_time",
      },
    });
    expect(activity.yesterday).toBeUndefined();
    expect(activity.week!.map(({ value }) => value)).toEqual([
      5200, 8100, 7400, 3900, 9600, 8800, 6240,
    ]);
    expect(activity.night).toMatchObject({ day: TODAY, minutes: 430 });
    expect(activity.night!.parts.map(({ kind }) => kind)).toEqual([
      "deep",
      "rem",
      "light",
      "awake",
    ]);
    expect(activity.nights!.map(({ value }) => value)).toEqual([
      undefined,
      undefined,
      undefined,
      undefined,
      474,
      390,
      430,
    ]);
    expect(activity.pulse).toMatchObject({ value: 58, isCurrent: true, range: [56, 61] });
    expect(activity.silent).toEqual([]);
  });

  it("knows the day at home and not that of the browser", async () => {
    // 23:30 in London, but already the next day in Zurich.
    const now = new Date("2026-12-30T23:30:00Z");
    const activity = await told(watch(), { values: wornWeek(), now });
    expect(activity.today!.is).toBe("none");
    expect(activity.yesterday).toMatchObject({ day: TODAY, steps: 6240 });
  });
});

describe("values that are not of today", () => {
  const LAST_NIGHT = "2026-12-29T21:15:00+00:00";

  it("are those of yesterday when the watch was synchronised then, although the state is new", async () => {
    // Home Assistant started this morning, which renewed both times.
    const values = { "sensor.watch_steps": weekOfSteps() };
    const entities = withNow(watch(LAST_NIGHT), { watch_steps: { state: "8800" } });
    const activity = await told(entities, { values });
    expect(activity.today).toMatchObject({
      is: "none",
      stamp: { at: new Date(LAST_NIGHT), isSync: true },
    });
    expect(activity.yesterday).toMatchObject({ day: "2026-12-29", steps: 8800 });
    expect(activity.week!.at(-1)).toEqual({ day: TODAY });
    expect(activity.pulse!.isCurrent).toBe(false);
  });

  it("are told by the past where no device says when it was synchronised", async () => {
    const values = { "sensor.watch_steps": weekOfSteps() };
    const entities = withNow(without(watch(), "last_sync"), { watch_steps: { state: "8800" } });
    const activity = await told(entities, { values });
    expect(activity.today).toMatchObject({
      is: "none",
      stamp: { at: new Date("2026-12-29T20:00:00Z"), isSync: false },
    });
    expect(activity.yesterday!.steps).toBe(8800);
  });

  it("are silent after two days, with the date of the last one", async () => {
    const values = { "sensor.watch_steps": weekOfSteps([5200, 8100]) };
    const entities = withNow(without(watch("2026-12-25T21:00:00+00:00"), "sleep"), {
      watch_steps: { state: "8100" },
    });
    const activity = await told(entities, { values });
    expect(activity).not.toHaveProperty("today");
    expect(activity).not.toHaveProperty("yesterday");
    expect(activity.silent[0]).toEqual({ what: "steps", at: new Date("2026-12-25T21:00:00Z") });
    expect(activity).not.toHaveProperty("pulse");
  });

  it.each(["unknown", "unavailable", "", "many"])(
    "are none while the state is %j",
    async (state) => {
      const silent = Object.fromEntries(
        watch()
          .filter(({ id }) => !id.includes("last_sync"))
          .map(({ id }) => [id.replace("sensor.", ""), { state }]),
      );
      const activity = await told(withNow(watch(), silent), { values: wornWeek() });
      expect(activity.today!.is).toBe("none");
      expect(activity).not.toHaveProperty("night");
      expect(activity).not.toHaveProperty("pulse");
    },
  );

  it("are no steps where nothing was counted yet", async () => {
    const values = {
      "sensor.watch_steps": [...weekOfSteps(), ["2026-12-30T00:30:00Z", 0]] as Values[string],
    };
    const entities = withNow(without(watch(), "last_sync"), { watch_steps: { state: "0" } });
    const activity = await told(entities, { values });
    expect(activity.today!.is).toBe("none");
    expect(activity.yesterday!.steps).toBe(8800);
  });

  it("leave out what another sensor of the device no longer tells", async () => {
    const entities = withNow(watch(), { watch_distance: { state: "unavailable" } });
    const { today } = await told(entities, { values: wornWeek() });
    expect(today).toMatchObject({
      figures: { others: [{ kind: "floors" }, { kind: "calories" }] },
    });
  });

  it("are no night of today when the last one ended yesterday or earlier", async () => {
    const old = withNow(watch(), {
      watch_sleep_end_time: { state: "2026-09-21T05:40:00+00:00" },
      watch_sleep_start_time: { state: "2026-09-20T22:05:00+00:00" },
    });
    const activity = await told(old, { values: wornWeek() });
    expect(activity).not.toHaveProperty("night");
    expect(activity.silent).toEqual([{ what: "sleep", at: new Date("2026-09-21T05:40:00Z") }]);
  });

  it("are no parts of this night when they do not add up", async () => {
    const entities = withNow(watch(), { watch_sleep_deep: { state: "180" } });
    const { night } = await told(entities, { values: wornWeek() });
    expect(night).toMatchObject({ minutes: 430, parts: [] });
  });

  it("are no current pulse when it has been the same for days", async () => {
    const values = {
      ...wornWeek(),
      "sensor.watch_resting_heart_rate": [
        ["2026-12-20T06:00:00Z", 60],
        ["2026-12-25T06:00:00Z", 58],
      ] as Values[string],
    };
    const { pulse } = await told(watch(), { values });
    expect(pulse).toMatchObject({ isCurrent: false, at: new Date("2026-12-25T06:00:00Z") });
  });
});

describe("a Home Assistant that says nothing of the past", () => {
  const failing = vi.fn().mockRejectedValue(new Error("no recorder"));
  beforeEach(() => void vi.spyOn(console, "warn").mockImplementation(() => undefined));

  it("leaves out the week and not the page", async () => {
    const activity = await told(watch(), { callWS: failing });
    expect(activity.today).toMatchObject({ is: "known", figures: { steps: 6240 } });
    expect(activity).not.toHaveProperty("week");
    expect(activity).not.toHaveProperty("nights");
    expect(activity.night).toMatchObject({ minutes: 430 });
  });

  it("gives no number whose age nobody knows", async () => {
    const entities = without(watch(), "last_sync");
    const activity = await told(entities, { callWS: failing });
    expect(activity.today).toEqual({ is: "unsure" });
    expect(activity.pulse).toMatchObject({ isCurrent: false });
  });

  it("is waited for without a number", () => {
    const hass = homeWith([...without(watch(), "last_sync"), ADA, BEN]);
    const devices = myDevices(hass, discover(hass, OF_ADA).discovery);
    const activity = activityOf(hass, devices, () => undefined, NOW);
    expect(activity.today).toEqual({ is: "loading" });
    expect(activity.pulse!.isLoading).toBe(true);
    expect(activity.isLoading).toBe(true);
  });
});

describe("a watch and a phone", () => {
  const since = (start: number): [string, number][] =>
    weekOfSteps().reduce<{ all: [string, number][]; base: number; last: number }>(
      ({ all, base, last }, [at, value]) => {
        const next = value === 0 ? base + last : base;
        return { all: [...all, [at, next + value]], base: next, last: value };
      },
      { all: [], base: start, last: 0 },
    ).all;
  const ofPhone = since(40_000);
  const reached = ofPhone.at(-1)![1];
  const both: Values = {
    ...wornWeek(),
    "sensor.phone_steps": [...ofPhone, ["2026-12-30T10:00:00Z", reached + 5000]],
  };
  const withPhone = (): FixtureEntity[] => phone("phone", String(reached + 5000));

  it("are shown once and never added, the watch before the phone", async () => {
    for (const entities of [
      [...watch(), ...withPhone()],
      [...withPhone(), ...watch()],
    ]) {
      forgetActivityPasts();
      const { today, week } = await told(entities, { values: both });
      expect(today).toMatchObject({ figures: { steps: 6240 }, stamp: { isSync: true } });
      expect(week!.at(-2)!.value).toBe(8800);
    }
  });

  it("leave it to the phone once the watch fell silent", async () => {
    const old = withNow(watch("2026-12-20T10:00:00+00:00"), {
      watch_steps: { state: "4000", changed: "2026-12-20T10:00:00Z" },
    });
    const values = {
      ...both,
      "sensor.watch_steps": [["2026-12-20T10:00:00Z", 4000]] as Values[string],
    };
    const { today } = await told([...old, ...withPhone()], { values });
    expect(today).toMatchObject({ is: "known", figures: { steps: 5000 } });
  });

  it("have the steps of a day, where a phone counts since it was switched on", async () => {
    const { today, week } = await told(withPhone(), { values: both });
    expect(today).toMatchObject({ figures: { steps: 5000 } });
    expect(week!.slice(1).map(({ value }) => value)).toEqual([8100, 7400, 3900, 9600, 8800, 5000]);
  });
});

describe("a counter of which little is known", () => {
  type Points = Values[string];
  const withoutStatistics = (values: Values): HomeAssistant["callWS"] =>
    (async (message: { type: string }) => {
      if (message.type.startsWith("recorder")) throw new Error("no statistics");
      return answersOf(values)(message);
    }) as HomeAssistant["callWS"];
  const ofPhone = (...points: Points) => ({
    entities: withNow(phone("phone", String(points.at(-1)![1])), {
      phone_steps: { state: String(points.at(-1)![1]), changed: points.at(-1)![0] },
      phone_distance: { state: "unavailable" },
    }),
    values: { "sensor.phone_steps": points },
  });
  const newWatch = (...points: Points) => ({
    entities: withNow(without(watch(), "last_sync"), {
      watch_steps: { state: String(points.at(-1)![1]), changed: points.at(-1)![0] },
    }),
    values: { "sensor.watch_steps": points },
  });
  const NOON = "2026-12-30T10:00:00Z";

  beforeEach(() => void vi.spyOn(console, "warn").mockImplementation(() => undefined));

  it("gives the steps of a phone since midnight also without the statistics", async () => {
    const { entities, values } = ofPhone(
      ["2026-12-27T20:00:00Z", 70_000],
      ["2026-12-29T20:00:00Z", 75_000],
      [NOON, 81_500],
    );
    const activity = await told(entities, { values, callWS: withoutStatistics(values) });
    expect(activity.today).toMatchObject({ is: "known", figures: { steps: 6500 } });
    expect(activity).not.toHaveProperty("week");
  });

  it.each([
    [
      "two days",
      [
        ["2026-12-29T20:00:00Z", 75_000],
        [NOON, 81_500],
      ],
      [undefined, undefined, 6500],
    ],
    [
      "three days",
      [
        ["2026-12-28T20:00:00Z", 70_000],
        ["2026-12-29T20:00:00Z", 75_000],
        [NOON, 81_500],
      ],
      [undefined, 5000, 6500],
    ],
    [
      "three days and a start in between",
      [
        ["2026-12-28T20:00:00Z", 70_000],
        ["2026-12-29T09:00:00Z", 0],
        ["2026-12-29T20:00:00Z", 5000],
        [NOON, 9000],
      ],
      [undefined, 5000, 4000],
    ],
  ] as [string, Points, (number | undefined)[]][])(
    "never takes all steps of a new phone for those of a day after %s",
    async (_, points, expected) => {
      const { entities, values } = ofPhone(...points);
      const { today, week } = await told(entities, { values });
      expect(today).toMatchObject({ is: "known", figures: { steps: expected.at(-1) } });
      const days = week?.slice(-3).map(({ value }) => value);
      expect(days ?? [undefined, undefined, expected.at(-1)]).toEqual(expected);
    },
  );

  it("gives no number on the first day of all, unless the device was synchronised", async () => {
    const first: Points = [
      ["2026-12-30T08:00:00Z", 75_000],
      [NOON, 75_400],
    ];
    const ofAll = ofPhone(...first);
    const activity = await told(ofAll.entities, { values: ofAll.values });
    expect(activity.today).toEqual({ is: "unsure" });
    expect(activity).not.toHaveProperty("week");
    const values = { ...wornWeek(), "sensor.watch_steps": [[NOON, 6240]] as Points };
    forgetActivityPasts();
    const { today } = await told(watch(), { values });
    expect(today).toMatchObject({ is: "known", figures: { steps: 6240 } });
  });

  it("knows the day of a new watch once it began from zero", async () => {
    const { entities, values } = newWatch(
      ["2026-12-29T10:00:00Z", 2000],
      ["2026-12-29T20:00:00Z", 8000],
      ["2026-12-30T00:30:00Z", 0],
      [NOON, 6240],
    );
    const { today } = await told(entities, { values });
    expect(today).toMatchObject({ is: "known", figures: { steps: 6240 } });
  });

  it("does not give what came in several days to the last one", async () => {
    const { entities, values } = ofPhone(["2026-12-26T20:00:00Z", 50_000], [NOON, 62_000]);
    expect((await told(entities, { values })).today).toEqual({ is: "unsure" });
  });

  it("gives no total of a phone for yesterday while nobody knows the past", async () => {
    const { entities } = ofPhone(["2026-12-29T20:00:00Z", 81_500]);
    const callWS = vi.fn().mockRejectedValue(new Error("no recorder"));
    const activity = await told(entities, { callWS });
    expect(activity).not.toHaveProperty("yesterday");
  });

  it("follows every step, also with a large total", async () => {
    const start = ofPhone(["2026-12-28T20:00:00Z", 200_000], ["2026-12-29T20:00:00Z", 205_000]);
    const entities = withNow(start.entities, { phone_steps: { state: "205090", changed: NOON } });
    const { today } = await told(entities, { values: start.values });
    expect(today).toMatchObject({ is: "known", figures: { steps: 90 } });
  });
});

describe("a scale", () => {
  const WEIGHED: Values = {
    "sensor.scale_weight": [
      ["2026-12-01T06:00:00Z", 75],
      ["2026-12-28T06:00:00Z", 74.23],
    ],
  };

  it("tells the last weight with its day, and nothing else", async () => {
    const activity = await told(scale(), { values: WEIGHED });
    expect(activity.weight).toMatchObject({ value: 74.23, unit: "kg", isCurrent: false });
    expect(activity.weight!.at).toEqual(new Date("2026-12-28T06:00:00Z"));
    expect(Object.keys(activity).sort()).toEqual(["isLoading", "silent", "weight"]);
  });

  it("is found again weeks later in the statistics of the days", async () => {
    const { weight } = await told(scale(), {
      values: {
        "sensor.scale_weight": [
          ["2026-11-02T06:00:00Z", 75],
          ["2026-11-20T06:00:00Z", 74.23],
        ],
      },
    });
    expect(weight!.at!.toISOString().slice(0, 10)).toMatch(/2026-11-(19|20)/);
  });

  it("is left out on request", async () => {
    expect(await told(scale(), { values: WEIGHED, hasWeight: false })).not.toHaveProperty("weight");
  });
});

describe("a sleep tracker", () => {
  it("tells a night by its parts", async () => {
    const at = (value: number, before: number): Values[string] => [
      ["2026-12-29T06:00:00Z", before],
      ["2026-12-30T06:00:00Z", value],
    ];
    const activity = await told(sleepMat(), {
      values: {
        "sensor.mat_deep_sleep": at(1.5, 1),
        "sensor.mat_light_sleep": at(4.5, 4),
        "sensor.mat_rem_sleep": at(1.25, 1),
      },
    });
    expect(activity.night).toMatchObject({ day: TODAY, minutes: 435 });
    expect(activity.night).not.toHaveProperty("start");
    expect(activity.nights!.slice(-2).map(({ value }) => value)).toEqual([360, 435]);
  });

  it("does not add what one part no longer tells", async () => {
    const entities = withNow(sleepMat(), { mat_deep_sleep: { state: "unavailable" } });
    expect(await told(entities)).not.toHaveProperty("night");
  });
});

it("never takes the energy of a whole day for that of moving", async () => {
  const entities = without(watch(), "active_calories");
  const { today } = await told(entities, { values: wornWeek() });
  expect(today).toMatchObject({ figures: { others: [{ kind: "distance" }, { kind: "floors" }] } });
});

it("is not misled by a date in the future", async () => {
  const entities = withNow(watch("2027-06-01T00:00:00+00:00"), {
    watch_steps: { state: "8800", changed: "2026-12-29T20:00:00Z" },
  });
  const activity = await told(entities, { values: { "sensor.watch_steps": weekOfSteps() } });
  expect(activity.today!.is).toBe("none");
});

it("takes a goal for no value", async () => {
  const goal = measured("watch", "steps_goal", "10000", { unit: "steps" });
  const { today } = await told([goal, ...watch()], { values: wornWeek() });
  expect(today).toMatchObject({ figures: { steps: 6240 } });
});
