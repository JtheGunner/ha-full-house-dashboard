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
import { isOfOneDay } from "../discovery/value-kinds";
import type { TopicsConfig } from "../config";
import type { HomeAssistant } from "../types";
import { measureText, silentText } from "./activity-text";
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
    "are only the last ones, with their time, while the state is %j",
    async (state) => {
      const silent = Object.fromEntries(
        watch()
          .filter(({ id }) => !id.includes("last_sync"))
          .map(({ id }) => [id.replace("sensor.", ""), { state }]),
      );
      const activity = await told(withNow(watch(), silent), { values: wornWeek() });
      expect(activity.today).toMatchObject({
        is: "known",
        isLast: true,
        figures: { steps: 6240, others: [{ value: 4.41 }, { value: 9 }, { value: 312.4 }] },
      });
      expect(activity).not.toHaveProperty("night");
      // The past of this morning still has it.
      expect(activity.pulse).toMatchObject({ value: 58, isMissing: true });
      // Without an answer about the past, and with one that knows nothing of today.
      const asked: [Asked, string | undefined][] = [
        [
          { callWS: vi.fn().mockRejectedValue(new Error("no recorder")) },
          state === "unavailable" ? "missing" : undefined,
        ],
        [{ values: { "sensor.watch_steps": weekOfSteps() } }, "none"],
      ];
      vi.spyOn(console, "warn").mockImplementation(() => undefined);
      for (const [options, is] of asked) {
        forgetActivityPasts();
        const { today } = await told(without(withNow(watch(), silent), "last_sync"), options);
        expect(today?.is).toBe(is);
      }
    },
  );

  it("say since when a service is silent", async () => {
    const entities = withNow(without(watch(), "last_sync"), {
      watch_steps: { state: "unavailable", changed: "2026-12-30T11:00:00Z" },
    });
    const { today } = await told(entities, { values: wornWeek() });
    const stamp = { at: new Date("2026-12-30T10:00:00Z"), isSync: false };
    expect(today).toMatchObject({ is: "known", stamp, figures: { steps: 6240 } });
  });

  it("are still those of this morning when the phone was switched on again", async () => {
    const steps: Values[string] = [
      ["2026-12-28T20:00:00Z", 70_000],
      ["2026-12-29T20:00:00Z", 75_000],
      ["2026-12-30T08:00:00Z", 78_000],
      ["2026-12-30T10:00:00Z", 0],
    ];
    const { today } = await told(phone("phone", "0"), { values: { "sensor.phone_steps": steps } });
    expect(today).toMatchObject({ is: "known", figures: { steps: 3000 } });
  });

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

