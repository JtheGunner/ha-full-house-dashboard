import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { HomeAssistant } from "../types";
import { daySums, forgetDaySums, onDaySums, type SumsState } from "./day-sums";
import { daysAfter, homeTime } from "./events";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const GRID = "sensor.grid_in";
const COST = "tibber:cost_home";

describe("the sums per day", () => {
  const callWS = vi.fn<(message: object) => Promise<unknown>>();
  const hass: HomeAssistant = {
    states: {},
    entities: {},
    devices: {},
    areas: {},
    config: { time_zone: "America/New_York" },
    user: { id: "user-anna" },
    callWS: callWS as HomeAssistant["callWS"],
    callService: async () => undefined,
  };
  const settled = () => vi.advanceTimersByTimeAsync(0);
  const row = (day: string, change: unknown) => ({
    start: homeTime(hass, day).getTime(),
    end: homeTime(hass, daysAfter(day, 1)).getTime(),
    change,
  });
  const sumsNow = (ids = [GRID], from = hass): SumsState => daySums(from, ids, new Date());
  const daysOf = (state: SumsState, id = GRID): unknown =>
    state.is === "known" ? Object.fromEntries(state.sums.get(id) ?? []) : state.is;
  /** Answers the next question when the test says so. */
  function later(): (answer: unknown) => void {
    let answer: (value: unknown) => void = () => undefined;
    callWS.mockImplementationOnce(() => new Promise((resolve) => (answer = resolve)));
    return (value) => answer(value);
  }

  beforeEach(() => {
    vi.useFakeTimers({ now: new Date("2026-12-30T17:00:00Z") });
    callWS.mockReset().mockResolvedValue({ [GRID]: [row("2026-12-30", 4.5)] });
    forgetDaySums();
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("are asked for from the start of the day six days ago at home", async () => {
    expect(sumsNow([GRID, COST])).toEqual({ is: "loading" });
    expect(callWS).toHaveBeenCalledExactlyOnceWith({
      type: "recorder/statistics_during_period",
      start_time: "2026-12-24T05:00:00.000Z",
      statistic_ids: [GRID, COST],
      period: "day",
      types: ["change"],
      units: { energy: "kWh" },
    });
  });

  // Written out, so that the test does not count the days as the code does.
  it.each([
    {
      change: "in spring west of UTC",
      time_zone: "America/New_York",
      now: "2026-03-10T16:00:00Z",
      start_time: "2026-03-04T05:00:00.000Z",
      starts: { "2026-03-08": "2026-03-08T05:00:00Z", "2026-03-09": "2026-03-09T04:00:00Z" },
    },
    {
      change: "in autumn west of UTC",
      time_zone: "America/New_York",
      now: "2026-11-03T17:00:00Z",
      start_time: "2026-10-28T04:00:00.000Z",
      starts: { "2026-11-01": "2026-11-01T04:00:00Z", "2026-11-02": "2026-11-02T05:00:00Z" },
    },
    {
      change: "in spring east of UTC",
      time_zone: "Pacific/Auckland",
      now: "2026-09-29T00:00:00Z",
      start_time: "2026-09-22T12:00:00.000Z",
      starts: { "2026-09-27": "2026-09-26T12:00:00Z", "2026-09-28": "2026-09-27T11:00:00Z" },
    },
    {
      change: "in autumn east of UTC",
      time_zone: "Pacific/Auckland",
      now: "2026-04-07T00:00:00Z",
      start_time: "2026-03-31T11:00:00.000Z",
      starts: { "2026-04-05": "2026-04-04T11:00:00Z", "2026-04-06": "2026-04-05T12:00:00Z" },
    },
  ])(
    "land on their day at home when the clocks change $change",
    async ({ time_zone, now, start_time, starts }) => {
      vi.setSystemTime(now);
      const home = { ...hass, config: { time_zone } };
      const rows = Object.values(starts).map((start) => ({ start: Date.parse(start), change: 3 }));
      callWS.mockResolvedValue({ [GRID]: rows });
      sumsNow([GRID], home);
      await settled();
      expect(callWS.mock.calls[0]![0]).toMatchObject({ start_time });
      const days = Object.keys(starts).map((day) => [day, 3]);
      expect(daysOf(sumsNow([GRID], home))).toEqual(Object.fromEntries(days));
    },
  );

  it("leave out a day without a row or with one that cannot be read", async () => {
    callWS.mockResolvedValue({
      [GRID]: [
        row("2026-12-26", 0),
        row("2026-12-27", null),
        row("2026-12-28", "7"),
        { start: 1e20, change: 1 },
        { change: 2 },
        null,
        row("2026-12-30", -1.5),
      ],
      [COST]: "nothing",
    });
    sumsNow([GRID, COST]);
    await settled();
    expect(daysOf(sumsNow([GRID, COST]))).toEqual({ "2026-12-26": 0, "2026-12-30": -1.5 });
    expect(daysOf(sumsNow([GRID, COST]), COST)).toEqual({});
  });

  it("are known without a question where nothing is wanted", () => {
    expect(sumsNow([])).toEqual({ is: "known", sums: new Map() });
    expect(callWS).not.toHaveBeenCalled();
  });

  it("are asked for once for the same sensors in any order, and the listeners are told", async () => {
    const listener = vi.fn();
    const stop = onDaySums(listener);
    sumsNow([GRID, COST]);
    sumsNow([COST, GRID, COST]);
    await settled();
    expect(callWS).toHaveBeenCalledOnce();
    expect(listener).toHaveBeenCalledOnce();
    stop();
  });

  it("are kept for an hour, and what was known stays while they are read anew", async () => {
    sumsNow();
    await settled();
    await vi.advanceTimersByTimeAsync(HOUR - 1);
    sumsNow();
    expect(callWS).toHaveBeenCalledOnce();
    await vi.advanceTimersByTimeAsync(1);
    callWS.mockResolvedValue({ [GRID]: [row("2026-12-30", 6)] });
    expect(daysOf(sumsNow())).toEqual({ "2026-12-30": 4.5 });
    await settled();
    expect(daysOf(sumsNow())).toEqual({ "2026-12-30": 6 });
    expect(callWS).toHaveBeenCalledTimes(2);
  });

  it("stay when a new question fails, which is repeated after five minutes", async () => {
    sumsNow();
    await settled();
    await vi.advanceTimersByTimeAsync(HOUR);
    callWS.mockRejectedValue(new Error("broken"));
    sumsNow();
    await settled();
    expect(daysOf(sumsNow())).toEqual({ "2026-12-30": 4.5 });
    expect(console.warn).toHaveBeenCalledOnce();
    await vi.advanceTimersByTimeAsync(5 * MINUTE - 1);
    sumsNow();
    expect(callWS).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(1);
    sumsNow();
    expect(callWS).toHaveBeenCalledTimes(3);
  });

  it("have failed without an answer that can be read, or a way to ask", async () => {
    callWS.mockResolvedValue([]);
    sumsNow();
    await settled();
    expect(sumsNow()).toEqual({ is: "failed" });
    expect(sumsNow([GRID], { ...hass, callWS: undefined })).toEqual({ is: "failed" });
  });

  it("are read anew at midnight at home, whatever arrives late of the day before", async () => {
    // Ten minutes before midnight in New York.
    vi.setSystemTime("2026-12-31T04:50:00Z");
    const answerOld = later();
    sumsNow();
    // Only the clock moves on, not the timers: the question stays open.
    vi.setSystemTime("2026-12-31T05:00:00Z");
    callWS.mockResolvedValue({ [GRID]: [row("2026-12-31", 0.2)] });
    sumsNow();
    expect(callWS.mock.lastCall![0]).toMatchObject({ start_time: "2026-12-25T05:00:00.000Z" });
    await settled();
    answerOld({ [GRID]: [row("2026-12-30", 9)] });
    await settled();
    expect(daysOf(sumsNow())).toEqual({ "2026-12-31": 0.2 });
    expect(callWS).toHaveBeenCalledTimes(2);
  });

  it("of the day before are never shown as those of a new day", async () => {
    sumsNow();
    await settled();
    expect(sumsNow().is).toBe("known");
    // Read once more ten minutes before midnight in New York, so that only the day makes them old.
    vi.setSystemTime("2026-12-31T04:50:00Z");
    sumsNow();
    await settled();
    vi.setSystemTime("2026-12-31T05:00:00Z");
    callWS.mockRejectedValue(new Error("broken"));
    expect(sumsNow()).toEqual({ is: "loading" });
    await settled();
    expect(sumsNow()).toEqual({ is: "failed" });
    callWS.mockResolvedValue({ [GRID]: [row("2026-12-31", 0.2)] });
    await vi.advanceTimersByTimeAsync(5 * MINUTE);
    sumsNow();
    await settled();
    expect(daysOf(sumsNow())).toEqual({ "2026-12-31": 0.2 });
  });

  it("of another user are not mixed up with a late answer", async () => {
    const answerAnna = later();
    sumsNow();
    const ben = { ...hass, user: { id: "user-ben" } };
    sumsNow([GRID], ben);
    await settled();
    answerAnna({ [GRID]: [row("2026-12-30", 9)] });
    await settled();
    expect(daysOf(sumsNow([GRID], ben))).toEqual({ "2026-12-30": 4.5 });
    expect(daysOf(sumsNow())).toEqual({ "2026-12-30": 9 });
  });
});
