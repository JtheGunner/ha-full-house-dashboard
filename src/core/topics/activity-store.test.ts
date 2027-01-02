import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { answersOf, homeWith, NOW, watch, wornWeek } from "../../../test/activity";
import { limit } from "../../../test/speed";
import type { HomeAssistant } from "../types";
import { askPasts, forgetActivityPasts, pastOf } from "./activity-store";
import { dailyTotals, pastOfHistory, pastOfStatistics, type Past } from "./past-values";

const STEPS = "sensor.watch_steps";
const HOUR = 3_600_000;

describe("the past of the sensors", () => {
  const answers = answersOf(wornWeek());
  const callWS = vi.fn(answers);
  const hass: HomeAssistant = { ...homeWith(watch()), callWS: callWS as HomeAssistant["callWS"] };
  const settled = () => vi.advanceTimersByTimeAsync(0);

  beforeEach(() => {
    vi.useFakeTimers({ now: NOW });
    callWS.mockClear().mockImplementation(answers);
    forgetActivityPasts();
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("is asked for once for all cards, and again after an hour", async () => {
    askPasts(hass, [STEPS]);
    askPasts(hass, [STEPS]);
    expect(pastOf(hass, STEPS, NOW)).toBeUndefined();
    await settled();
    askPasts(hass, [STEPS]);
    // The statistics and the history of the last two days.
    expect(callWS).toHaveBeenCalledTimes(2);
    expect(pastOf(hass, STEPS, NOW)).toMatchObject({ isWhole: true });
    await vi.advanceTimersByTimeAsync(HOUR);
    askPasts(hass, [STEPS]);
    expect(callWS).toHaveBeenCalledTimes(4);
  });

  it("asks nothing for nobody", () => {
    askPasts(hass, []);
    expect(callWS).not.toHaveBeenCalled();
  });

  it("is not that of another user", async () => {
    askPasts(hass, [STEPS]);
    await settled();
    const other = { ...hass, user: { id: "user-ben", is_admin: true } };
    expect(pastOf(other, STEPS, NOW)).toBeUndefined();
  });

  it("says nothing of a new day at home", async () => {
    askPasts(hass, [STEPS]);
    await settled();
    expect(pastOf(hass, STEPS, new Date("2026-12-30T22:59:00Z"))).toBeDefined();
    const midnight = new Date("2026-12-30T23:00:00Z");
    expect(pastOf(hass, STEPS, midnight)).toBeUndefined();
    askPasts(hass, [STEPS], midnight);
    expect(callWS).toHaveBeenCalledTimes(4);
  });

  it("is missing after an error, and is asked for again a little later", async () => {
    callWS.mockRejectedValue(new Error("broken"));
    askPasts(hass, [STEPS]);
    await settled();
    expect(pastOf(hass, STEPS, NOW)).toEqual({ isWhole: false });
    askPasts(hass, [STEPS]);
    expect(callWS).toHaveBeenCalledTimes(2);
    callWS.mockImplementation(answers);
    await vi.advanceTimersByTimeAsync(5 * 60_000);
    askPasts(hass, [STEPS]);
    await settled();
    expect(pastOf(hass, STEPS, NOW)).toMatchObject({ isWhole: true });
  });

  it("is asked for again after an hour where there is none, and not every five minutes", async () => {
    callWS.mockResolvedValue({} as never);
    askPasts(hass, [STEPS]);
    await settled();
    const { length } = callWS.mock.calls;
    expect(pastOf(hass, STEPS, NOW)).toEqual({ isWhole: false });
    await vi.advanceTimersByTimeAsync(HOUR - 60_000);
    askPasts(hass, [STEPS]);
    expect(callWS).toHaveBeenCalledTimes(length);
    await vi.advanceTimersByTimeAsync(60_000);
    askPasts(hass, [STEPS]);
    expect(callWS.mock.calls.length).toBeGreaterThan(length);
  });

  it.each(["history", "recorder"])(
    "is asked for again after five minutes where only %s fails",
    async (part) => {
      callWS.mockImplementation((async (message: { type: string }) => {
        if (message.type.startsWith(part)) throw new Error("broken");
        return {};
      }) as typeof answers);
      askPasts(hass, [STEPS]);
      await settled();
      const { length } = callWS.mock.calls;
      await vi.advanceTimersByTimeAsync(5 * 60_000);
      askPasts(hass, [STEPS]);
      expect(callWS.mock.calls.length).toBeGreaterThan(length);
    },
  );

  it("is not whole without the statistics", async () => {
    callWS.mockImplementation((async (message: { type: string }) => {
      if (message.type.startsWith("recorder")) throw new Error("no statistics");
      return answers(message);
    }) as typeof answers);
    askPasts(hass, [STEPS]);
    await settled();
    const known = pastOf(hass, STEPS, NOW)!;
    expect(known.isWhole).toBe(false);
    expect(known.past!.points.at(-1)!.value).toBe(6240);
  });

  it.each([undefined, null, [], "no", { [STEPS]: "no" }, { [STEPS]: [null, {}, { s: {} }] }])(
    "is missing after the answer %j",
    async (answer) => {
      callWS.mockResolvedValue(answer as never);
      askPasts(hass, [STEPS]);
      await settled();
      expect(pastOf(hass, STEPS, NOW)).toEqual({ isWhole: false });
    },
  );
});

describe("the totals of a day", () => {
  const hass = homeWith([]);
  const START = Date.parse("2026-12-22T23:00:00Z");
  const past = (...points: [string, number][]): Past => ({
    start: START,
    points: points.map(([at, value]) => ({ at: Date.parse(at), value })),
  });
  const totals = (...points: [string, number][]) =>
    Object.fromEntries(dailyTotals(hass, past(...points)).days);

  it("are the highest value and not what is left of the day before", () => {
    expect(
      totals(
        ["2026-12-27T23:10:00Z", 0],
        ["2026-12-28T20:00:00Z", 8000],
        // Ten past midnight in Zurich, and then from zero.
        ["2026-12-28T23:10:00Z", 8100],
        ["2026-12-29T05:00:00Z", 20],
        ["2026-12-29T18:00:00Z", 3000],
      ),
    ).toEqual({ "2026-12-28": 8100, "2026-12-29": 3000 });
  });

  it("are what was added to a counter that only goes on", () => {
    const at = (day: number, value: number): [string, number] => [
      `2026-12-${day}T12:00:00Z`,
      value,
    ];
    const since = [0, 500, 1500, 1600, 3600];
    expect(totals(...since.map((added, index) => at(24 + index, 200_000 + added)))).toEqual({
      "2026-12-25": 500,
      "2026-12-26": 1000,
      "2026-12-27": 100,
      "2026-12-28": 2000,
    });
  });

  it("are whole although every hour around midnight had several values", () => {
    const hour = (at: string, min: number, max: number) => ({
      ...{ start: Date.parse(at), state: null },
      ...{ min, max },
    });
    const week = [5000, 7000].flatMap((total, index) => {
      const [before, day] = [`2026-12-${26 + index}`, `2026-12-${27 + index}`];
      return [
        // From midnight to one in Zurich: what was left, then zero, then the first steps.
        hour(`${before}T23:00:00Z`, 0, index === 0 ? 4000 : 5000),
        hour(`${day}T00:00:00Z`, 300, 300),
        hour(`${day}T21:00:00Z`, 300, total - 100),
        hour(`${day}T22:00:00Z`, total - 100, total),
      ];
    });
    const read = pastOfStatistics(
      hass,
      [hour("2026-12-26T22:00:00Z", 4000, 4000), ...week, hour("2026-12-28T23:00:00Z", 0, 7000)],
      START,
    );
    const { days } = dailyTotals(hass, read);
    expect([days.get("2026-12-27"), days.get("2026-12-28")]).toEqual([5000, 7000]);
  });

  it("do not count a value that was there before anybody looked", () => {
    const old: Past = { start: START, points: [{ at: START, value: 9000 }] };
    expect(dailyTotals(hass, old).days.size).toBe(0);
  });

  describe.each([
    ["Asia/Kolkata", "18:00", "19:00"],
    ["Asia/Kathmandu", "18:00", "19:00"],
    // Full hours: no row runs across midnight.
    ["Europe/Zurich", "22:00", "23:00"],
  ])("by the hour in %s", (time_zone, lastHour, nextHour) => {
    const home: HomeAssistant = {
      ...hass,
      config: { ...hass.config, time_zone } as HomeAssistant["config"],
    };
    const isAcross = lastHour === "18:00";
    const row = (day: number, time: string, state: number) => ({
      start: Date.parse(`2026-12-${day}T${time}:00Z`),
      state,
    });
    const daysFrom = (rows: unknown[]) => {
      const { days, unclear } = dailyTotals(home, pastOfStatistics(home, rows, START));
      return { days: Object.fromEntries(days), unclear: [...unclear] };
    };
    /** At the end of the hour around midnight it is 20 already, or right before midnight the total. */
    const night = (day: number, total: number) => [
      row(day, "12:00", total),
      row(day, lastHour, isAcross ? 20 : total),
      row(day, nextHour, isAcross ? 60 : 20),
    ];

    it("keep the total of a day on it, whether or not the counter is known to restart", () => {
      const known = [
        ...[row(24, "12:00", 5000), row(24, lastHour, isAcross ? 0 : 5000), row(24, nextHour, 0)],
        ...[...night(25, 6000), ...night(26, 7000), ...night(27, 8800), row(28, "10:00", 900)],
      ];
      expect(daysFrom(known).days).toMatchObject({
        ...{ "2026-12-25": 6000, "2026-12-26": 7000, "2026-12-27": 8800, "2026-12-28": 900 },
      });
      const isNew = [
        ...[row(26, "12:00", 0), row(27, "06:00", 4000), ...night(27, 8800)],
        row(28, "10:00", 900),
      ];
      expect(daysFrom(isNew).days).toEqual({ "2026-12-27": 8800, "2026-12-28": 900 });
    });

    it("give what arrives after midnight to the day before, until the counter falls", () => {
      const late = (day: number, total: number) => [
        row(day, "12:00", total - 100),
        row(day, lastHour, total),
        row(day, nextHour, total),
        row(day, "23:30", 10),
      ];
      const { days } = daysFrom([...late(25, 6000), ...late(26, 7000), ...late(27, 8800)]);
      expect(days).toMatchObject({ "2026-12-26": 7000, "2026-12-27": 8800 });
    });

    it("say nothing about a day when nobody knows what was before the night", () => {
      const { days, unclear } = daysFrom([row(27, lastHour, 8800), row(28, "10:00", 9000)]);
      expect(Object.keys(days)).not.toContain("2026-12-26");
      expect(days["2026-12-27"]).toBeUndefined();
      // 9,000 steps of today, or 200 that came since the evening.
      expect(unclear.sort()).toEqual(isAcross ? ["2026-12-28"] : ["2026-12-27", "2026-12-28"]);
    });
  });

  it.each([
    ["back", "2026-10-2", 4, 22, 23],
    ["forward", "2026-03-2", 8, 23, 22],
  ])(
    "stay on their day in the night in which the clocks go %s",
    (_, month, saturday, first, second) => {
      // Midnight before the change, and the one after it, in UTC.
      const row = (day: number, hour: number, state: number) => ({
        start: Date.parse(`${month}${day}T00:00:00Z`) + hour * HOUR,
        state,
      });
      const start = Date.parse(`${month}${saturday - 2}T00:00:00Z`);
      const rows = [
        ...[row(saturday - 1, 12, 5000), row(saturday - 1, first, 0)],
        ...[row(saturday, 12, 8000), row(saturday, first - 1, 8800), row(saturday, first, 20)],
        ...[
          row(saturday, 25, 30),
          row(saturday + 1, 12, 4000),
          row(saturday + 1, second - 1, 4100),
        ],
        row(saturday + 1, second, 15),
      ];
      const { days } = dailyTotals(hass, pastOfStatistics(hass, rows, start));
      expect([days.get(`${month}${saturday}`), days.get(`${month}${saturday + 1}`)]).toEqual([
        8800, 4100,
      ]);
    },
  );

  it("take a small step down for a correction and not for a new start", () => {
    const begin: [string, number][] = [
      ["2026-12-27T20:00:00Z", 0],
      ["2026-12-28T10:00:00Z", 4000],
    ];
    expect(totals(...begin, ["2026-12-28T11:00:00Z", 3990])).toEqual({ "2026-12-28": 3990 });
    expect(
      totals(...begin, ["2026-12-28T11:00:00Z", 3990], ["2026-12-28T12:00:00Z", 4100]),
    ).toEqual({ "2026-12-28": 4100 });
    // A phone that was switched off and on.
    expect(
      totals(
        ["2026-12-27T20:00:00Z", 200_000],
        ["2026-12-28T10:00:00Z", 204_000],
        ["2026-12-28T11:00:00Z", 50],
      ),
    ).toEqual({ "2026-12-28": 4050 });
    // Of a watch, 4,000 can also be what it sent late of yesterday.
    expect(totals(...begin, ["2026-12-28T11:00:00Z", 50])).toEqual({});
  });

  it("do not take corrections at night for a counter that starts every day", () => {
    const at = (day: number, hour: string, value: number): [string, number] => [
      `2026-12-${day}T${hour}:00:00Z`,
      value,
    ];
    expect(
      totals(
        ...[at(24, "12", 50_000), at(25, "08", 49_990), at(25, "12", 53_990)],
        ...[at(26, "08", 53_980), at(26, "12", 55_980)],
      ),
    ).toEqual({ "2026-12-25": 3990, "2026-12-26": 1990 });
  });

  it("are unknown where the first value of a day is lower, but not small", () => {
    const { days, unclear } = dailyTotals(
      hass,
      past(
        ["2026-12-27T08:00:00Z", 0],
        ["2026-12-27T20:00:00Z", 5000],
        ["2026-12-28T08:00:00Z", 3000],
        ["2026-12-28T20:00:00Z", 8000],
      ),
    );
    expect(Object.fromEntries(days)).toEqual({ "2026-12-27": 5000 });
    expect([...unclear]).toEqual(["2026-12-28"]);
  });

  it("read a week of many values without a delay", () => {
    const rows = Array.from({ length: 10_000 }, (_, index) => ({
      s: String(index % 1400),
      lu: START / 1000 + index * 60,
    }));
    const times = Array.from({ length: 5 }, () => {
      const start = performance.now();
      dailyTotals(hass, pastOfHistory(rows, START));
      return performance.now() - start;
    });
    // The fastest, because a busy computer only ever adds time.
    expect(Math.min(...times)).toBeLessThan(limit(300));
  });
});

describe("the values of the past", () => {
  it("count another time as another value", () => {
    const rows = ["2026-12-28T05:50:00+00:00", "2026-12-29T05:30:00+00:00"].map((s, index) => ({
      s,
      lu: index + 1,
    }));
    expect(pastOfHistory(rows, 0).points).toHaveLength(2);
  });

  it("keep every step apart, but not what differs only by its unit", () => {
    const rows = (...values: number[]) =>
      values.map((s, index) => ({ s: String(s), lu: index + 1 }));
    expect(pastOfHistory(rows(200_000, 200_090), 0).points).toHaveLength(2);
    expect(pastOfHistory(rows(74.2, 74.2001), 0).points).toHaveLength(1);
  });

  it("skip silence, which is no change", () => {
    const rows = ["58", "unavailable", "58", "unknown", ""].map((s, index) => ({
      s,
      lu: index + 1,
    }));
    expect(pastOfHistory(rows, 0).points).toEqual([{ at: 1000, value: 58 }]);
  });

  it("know from the statistics since when a value is there", () => {
    const rows = [
      { start: 1, min: 74, max: 74 },
      { start: 2, min: 74, max: 75 },
      { start: 3, min: 75, max: 75 },
    ];
    expect(pastOfStatistics(homeWith([]), rows, 0).points).toEqual([
      { at: 1, value: 74 },
      { at: 2, value: 75 },
    ]);
  });
});