/** The login of a service expired on Monday at noon, and it is Wednesday. */
describe("what has been missing for longer", () => {
  // Of more than a week ago only the day is known, which begins at 23:00 in UTC.
  type Points = Values[string];
  const OUT = "2026-12-28T11:30:00Z";
  const START = "2026-12-30T11:00:00Z";
  const SITUATIONS = ["unavailable", "unknown"].flatMap((state) =>
    [OUT, START].map((changed) => [state, changed === START ? "after a start" : "", changed]),
  ) as [string, string, string][];
  const gone = (entities: FixtureEntity[], state: string, changed: string): FixtureEntity[] =>
    entities.map((entity) => ({ ...entity, state, changed }));
  const until = (state: string, ...points: Points): Points => [...points, [OUT, state]];
  const steps = (state: string): Points =>
    until(
      state,
      ...weekOfSteps([5200, 8100, 7400, 3900]),
      ["2026-12-28T00:30:00Z", 0],
      ["2026-12-28T10:00:00Z", 3000],
    );
  const LAST = new Date("2026-12-28T10:00:00Z");
  const weekText = ({ week }: Activity): string | undefined =>
    week?.map(({ value }) => value ?? "-").join(" ");
  /** Home Assistant answers one question with this, and the other as usual. */
  const answering = (
    values: Values,
    type: string,
    answer: () => unknown,
  ): HomeAssistant["callWS"] =>
    (async (message: { type: string }) =>
      message.type.startsWith(type) ? answer() : answersOf(values)(message)) as never;
  const fail = (): never => {
    throw new Error("no answer");
  };

  beforeEach(() => void vi.spyOn(console, "warn").mockImplementation(() => undefined));

  it.each(SITUATIONS)(
    "has the date of the last steps and its week while it is %s %s",
    async (state, _, changed) => {
      const values = { "sensor.watch_steps": steps(state) };
      const activity = await told(gone(watch(), state, changed), { values });
      expect(activity).not.toHaveProperty("today");
      expect(activity).not.toHaveProperty("yesterday");
      expect(activity.silent).toContainEqual({ what: "steps", at: LAST });
      expect(weekText(activity)).toBe("5200 8100 7400 3900 3000 - -");
    },
  );

  it.each(SITUATIONS)(
    "has the date also after more than a week while it is %s %s",
    async (state, _, changed) => {
      const values = {
        "sensor.watch_steps": [
          ["2026-12-09T20:00:00Z", 7000],
          ["2026-12-10T20:00:00Z", 8000],
          ["2026-12-11T00:30:00Z", state],
        ] as Points,
      };
      const { silent, week } = await told(gone(watch(), state, changed), { values });
      const last = silent.find(({ what }) => what === "steps");
      expect(last!.at!.toISOString()).toMatch(/^2026-12-09T23/);
      expect(week).toBeUndefined();
    },
  );

  it.each([
    ["an error", fail],
    ["no answer that can be read", () => null],
  ])("is not known to be missing when the history gives %s", async (_, answer) => {
    const values = { "sensor.watch_steps": steps("unavailable") };
    const activity = await told(gone(watch(), "unavailable", START), {
      values,
      callWS: answering(values, "history", answer),
    });
    expect(activity.today).toEqual({ is: "missing" });
    expect(activity.silent).toEqual([]);
  });

  it("has a dash for each day without values once it is back", async () => {
    const back = (...points: Points): Values => ({
      "sensor.watch_steps": [...steps("unavailable"), ...points],
    });
    const entities = (state: string) =>
      withNow(without(watch(), "last_sync"), { watch_steps: { state } });
    const activity = await told(entities("2500"), { values: back([START, 2500]) });
    expect(activity.today).toMatchObject({ is: "known", figures: { steps: 2500 } });
    expect(weekText(activity)).toBe("5200 8100 7400 3900 3000 - 2500");
    // What it still had of Monday is not that of yesterday.
    forgetActivityPasts();
    const late = await told(entities("2500"), {
      values: back(["2026-12-30T00:30:00Z", 3200], ["2026-12-30T06:00:00Z", 20], [START, 2500]),
    });
    expect(weekText(late)).toBe("5200 8100 7400 3900 3000 - 2500");
    // The same value as before is nothing new.
    forgetActivityPasts();
    const same = await told(entities("3000"), { values: back([START, 3000]) });
    expect(same.silent).toContainEqual({ what: "steps", at: LAST });
  });

  it.each(SITUATIONS)("still has its night at the end while it is %s %s", async (state, _, at) => {
    const values = {
      "sensor.watch_sleep_asleep": until(
        state,
        ["2026-12-27T06:00:00Z", 400],
        ["2026-12-28T06:00:00Z", 430],
      ),
    };
    const { silent, night } = await told(gone(watch(), state, at), { values });
    expect(night).toBeUndefined();
    expect(silent).toContainEqual({ what: "sleep", at: new Date("2026-12-28T06:00:00Z") });
  });

  describe("of a pulse or a weight", () => {
    const WEIGHED: Points = [
      ["2026-12-22T06:00:00Z", 75],
      ["2026-12-25T06:00:00Z", 74.23],
    ];
    // A scale alone is none of a person, so it has something else, too.
    const OTHERS = scale().slice(1);
    const weightOf = (values: Points, state: string, changed: string, more: Asked = {}) =>
      told([...gone([scale()[0]!], state, changed), ...OTHERS], {
        values: { "sensor.scale_weight": values },
        ...more,
      }).then(({ weight }) => weight);

    it.each(SITUATIONS)(
      "keeps the last weight with its date while it is %s %s",
      async (...args) => {
        const [state, , changed] = args;
        const weight = await weightOf([...WEIGHED, [OUT, state]], state, changed);
        expect(weight).toMatchObject({ value: 74.23, unit: "kg", isCurrent: false });
        expect(weight!.at).toEqual(new Date("2026-12-25T06:00:00Z"));
        forgetActivityPasts();
        const old = await weightOf(
          [
            ["2026-11-30T06:00:00Z", 75],
            ["2026-12-01T06:00:00Z", 74.23],
            ["2026-12-02T06:00:00Z", state],
          ],
          state,
          changed,
        );
        expect(old).toMatchObject({ value: 74.23 });
        expect(old!.at!.toISOString()).toMatch(/^2026-11-30T23/);
      },
    );

    it("has none while nobody knows the past", async () => {
      const callWS = answering({}, "", fail);
      expect(await weightOf([], "unavailable", OUT, { callWS })).toBeUndefined();
    });

    it("is not of today when a scale comes back with the weight of before", async () => {
      const values: Points = [
        ["2026-11-30T06:00:00Z", 75],
        ["2026-12-01T06:00:00Z", 74.23],
        ["2026-12-02T06:00:00Z", "unavailable"],
        [START, 74.23],
      ];
      const weight = await weightOf(values, "74.23", START);
      expect(weight!.isCurrent).toBe(false);
      expect(weight!.at!.toISOString()).toMatch(/^2026-11-30T23/);
      forgetActivityPasts();
      const other = await weightOf([...values.slice(0, 3), [START, 73]], "73", START);
      expect(other).toMatchObject({ value: 73, isCurrent: true });
    });

    it.each(SITUATIONS)(
      "has the pulse of today or yesterday while it is %s %s",
      async (...args) => {
        const [state, , changed] = args;
        const pulseOf = async (...points: Points) => {
          forgetActivityPasts();
          const entities = withNow(watch(), { watch_resting_heart_rate: { state, changed } });
          const values = { ...wornWeek(), "sensor.watch_resting_heart_rate": points };
          const activity = await told(entities, { values });
          const { pulse } = activity;
          const hass = homeWith(entities);
          return { ...activity, text: pulse && measureText(hass, pulse, NOW) };
        };
        const today = await pulseOf(
          ...([
            ["2026-12-25T06:00:00Z", 60],
            ["2026-12-30T06:00:00Z", 58],
            ["2026-12-30T09:00:00Z", state],
          ] as Points),
        );
        expect(today.pulse).toMatchObject({ value: 58 });
        // Its range would sound as if it were there.
        expect(today.text).toBe("Last new value: today");
        // That the watch is in touch says nothing about its pulse.
        const long = await pulseOf(
          ...([
            ["2026-12-25T06:00:00Z", 60],
            ["2026-12-26T06:00:00Z", 58],
            [OUT, state],
          ] as Points),
        );
        expect(long.pulse).toBeUndefined();
        expect(long.silent).toEqual([{ what: "pulse", at: new Date("2026-12-26T06:00:00Z") }]);
      },
    );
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

  it("leave it to the phone while nothing at all is known of the watch", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const silent = withNow([watch()[0]!], { watch_steps: { state: "unavailable" } });
    const values = { "sensor.phone_steps": both["sensor.phone_steps"]! };
    const { today } = await told([...silent, ...withPhone()], { values });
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
      // It can also be a watch with 9,000 steps today.
      [undefined, 5000, undefined],
    ],
  ] as [string, Points, (number | undefined)[]][])(
    "never takes all steps of a new phone for those of a day after %s",
    async (_, points, expected) => {
      const { entities, values } = ofPhone(...points);
      const { today, week } = await told(entities, { values });
      const steps = expected.at(-1);
      expect(today).toMatchObject(
        steps === undefined ? { is: "unsure" } : { is: "known", figures: { steps } },
      );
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

/** Whether a counter starts every day or went on since a start is only told by its past. */
describe("a counter of which nobody says when it starts", () => {
  type Points = Values[string];
  const EVENING = new Date("2026-12-30T21:00:00Z");
  /** The days from the 23rd to the 30th, the last one today, at a time in UTC. */
  const daily = (time: string, ...values: number[]): Points =>
    values.map((value, index) => [`2026-12-${31 - values.length + index}T${time}:00Z`, value]);
  const merged = (...all: Points[]): Points =>
    all.flat().sort(([a], [b]) => Date.parse(a) - Date.parse(b));
  const EVENINGS = [6000, 8000, 9000, 7000, 9500, 10_000, 6000, 11_000];
  /** A phone tells every few hours; `starts` are the times at which it was switched on. */
  const ofPhone = (base: number, starts: string[] = []): Points => {
    let value = base;
    const points: Points = [];
    for (let day = 23; day <= 30; day++)
      for (const [hour, steps] of [
        ["06:10", 300],
        ["11:00", 2700],
        ["16:00", 2000],
        ["20:00", 1000],
      ] as const) {
        const at = `2026-12-${day}T${hour}:00Z`;
        const last = points.at(-1)?.[0] ?? "";
        for (const start of starts)
          if (start > last && start <= at) {
            points.push([start, 0]);
            value = 0;
          }
        value += steps;
        points.push([at, value]);
      }
    return points;
  };
  const show = async (
    points: Points,
    now = EVENING,
    attributes = {},
    suffix = "",
  ): Promise<string> => {
    forgetActivityPasts();
    const [changed, value] = points.at(-1)!;
    const entities = ["steps", "distance"].map((key) => ({
      ...measured("watch", key, String(value), {
        unit: key === "steps" ? "steps" : "m",
        ...(key === "distance" && { kind: "distance" }),
        key: `${key}${suffix}`,
        attributes,
      }),
      changed,
    }));
    const values = Object.fromEntries(entities.map(({ id }) => [id, points]));
    const activity = await told(entities, { values, now, callWS: answersOf(values, now) });
    const { today, week } = activity;
    const figures = today?.is === "known" ? today.figures : undefined;
    // What else the device counts says the same, or nothing.
    for (const { value: other } of figures?.others ?? []) expect(other).toBe(figures!.steps);
    const before = week?.slice(0, -1).map((day) => day.value ?? "-") ?? ["no week"];
    return `${before.join(" ")} | ${figures?.steps ?? today?.is}`;
  };

  it.each<[string, Points, string]>([
    [
      "one sync every evening, rising and falling",
      daily("20:00", ...EVENINGS),
      "8000 9000 7000 9500 10000 6000 | 11000",
    ],
    [
      "one sync every evening, falling for days",
      daily("20:00", 12_000, 11_000, 9500, 8000, 6500, 5000, 4200, 3600),
      "11000 9500 8000 6500 5000 4200 | 3600",
    ],
    [
      "one sync every evening, alternating",
      daily("20:00", 9000, 3000, 9500, 3500, 9000, 4000, 10_000, 3000),
      "3000 9500 3500 9000 4000 10000 | 3000",
    ],
    // Either could be true on each day: 8,000 steps, or 1,000 since the day before.
    [
      "one sync every evening, only rising",
      daily("20:00", 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10_000),
      "no week | unsure",
    ],
    // One fall can be a start: that day is the same in both readings, the others are not.
    [
      "one sync every evening, rising with one fall to little",
      daily("20:00", 6000, 7000, 8000, 9000, 2000, 3000, 4000, 5000),
      "- - - 2000 - - | unsure",
    ],
    // What came later on those days is not known, and the value can be that of the day before.
    [
      "one sync every morning",
      daily("06:00", 400, 900, 300, 700, 350, 800, 500, 450),
      "no week | unsure",
    ],
    [
      "0 at midnight",
      merged(
        daily("20:00", ...EVENINGS),
        daily("23:05", ...EVENINGS.slice(1).map(() => 0), 0),
      ).filter(([at]) => at < "2026-12-30T21"),
      "8000 9000 7000 9500 10000 6000 | 11000",
    ],
    [
      "0 at midnight and only rising",
      merged(
        daily("20:00", 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10_000),
        daily("23:05", 0, 0, 0, 0, 0, 0, 0, 0),
      ).filter(([at]) => at < "2026-12-30T21"),
      "4000 5000 6000 7000 8000 9000 | 10000",
    ],
    [
      "unknown overnight",
      merged(
        daily("20:00", ...EVENINGS),
        daily("23:05", ...EVENINGS).map(([at]) => [at, "unknown"]),
      ).filter(([at]) => at < "2026-12-30T21"),
      "8000 9000 7000 9500 10000 6000 | 11000",
    ],
    [
      "the evening value again in the morning",
      merged(
        daily("20:00", ...EVENINGS),
        daily("07:00", ...[6000, ...EVENINGS].slice(0, 8)).map(([at, value]) => [
          at,
          Number(value) + 50,
        ]),
      ),
      "8000 9050 7000 9500 10050 6000 | 11000",
    ],
    ["a phone since its start", ofPhone(20_000), "6000 6000 6000 6000 6000 6000 | 6000"],
    [
      "a phone that has counted for months",
      ofPhone(400_000),
      "6000 6000 6000 6000 6000 6000 | 6000",
    ],
    [
      "a phone that was started once in the day",
      ofPhone(20_000, ["2026-12-26T12:00:00Z"]),
      "6000 6000 6000 6000 6000 6000 | 6000",
    ],
    [
      "a phone that was started once in the night",
      ofPhone(20_000, ["2026-12-27T02:30:00Z"]),
      "6000 6000 6000 6000 6000 6000 | 6000",
    ],
    [
      "a phone that was started twice",
      ofPhone(20_000, ["2026-12-26T02:30:00Z", "2026-12-28T12:00:00Z"]),
      "6000 6000 6000 6000 6000 6000 | 6000",
    ],
    ["two days, the second with more", daily("20:00", 6000, 8000), "no week | unsure"],
    ["two days, the second with little", daily("20:00", 8000, 3000), "no week | 3000"],
    ["three days that fall", daily("20:00", 9000, 7000, 5500), "- - - - 9000 7000 | 5500"],
    [
      "three days with 0 at midnight",
      [
        ...daily("20:00", 6000, 8000).map(
          ([at, value]) =>
            [at.replace("-29T", "-28T").replace("-30T", "-29T"), value] as Points[number],
        ),
        ["2026-12-28T23:05:00Z", 0],
        ["2026-12-29T23:05:00Z", 0],
        ["2026-12-30T20:00:00Z", 9000],
      ].sort(([a], [b]) => Date.parse(String(a)) - Date.parse(String(b))) as Points,
      "- - - - 6000 8000 | 9000",
    ],
  ])("says only what is certain with %s", async (_, points, expected) => {
    expect(await show(points)).toBe(expected);
  });

  describe("with a key that says it is of the day", () => {
    const RISING = daily("20:00", 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10_000);
    const keyed = (points: Points, suffix: string, now = EVENING): Promise<string> =>
      show(points, now, {}, suffix);

    it.each<[string, Points, string]>([
      ["only rising", RISING, "4000 5000 6000 7000 8000 9000 | 10000"],
      ["two days, the second with more", daily("20:00", 6000, 8000), "- - - - - 6000 | 8000"],
      // The key does not say of which day a value of the morning is.
      [
        "one sync every morning",
        daily("06:00", 400, 900, 300, 700, 350, 800, 500, 450),
        "no week | unsure",
      ],
      // What was there when the sensor came can be that of yesterday.
      ["the first value of all", daily("20:00", 6000), "no week | unsure"],
      // It went on for days, also through a start of the phone: the key is wrong.
      ["a phone since its start", ofPhone(400_000), "no week | unsure"],
      [
        "a phone that was started once",
        ofPhone(400_000, ["2026-12-28T12:00:00Z"]),
        "no week | unsure",
      ],
    ])("says what is certain with %s", async (_, points, expected) => {
      for (const suffix of ["_today", "_daily"]) expect(await keyed(points, suffix)).toBe(expected);
    });

    it("is still not of today when it came the evening before", async () => {
      const morning = new Date("2026-12-30T08:00:00Z");
      expect(await keyed(RISING.slice(0, -1), "_today", morning)).toBe(
        "4000 5000 6000 7000 8000 9000 | none",
      );
    });

    it("takes only whole words, and none that speak of something else", () => {
      const ofDay = ["activity_steps_today", "daily_distance", "today"];
      const others = [
        "daily_goal",
        "daily_average",
        "steps_yesterday_daily",
        "todays",
        "steps",
        "",
      ];
      expect([...ofDay, ...others].filter(isOfOneDay)).toEqual(ofDay);
    });
  });

  it("is a daily one where its sensor says that it starts at midnight", async () => {
    const rising = daily("20:00", 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10_000);
    const midnight = { last_reset: "2026-12-30T00:00:00+01:00" };
    expect(await show(rising, EVENING, midnight)).toBe("4000 5000 6000 7000 8000 9000 | 10000");
    // That it began once, at some time, says nothing about the days.
    const once = { last_reset: "2026-11-03T09:12:00+01:00" };
    expect(await show(rising, EVENING, once)).toBe("no week | unsure");
  });
});

/** What is said to be of today, and from when the others are, whatever is known of the past. */
describe("what is said about the time", () => {
  const FRIDAY = "2026-12-25T06:00:00Z";
  const all = (hasResting: boolean): FixtureEntity[] => [
    ...without(watch(), hasResting ? "nothing" : "resting"),
    measured("watch", "heart_rate", "64", { unit: "bpm" }),
    measured("watch", "weight", "74.2", { unit: "kg", kind: "weight" }),
  ];
  const isTime = (id: string): boolean => /last_sync|sleep_(start|end)/.test(id);
  /** Each value came at this time, and was another one in the evening before. */
  const since = (entities: FixtureEntity[], at: string): Values =>
    Object.fromEntries(
      entities
        .filter(({ id }) => !isTime(id))
        .map(({ id, state }) => [
          id,
          [
            [new Date(Date.parse(at) - 13 * 3_600_000).toISOString(), Number(state) * 2],
            [at, Number(state)],
          ],
        ]),
    );
  const at = (entities: FixtureEntity[], changed: string): FixtureEntity[] =>
    entities.map((entity) => (isTime(entity.id) ? entity : { ...entity, changed }));
  const plain = (entities: FixtureEntity[]): FixtureEntity[] =>
    entities.filter(({ id }) => !isTime(id));

  const MORNING = "2026-12-30T08:00:00Z";
  const MOVED = "steps distance floors calories";
  const UNKNOWN = "It is not known at the moment from when the values are";
  const OLD = "Last new value: Friday";
  const SITUATIONS = {
    "new and synchronised": { dated: true, changed: MORNING, came: MORNING },
    "new, and no device says so": { dated: false, changed: MORNING, came: MORNING },
    "old, but synchronised today": { dated: true, changed: FRIDAY, came: FRIDAY },
    "old, but synchronised after a start": { dated: true, changed: MORNING, came: FRIDAY },
    "old after a start": { dated: false, changed: MORNING, came: FRIDAY },
    "old, and no device says so": { dated: false, changed: FRIDAY, came: FRIDAY },
  };
  type Situation = keyof typeof SITUATIONS;
  const isLoading = "waits";

  it.each([
    // What is of today; what pulse and weight say; what is said of the night.
    ["new and synchronised", "loading", `${MOVED} night`, isLoading, "today"],
    ["new and synchronised", "refused", `${MOVED} night`, UNKNOWN, "today"],
    ["new and synchronised", "present", `${MOVED} night pulse weight`, "today", "today"],
    ["new, and no device says so", "loading", "", isLoading, isLoading],
    ["new, and no device says so", "refused", "", UNKNOWN, "unknown"],
    ["new, and no device says so", "present", `${MOVED} night pulse weight`, "today", "today"],
    ["old, but synchronised today", "loading", "", OLD, "Friday"],
    ["old, but synchronised today", "refused", "", OLD, "Friday"],
    ["old, but synchronised today", "present", "", OLD, "Friday"],
    // The dates of the device count where nothing says otherwise.
    ["old, but synchronised after a start", "loading", `${MOVED} night`, isLoading, "today"],
    ["old, but synchronised after a start", "refused", `${MOVED} night`, UNKNOWN, "today"],
    ["old, but synchronised after a start", "present", "", OLD, "Friday"],
    ["old after a start", "loading", "", isLoading, isLoading],
    ["old after a start", "refused", "", UNKNOWN, "unknown"],
    ["old after a start", "present", "", OLD, "Friday"],
    ["old, and no device says so", "loading", "", OLD, "Friday"],
    ["old, and no device says so", "refused", "", OLD, "Friday"],
    ["old, and no device says so", "present", "", OLD, "Friday"],
  ] as [Situation, "loading" | "refused" | "present", string, string, string][])(
    "of values that are %s, while the past is %s",
    async (situation, past, ofToday, measures, ofNight) => {
      vi.spyOn(console, "warn").mockImplementation(() => undefined);
      const { dated, changed, came } = SITUATIONS[situation];
      for (const hasResting of [true, false]) {
        forgetActivityPasts();
        const entities = at(dated ? all(hasResting) : plain(all(hasResting)), changed);
        const hass = homeWith([...entities, ADA, BEN]);
        const activity =
          past === "loading"
            ? activityOf(
                hass,
                myDevices(hass, discover(hass, OF_ADA).discovery),
                () => undefined,
                NOW,
              )
            : await told(entities, {
                values: since(entities, came),
                ...(past === "refused" && {
                  callWS: vi.fn().mockRejectedValue(new Error("no recorder")),
                }),
              });
        const { today, night, pulse, weight, silent } = activity;
        const textOf = (measure: typeof pulse): string =>
          measure!.isLoading
            ? isLoading
            : // Of a pulse of today, its range says more.
              measureText(hass, measure!, NOW).replace(/^Between.*/, "today");
        const isToday = (date: Date | undefined): boolean =>
          date?.toISOString().startsWith(TODAY) === true;
        expect(
          [
            ...(today?.is === "known"
              ? ["steps", ...today.figures.others.map(({ kind }) => kind)]
              : []),
            ...(night?.day === TODAY ? ["night"] : []),
            ...(pulse?.isCurrent ? ["pulse"] : []),
            ...(isToday(weight!.at) ? ["weight"] : []),
          ].join(" "),
        ).toBe(ofToday);
        // Without a device that is in touch, an old one is among what is silent.
        const quiet = silent.find(({ what }) => what === "pulse");
        expect(quiet ? silentText(hass, quiet, NOW) : textOf(pulse)).toBe(measures);
        expect(quiet === undefined).toBe(pulse !== undefined);
        expect(textOf(weight)).toBe(measures === "today" ? "Last new value: today" : measures);
        const sleep = silent.find(({ what }) => what === "sleep");
        const said = sleep
          ? sleep.at?.toISOString() === new Date(FRIDAY).toISOString() && "Friday"
          : night
            ? night.day === TODAY
              ? "today"
              : (night.day ?? "unknown")
            : isLoading;
        expect(said).toBe(ofNight);
        if (pulse) expect(pulse.kind).toBe(hasResting ? "resting_pulse" : "pulse");
      }
    },
  );

  it("is the night before when the watch was on its charger, unless something else knows more", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const charging = withNow(watch(), {
      watch_sleep_end_time: { state: "2026-12-29T05:40:00+00:00" },
      watch_sleep_start_time: { state: "2026-12-28T22:05:00+00:00" },
      watch_sleep_asleep: { changed: "2026-12-29T06:00:00Z" },
    });
    const values = {
      ...wornWeek(),
      ...since(sleepMat(), "2026-12-30T06:00:00Z"),
      "sensor.watch_sleep_asleep": [
        ["2026-12-28T06:00:00Z", 474],
        ["2026-12-29T06:00:00Z", 430],
      ] as Values[string],
      "sensor.watch_sleep_end_time": [
        ["2026-12-28T06:00:00Z", "2026-12-28T05:50:00+00:00"],
        ["2026-12-29T06:00:00Z", "2026-12-29T05:40:00+00:00"],
      ] as Values[string],
    };
    expect((await told(charging, { values })).night).toMatchObject({ day: "2026-12-29" });
    for (const entities of [
      [...charging, ...sleepMat()],
      [...sleepMat(), ...charging],
    ]) {
      forgetActivityPasts();
      const { night } = await told(entities, { values });
      expect(night).toMatchObject({ day: TODAY, minutes: 435 });
    }
  });

  it("gives no night the length of an older one", async () => {
    const values: Values = {
      ...wornWeek(),
      "sensor.watch_sleep_asleep": [
        ["2026-12-27T06:00:00Z", 400],
        ["2026-12-28T06:00:00Z", 474],
        ["2026-12-30T06:00:00Z", 430],
      ],
    };
    const { nights } = await told(watch(), { values });
    expect(nights!.slice(-3).map(({ value }) => value)).toEqual([474, undefined, 430]);
  });

  it("is no long time where only two days are known", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const values = since(plain(watch()), FRIDAY);
    const callWS = (async (message: { type: string }) => {
      if (message.type.startsWith("recorder")) throw new Error("no statistics");
      return answersOf(values)(message);
    }) as HomeAssistant["callWS"];
    const activity = await told(plain(watch()), { values, callWS });
    const hass = homeWith([]);
    expect(measureText(hass, activity.pulse!, NOW)).toBe(
      "It is not known at the moment from when the values are",
    );
    expect(activity.night).not.toHaveProperty("day");
    expect(activity.silent).toEqual([{ what: "steps", isUnsure: true }]);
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
