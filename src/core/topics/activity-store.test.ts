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
    expect(totals(at(24, 1000), at(25, 1500), at(26, 2500), at(27, 2600), at(28, 4600))).toEqual({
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

  it("read a week of many values without a delay", () => {
    const rows = Array.from({ length: 10_000 }, (_, index) => ({
      s: String(index % 1400),
      lu: START / 1000 + index * 60,
    }));
    const start = performance.now();
    dailyTotals(hass, pastOfHistory(rows, START));
    expect(performance.now() - start).toBeLessThan(limit(300));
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
    expect(pastOfStatistics(rows, 0).points).toEqual([
      { at: 1, value: 74 },
      { at: 2, value: 75 },
    ]);
  });
});
