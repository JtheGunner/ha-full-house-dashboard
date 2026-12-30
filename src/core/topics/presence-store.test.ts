import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fixtureHass } from "../../../test/fixture";
import type { HomeAssistant } from "../types";
import {
  checkOf,
  checkSources,
  forgetPresenceChecks,
  onPresenceCheck,
  readHistory,
} from "./presence-store";

const NOW = Date.parse("2026-01-05T12:00:00Z");
const HOUR = 3_600_000;
const daysAgo = (days: number): number => NOW / 1000 - days * 86_400;
type Message = { type: string; [key: string]: unknown };

/** Home Assistant with a history and automations; what it lacks is refused. */
function server(says: { history?: Record<string, unknown>; automations?: string[] } = {}) {
  const sent: Message[] = [];
  const hass: HomeAssistant = {
    ...fixtureHass({}, []),
    callWS: vi.fn(async (message: Message) => {
      sent.push(message);
      const isHistory = message.type === "history/history_during_period";
      const answer = isHistory
        ? says.history
        : says.automations && { automation: says.automations, person: ["person.ada"] };
      if (!answer) throw { code: "unauthorized" };
      return answer;
    }) as HomeAssistant["callWS"],
  };
  const of = (type: string): Message[] => sent.filter((message) => message.type.startsWith(type));
  return { hass, says, history: () => of("history"), related: () => of("search") };
}
const settle = (): Promise<unknown> => vi.advanceTimersByTimeAsync(0);
const WEEK = [
  { s: "home", lu: daysAgo(7) },
  { s: "not_home", lu: daysAgo(3) },
];

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
});
afterEach(() => {
  forgetPresenceChecks();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("readHistory", () => {
  const read = (id: string, ...states: string[]) =>
    readHistory(
      id,
      states.map((s, index) => ({ s, lu: daysAgo(6 - index / 10) })),
      NOW,
    );

  it("counts changes between home and not home, not between zones or to unknown", () => {
    expect(read("person.ada", "home", "Office", "not_home", "Gym", "home").changes).toBe(2);
    expect(read("person.ada", "home", "unavailable", "home", "unknown", "home").changes).toBe(0);
    expect(read("binary_sensor.ada", "on", "off", "on").changes).toBe(2);
  });

  it("begins with the first statement", () => {
    expect(read("person.ada", "home").days).toBeCloseTo(6);
    expect(read("person.ada", "unknown", "unknown", "home").days).toBeCloseTo(5.8);
  });

  it.each([[undefined], [[]], ["x"], [[null, { s: "home" }]], [[{ s: "unknown", lu: 1 }]]])(
    "knows nothing from %j",
    (rows) => expect(readHistory("person.ada", rows, NOW)).toEqual({}),
  );
});

describe("the checks of sources", () => {
  it("ask for all histories at once, and for the use of each", async () => {
    const at = server({ history: { "person.ada": WEEK }, automations: ["automation.a"] });
    checkSources(at.hass, ["person.ada", "device_tracker.phone"]);
    expect(checkOf(at.hass, "person.ada")).toBeUndefined();
    await settle();
    expect(at.history()).toEqual([
      {
        type: "history/history_during_period",
        start_time: "2025-12-29T12:00:00.000Z",
        entity_ids: ["person.ada", "device_tracker.phone"],
        minimal_response: true,
        no_attributes: true,
      },
    ]);
    expect(at.related()).toHaveLength(2);
    expect(at.related()[0]).toEqual({
      type: "search/related",
      item_type: "entity",
      item_id: "person.ada",
    });
    expect(checkOf(at.hass, "person.ada")).toEqual({ changes: 1, days: 7, automations: 1 });
    expect(checkOf(at.hass, "device_tracker.phone")).toEqual({ automations: 1 });
  });

  it("are the same for all cards for an hour, and only new sources are asked for", async () => {
    const at = server({ history: { "person.ada": WEEK }, automations: [] });
    checkSources(at.hass, ["person.ada"]);
    checkSources(at.hass, ["person.ada"]);
    await settle();
    checkSources(at.hass, ["person.ada", "person.ben"]);
    await settle();
    expect(at.history().map(({ entity_ids }) => entity_ids)).toEqual([
      ["person.ada"],
      ["person.ben"],
    ]);
    vi.advanceTimersByTime(HOUR - 1000);
    checkSources(at.hass, ["person.ada"]);
    expect(at.history()).toHaveLength(2);
    vi.advanceTimersByTime(1000);
    checkSources(at.hass, ["person.ada"]);
    // What is known stays until the new answer is there.
    expect(checkOf(at.hass, "person.ada")).toMatchObject({ changes: 1 });
    await settle();
    expect(at.history()).toHaveLength(3);
    expect(at.related()).toHaveLength(2);
  });

  it("go on without the hint when it is refused, and do not ask for it again", async () => {
    const at = server({ history: { "person.ada": WEEK } });
    checkSources(at.hass, ["person.ada"]);
    await settle();
    expect(checkOf(at.hass, "person.ada")).toEqual({ changes: 1, days: 7, automations: undefined });
    vi.advanceTimersByTime(HOUR);
    checkSources(at.hass, ["person.ada"]);
    await settle();
    expect(at.related()).toHaveLength(1);
  });

  it("are done without a history when it is refused, and ask again after a while", async () => {
    const at = server({ automations: ["automation.a"] });
    checkSources(at.hass, ["person.ada"]);
    await settle();
    expect(checkOf(at.hass, "person.ada")).toEqual({ automations: 1 });
    checkSources(at.hass, ["person.ada"]);
    expect(at.history()).toHaveLength(1);
    at.says.history = { "person.ada": WEEK };
    vi.advanceTimersByTime(5 * 60_000);
    checkSources(at.hass, ["person.ada"]);
    await settle();
    expect(checkOf(at.hass, "person.ada")).toMatchObject({ changes: 1, automations: 1 });
    // Known once, it outlives a question that fails.
    at.says.history = undefined;
    vi.advanceTimersByTime(HOUR);
    checkSources(at.hass, ["person.ada"]);
    await settle();
    expect(checkOf(at.hass, "person.ada")).toMatchObject({ changes: 1, automations: 1 });
  });

  it("wait 15 seconds at most, then tell all cards", async () => {
    const hass = { ...fixtureHass({}, []), callWS: () => new Promise<never>(() => undefined) };
    const listener = vi.fn();
    const stop = onPresenceCheck(listener);
    checkSources(hass, ["person.ada"]);
    await vi.advanceTimersByTimeAsync(14_999);
    expect([checkOf(hass, "person.ada"), listener.mock.calls.length]).toEqual([undefined, 0]);
    await vi.advanceTimersByTimeAsync(1);
    expect(checkOf(hass, "person.ada")).toEqual({ automations: undefined });
    expect(listener).toHaveBeenCalledOnce();
    stop();
  });

  it("know nothing without a connection, and ask nothing without a source", () => {
    expect(checkOf(fixtureHass({}, []), "person.ada")).toEqual({});
    const at = server();
    checkSources(at.hass, []);
    expect(at.hass.callWS).not.toHaveBeenCalled();
  });
});
