import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fixtureHass } from "../../../test/fixture";
import { withState } from "../../../test/mount";
import type { HomeAssistant } from "../types";
import { followReports, forgetLastReports, lastReport, onLastReport } from "./last-report";

const NOW = Date.parse("2026-01-05T12:00:00Z");
const SMOKE = "binary_sensor.smoke";
const GAS = "binary_sensor.gas";
const SECOND = 1000;
const MINUTE = 60 * SECOND;
type Message = { type: string; [key: string]: unknown };

const rowsSince = (secondsAgo: number, ...states: string[]): object[] =>
  states.map((s, index) => ({ s, lu: NOW / 1000 - secondsAgo + index }));
const rows = (...states: string[]): object[] => rowsSince(60, ...states);

/** Home Assistant with two detectors and what it knows of their past; without one it refuses. */
function server(smoke: string, past?: Record<string, unknown>) {
  const sent: Message[] = [];
  const says = { past };
  const hass: HomeAssistant = {
    ...fixtureHass({}, [
      { id: SMOKE, state: smoke, changed: "2026-01-05T11:00:00Z" },
      { id: GAS, state: "off", changed: "2026-01-05T11:00:00Z" },
    ]),
    callWS: (async (message: Message) => {
      sent.push(message);
      if (!says.past) throw { code: "unknown_command" };
      return says.past;
    }) as HomeAssistant["callWS"],
  };
  return { hass, sent, says };
}
const settle = (): Promise<unknown> => vi.advanceTimersByTimeAsync(0);

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
});
afterEach(() => {
  forgetLastReports();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("the last report", () => {
  it("is what the entity says now, and asks for nothing", () => {
    const { hass, sent } = server("on", {});
    followReports(hass, [SMOKE, GAS]);
    expect([lastReport(hass, SMOKE), lastReport(hass, GAS), sent]).toEqual(["on", "off", []]);
  });

  it("stays while the entity is silent, but not when it is gone", () => {
    const { hass } = server("on", {});
    followReports(hass, [SMOKE]);
    const silent = withState(hass, SMOKE, "unavailable");
    expect(lastReport(silent, SMOKE)).toBe("on");
    expect(lastReport(withState(hass, SMOKE, "unknown"), SMOKE)).toBe("on");
    expect(lastReport({ ...hass, states: {} }, SMOKE)).toBeUndefined();
  });

  it("comes from the past, with one question for all that are silent", async () => {
    const { hass, sent } = server("unavailable", {
      [SMOKE]: rows("off", "on", "unavailable", "unknown"),
      [GAS]: rows("on", "off", "unknown"),
    });
    const silent = withState(hass, GAS, "unknown");
    followReports(silent, [SMOKE, GAS]);
    followReports(silent, [SMOKE, GAS]);
    expect(lastReport(silent, SMOKE)).toBeUndefined();
    await settle();
    expect(sent).toEqual([
      {
        type: "history/history_during_period",
        start_time: "2025-12-26T12:00:00.000Z",
        entity_ids: [SMOKE, GAS],
        minimal_response: true,
        no_attributes: true,
      },
    ]);
    expect([lastReport(silent, SMOKE), lastReport(silent, GAS)]).toEqual(["on", "off"]);
    followReports(silent, [SMOKE, GAS]);
    await vi.advanceTimersByTimeAsync(60 * MINUTE);
    expect(sent).toHaveLength(1);
  });

  it("is corrected by the past when the page missed a report", async () => {
    const { hass } = server("on", { [SMOKE]: rows("on", "off", "unavailable") });
    followReports(hass, [SMOKE]);
    const silent = withState(hass, SMOKE, "unavailable");
    followReports(silent, [SMOKE]);
    await settle();
    expect(lastReport(silent, SMOKE)).toBe("off");
  });

  it("is asked for again each time the entity falls silent", async () => {
    const { hass, sent } = server("unavailable", { [SMOKE]: rows("on", "unavailable") });
    followReports(hass, [SMOKE]);
    await settle();
    const later = withState(hass, SMOKE, "unavailable");
    later.states[SMOKE]!.last_changed = "2026-01-05T11:30:00Z";
    followReports(later, [SMOKE]);
    await settle();
    expect(sent).toHaveLength(2);
  });

  it("is not taken from an answer that comes after the entity is back", async () => {
    const { hass } = server("unavailable", { [SMOKE]: rows("on", "unavailable") });
    followReports(hass, [SMOKE]);
    followReports(withState(hass, SMOKE, "off"), [SMOKE]);
    await settle();
    expect(lastReport(withState(hass, SMOKE, "unavailable"), SMOKE)).toBe("off");
  });
});

describe("a past that is not there yet", () => {
  it("is asked for again soon when it does not know yet that the entity is silent", async () => {
    const { hass, sent, says } = server("on", { [SMOKE]: rowsSince(7200, "off") });
    followReports(hass, [SMOKE]);
    const silent = withState(hass, SMOKE, "unavailable");
    const listener = vi.fn(() => followReports(silent, [SMOKE]));
    const stop = onLastReport(listener);
    followReports(silent, [SMOKE]);
    await settle();
    // What was seen here is newer.
    expect(lastReport(silent, SMOKE)).toBe("on");
    says.past = { [SMOKE]: rows("off", "on", "unavailable") };
    await vi.advanceTimersByTimeAsync(10 * SECOND);
    expect([sent.length, lastReport(silent, SMOKE)]).toEqual([2, "on"]);
    await vi.advanceTimersByTimeAsync(60 * MINUTE);
    expect(sent).toHaveLength(2);
    stop();
  });

  it("is asked for again soon when it only knows of an earlier silence", async () => {
    const { hass, sent, says } = server("unavailable", {
      [SMOKE]: rowsSince(7200, "on", "unavailable"),
    });
    const stop = onLastReport(() => followReports(hass, [SMOKE]));
    followReports(hass, [SMOKE]);
    await settle();
    expect(lastReport(hass, SMOKE)).toBe("on");
    says.past = { [SMOKE]: [...rowsSince(7200, "on", "unavailable"), ...rows("off", "unknown")] };
    await vi.advanceTimersByTimeAsync(10 * SECOND);
    expect([sent.length, lastReport(hass, SMOKE)]).toEqual([2, "off"]);
    stop();
  });

  it("is taken as it is the second time, as Home Assistant leaves out what repeats", async () => {
    const { hass, sent } = server("unavailable", {
      [SMOKE]: rowsSince(7200, "on", "unavailable"),
    });
    const stop = onLastReport(() => followReports(hass, [SMOKE]));
    followReports(hass, [SMOKE]);
    await vi.advanceTimersByTimeAsync(60 * MINUTE);
    expect([sent.length, lastReport(hass, SMOKE)]).toEqual([2, "on"]);
    stop();
  });

  it("never wins over a newer report that the page saw", async () => {
    const { hass } = server("on", { [SMOKE]: rowsSince(7200, "off", "unavailable") });
    followReports(hass, [SMOKE]);
    const silent = withState(hass, SMOKE, "unavailable");
    const stop = onLastReport(() => followReports(silent, [SMOKE]));
    followReports(silent, [SMOKE]);
    await vi.advanceTimersByTimeAsync(MINUTE);
    expect(lastReport(silent, SMOKE)).toBe("on");
    stop();
  });

  it("counts until then where nothing else is known", async () => {
    const { hass } = server("unavailable", { [SMOKE]: rows("off", "on") });
    followReports(hass, [SMOKE]);
    await settle();
    expect(lastReport(hass, SMOKE)).toBe("on");
  });

  it.each([
    ["is refused", undefined],
    ["has nothing", {}],
    ["cannot be read", { [SMOKE]: "x" }],
  ])("is asked for again after a while when it %s", async (_, past) => {
    const { hass, sent, says } = server("unavailable", past);
    const stop = onLastReport(() => followReports(hass, [SMOKE]));
    followReports(hass, [SMOKE]);
    await vi.advanceTimersByTimeAsync(5 * MINUTE - 1);
    expect([sent.length, lastReport(hass, SMOKE)]).toEqual([1, undefined]);
    says.past = { [SMOKE]: rows("on", "unavailable") };
    await vi.advanceTimersByTimeAsync(1);
    expect([sent.length, lastReport(hass, SMOKE)]).toEqual([2, "on"]);
    stop();
  });

  it("is not waited for longer than 15 seconds", async () => {
    const { hass } = server("unavailable");
    const listener = vi.fn();
    const stop = onLastReport(listener);
    followReports({ ...hass, callWS: () => new Promise<never>(() => undefined) }, [SMOKE]);
    await vi.advanceTimersByTimeAsync(15 * SECOND);
    expect(listener).toHaveBeenCalledOnce();
    stop();
  });

  it("is not asked for without a connection", () => {
    const { hass } = server("unavailable");
    followReports({ ...hass, callWS: undefined }, [SMOKE]);
    expect(lastReport(hass, SMOKE)).toBeUndefined();
  });
});
