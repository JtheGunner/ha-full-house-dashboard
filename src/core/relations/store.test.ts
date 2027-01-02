import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { largeHome } from "../../../test/homes/large-home";
import { fixtureHass, type FixtureEntity } from "../../../test/fixture";
import { longestBlock } from "../../../test/longest-block";
import { DAY, END, pastOf, roomsWithSensors, rowsOf } from "../../../test/past";
import { limit } from "../../../test/speed";
import type { HomeAssistant } from "../types";
import type { Relation } from "./types";

const KEY = "full-house-relations";
const HOUR = DAY / 24;
interface Question {
  type: string;
  start_time: string;
  end_time: string;
  entity_ids: string[];
}

/** Home Assistant with the past of an invented home, which it may refuse. */
function server(home: HomeAssistant | FixtureEntity[] = roomsWithSensors(2), perDay?: number) {
  const asked: Question[] = [];
  const says = { isRefusing: false, atOnce: 0, most: 0 };
  const hass: HomeAssistant = {
    ...(Array.isArray(home) ? fixtureHass({}, home) : home),
    callWS: (async (question: Question) => {
      asked.push(question);
      says.most = Math.max(says.most, ++says.atOnce);
      await new Promise((resolve) => setTimeout(resolve, 5));
      says.atOnce -= 1;
      if (says.isRefusing) throw { code: "unauthorized" };
      const [from, to] = [Date.parse(question.start_time), Date.parse(question.end_time)];
      return Object.fromEntries(
        question.entity_ids.map((id) => [id, rowsOf(id, pastOf(id, perDay), from, to)]),
      );
    }) as unknown as HomeAssistant["callWS"],
  };
  return { hass, asked, says };
}

/** The store as a page has it that was just opened. What the browser keeps is still there. */
async function open() {
  vi.resetModules();
  return import("./store");
}
/** Long enough for all questions of a small home. */
const settle = (): Promise<unknown> => vi.advanceTimersByTimeAsync(60_000);

beforeEach(() => {
  vi.useFakeTimers({ now: END });
  vi.stubGlobal("Worker", undefined);
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
  localStorage.clear();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("the relations", () => {
  it("are found from a week, one day and one question at a time", async () => {
    const { hass, asked, says } = server();
    const store = await open();
    const listener = vi.fn();
    const stop = store.onRelations(listener);
    expect(store.relationsOf(hass)).toBeUndefined();
    store.askForRelations(hass);
    store.askForRelations({ ...hass });
    await settle();
    // Switching and measuring entities are asked for apart from each other.
    expect(asked).toHaveLength(14);
    expect(says.most).toBe(1);
    expect(asked[0]).toEqual({
      type: "history/history_during_period",
      start_time: "2026-01-05T12:00:00.000Z",
      end_time: "2026-01-06T12:00:00.000Z",
      entity_ids: [
        "binary_sensor.motion_0",
        "binary_sensor.motion_1",
        "binary_sensor.occupancy_0",
        "binary_sensor.occupancy_1",
        "light.lamp_0",
        "light.lamp_1",
      ],
      minimal_response: true,
      no_attributes: true,
    });
    expect(asked[6]!.end_time).toBe("2026-01-12T12:00:00.000Z");
    expect(listener).toHaveBeenCalledOnce();
    expect(store.relationsOf(hass)).toContainEqual({
      relation: "same_room",
      a: "light.lamp_1",
      b: "sensor.illuminance_1",
      confidence: 1,
      shown: true,
    });
    stop();
  });

  it("are not asked for again when the page is opened a second time", async () => {
    const { hass, asked } = server();
    const first = await open();
    first.askForRelations(hass);
    await settle();
    const count = asked.length;
    const second = await open();
    expect(second.relationsOf(hass)).toEqual(first.relationsOf(hass));
    second.askForRelations(hass);
    await settle();
    expect(asked).toHaveLength(count);
  });

  it("are calculated again after a day, and shown meanwhile", async () => {
    const { hass, asked } = server();
    const store = await open();
    store.askForRelations(hass);
    await settle();
    const count = asked.length;
    vi.setSystemTime(END + DAY - HOUR);
    store.askForRelations(hass);
    expect(asked).toHaveLength(count);
    vi.setSystemTime(END + DAY + HOUR);
    store.askForRelations(hass);
    expect(store.relationsOf(hass)).not.toHaveLength(0);
    await settle();
    expect(asked).toHaveLength(count * 2);
  });

  it("are calculated again for other entities, and never name one that is gone", async () => {
    const { hass, asked } = server();
    const store = await open();
    store.askForRelations(hass);
    await settle();
    const count = asked.length;
    const entities = { ...hass.entities };
    entities["light.lamp_1"] = { ...entities["light.lamp_1"]!, hidden: true };
    const changed = { ...hass, entities };
    // Other devices may follow, so it waits a little.
    store.askForRelations(changed);
    expect(asked).toHaveLength(count);
    vi.advanceTimersByTime(10 * 60_000);
    store.askForRelations(changed);
    expect(JSON.stringify(store.relationsOf(changed))).not.toContain("light.lamp_1");
    expect(localStorage.getItem(KEY)).not.toContain('"a":"light.lamp_1"');
    await settle();
    expect(asked.length).toBeGreaterThan(count);
    expect(asked.slice(count).flatMap(({ entity_ids }) => entity_ids)).not.toContain(
      "light.lamp_1",
    );
  });

  it("keep machines and results while other entities change", async () => {
    const { hass } = server();
    const first = await open();
    first.askForRelations(hass);
    await settle();
    const kept = JSON.parse(localStorage.getItem(KEY)!) as { relations: object[] };
    const rest = { confidence: 1, shown: true };
    const device = hass.entities["binary_sensor.occupancy_0"]!.device_id!;
    const others = [
      { relation: "machine", a: "sensor.illuminance_0", b: "cooling", ...rest },
      { relation: "result", a: "binary_sensor.occupancy_0", b: device, ...rest },
      { relation: "result", a: "binary_sensor.occupancy_0", b: "gone", ...rest },
    ];
    localStorage.setItem(KEY, JSON.stringify({ ...kept, relations: others }));
    const second = await open();
    const entities = { ...hass.entities };
    entities["light.lamp_1"] = { ...entities["light.lamp_1"]!, hidden: true };
    second.askForRelations({ ...hass, entities });
    expect(second.relationsOf(hass)).toEqual(others.slice(0, 2));
  });

  it("stay when a device is only unavailable, which is not asked for", async () => {
    const entities = roomsWithSensors(2);
    entities.find(({ id }) => id === "sensor.illuminance_1")!.state = "unavailable";
    const { hass, asked } = server(entities);
    const store = await open();
    store.askForRelations(hass);
    await settle();
    const count = asked.length;
    expect(asked.flatMap(({ entity_ids }) => entity_ids)).not.toContain("sensor.illuminance_1");
    vi.advanceTimersByTime(HOUR);
    const states = { ...hass.states };
    states["sensor.illuminance_1"] = { ...states["sensor.illuminance_1"]!, state: "20" };
    store.askForRelations({ ...hass, states, entities: { ...hass.entities } });
    await settle();
    expect(asked).toHaveLength(count);
  });

  it("outlive a time in which nothing can be read, and are then asked for soon", async () => {
    const { hass, asked } = server();
    const store = await open();
    store.askForRelations(hass);
    await settle();
    const before = store.relationsOf(hass)!;
    const count = asked.length;
    const states = Object.fromEntries(
      Object.entries(hass.states).map(([id, state]) => [id, { ...state!, state: "unavailable" }]),
    );
    vi.setSystemTime(END + DAY + HOUR);
    store.askForRelations({ ...hass, states });
    await settle();
    expect(store.relationsOf(hass)).toEqual(expect.arrayContaining(before));
    const during = asked.length;
    vi.advanceTimersByTime(HOUR);
    store.askForRelations(hass);
    await settle();
    expect(asked.length - during).toBe(count);
    expect(store.relationsOf(hass)).toHaveLength(before.length);
  });

  it("are asked for less and less often while much cannot be read", async () => {
    const entities = roomsWithSensors(2);
    for (const entity of entities.slice(0, entities.length / 2)) entity.state = "unavailable";
    const { hass, asked } = server(entities);
    const store = await open();
    const isAskedAfter = async (hours: number): Promise<boolean> => {
      const count = asked.length;
      vi.setSystemTime(Date.now() + hours * HOUR);
      store.askForRelations(hass);
      await settle();
      return asked.length > count;
    };
    expect(await isAskedAfter(0)).toBe(true);
    expect(await isAskedAfter(1)).toBe(true);
    expect(await isAskedAfter(1)).toBe(false);
    expect(await isAskedAfter(1)).toBe(true);
    for (const hours of [4, 8, 16, 24]) expect(await isAskedAfter(hours)).toBe(true);
    expect(await isAskedAfter(23)).toBe(false);
  });

  it("are forgotten at once for what became private, without a change in Home Assistant", async () => {
    const { hass } = server();
    const store = await open();
    const nobody = {};
    store.askForRelations(hass, () => false, [nobody]);
    await settle();
    store.askForRelations(hass, (id) => id === "light.lamp_1", [nobody]);
    expect(JSON.stringify(store.relationsOf(hass))).toContain("light.lamp_1");
    store.askForRelations(hass, (id) => id === "light.lamp_1", [{}]);
    expect(JSON.stringify(store.relationsOf(hass))).not.toContain("light.lamp_1");
    expect(localStorage.getItem(KEY)).not.toContain('"a":"light.lamp_1"');
  });

  it("are not asked for again at once when the page was left meanwhile", async () => {
    const { hass, asked } = server();
    (await open()).askForRelations(hass);
    await vi.advanceTimersByTimeAsync(100);
    vi.clearAllTimers();
    const count = asked.length;
    const second = await open();
    second.askForRelations(hass);
    await settle();
    expect(asked).toHaveLength(count);
    vi.advanceTimersByTime(15 * 60_000);
    second.askForRelations(hass);
    await settle();
    expect(second.relationsOf(hass)).not.toHaveLength(0);
  });

  it("are taken over from another tab that has them by then", async () => {
    const { hass, asked } = server();
    const first = await open();
    expect(first.relationsOf(hass)).toBeUndefined();
    const listener = vi.fn();
    first.onRelations(listener);
    const second = await open();
    second.askForRelations(hass);
    await settle();
    const count = asked.length;
    first.askForRelations(hass);
    expect(first.relationsOf(hass)).toEqual(second.relationsOf(hass));
    expect(listener).toHaveBeenCalledOnce();
    await settle();
    expect(asked).toHaveLength(count);
  });

  it("do without what changes all the time, which is not read to the end", async () => {
    const { hass, asked } = server();
    const callWS = async (question: Question) => {
      const answer = (await hass.callWS!(question as never)) as Record<string, unknown>;
      if (!question.entity_ids.includes("sensor.illuminance_0")) return answer;
      const from = Date.parse(question.start_time) / 1000;
      const rows = Array.from({ length: 60_000 }, (_, row) => ({ s: `${row}`, lu: from + row }));
      return { ...answer, "sensor.illuminance_0": rows };
    };
    const store = await open();
    store.askForRelations({ ...hass, callWS: callWS as never });
    await settle();
    const count = (id: string) => asked.filter(({ entity_ids }) => entity_ids.includes(id)).length;
    expect([count("sensor.illuminance_0"), count("sensor.illuminance_1")]).toEqual([2, 7]);
    expect(store.relationsOf(hass)).not.toHaveLength(0);
  });

  it("read the past of a lamp that has no power at the moment", async () => {
    const entities = roomsWithSensors(2);
    entities.find(({ id }) => id === "light.lamp_1")!.state = "unavailable";
    const { hass, asked } = server(entities);
    (await open()).askForRelations(hass);
    await settle();
    expect(asked.flatMap(({ entity_ids }) => entity_ids)).toContain("light.lamp_1");
  });

  it("never read what the caller calls private", async () => {
    const { hass, asked } = server();
    const store = await open();
    store.askForRelations(hass, (id) => id.startsWith("light."));
    await settle();
    expect(asked.flatMap(({ entity_ids }) => entity_ids).join()).not.toContain("light.");
  });

  it("end with the first question that is refused, and wait an hour", async () => {
    const { hass, asked, says } = server();
    says.isRefusing = true;
    const store = await open();
    const listener = vi.fn();
    store.onRelations(listener);
    store.askForRelations(hass);
    await settle();
    expect(asked).toHaveLength(1);
    expect(listener).toHaveBeenCalledOnce();
    expect(store.relationsOf(hass)).toBeUndefined();
    store.askForRelations(hass);
    expect(asked).toHaveLength(1);
    says.isRefusing = false;
    vi.advanceTimersByTime(HOUR);
    store.askForRelations(hass);
    await settle();
    expect(store.relationsOf(hass)).not.toHaveLength(0);
  });

  it("are none without a connection, without entities or while Home Assistant starts", async () => {
    const store = await open();
    const alone = fixtureHass({}, roomsWithSensors(1));
    store.askForRelations(alone);
    expect(store.relationsOf(alone)).toEqual([]);
    const { hass, asked } = server();
    store.askForRelations({ ...hass, config: { state: "STARTING" } });
    await settle();
    expect([asked.length, store.relationsOf(hass)]).toEqual([0, undefined]);
    const empty = server([]);
    store.askForRelations(empty.hass);
    await settle();
    expect([empty.asked.length, store.relationsOf(empty.hass)]).toEqual([0, []]);
  });

  it("are forgotten, and with them the calculation that runs", async () => {
    const { hass, asked } = server();
    const store = await open();
    store.askForRelations(hass);
    await settle();
    expect(localStorage.getItem(KEY)).not.toBeNull();
    store.forgetRelations();
    expect([store.relationsOf(hass), localStorage.getItem(KEY)]).toEqual([undefined, null]);
    const count = asked.length;
    store.askForRelations(hass);
    store.forgetRelations();
    await settle();
    expect(asked).toHaveLength(count + 1);
    expect(store.relationsOf(hass)).toBeUndefined();
  });
});

describe("the rooms to ask about", () => {
  const SENSORS = ["motion_0", "motion_1", "motion_2"].map((name) => `binary_sensor.${name}`);

  it("are kept, but not those of a sensor that was hidden meanwhile", async () => {
    const { hass } = server(roomsWithSensors(3));
    const first = await open();
    first.askForRelations(hass);
    await settle();
    const kept = JSON.parse(localStorage.getItem(KEY)!) as { relations: Relation[] };
    const [a, b] = SENSORS as [string, string, string];
    const unclear = { a, b, confidence: 0.5, shown: false, candidates: SENSORS.slice(1) };
    kept.relations = [{ relation: "same_room", ...unclear }];
    localStorage.setItem(KEY, JSON.stringify(kept));

    const second = await open();
    expect(second.relationsOf(hass)).toEqual(kept.relations);
    second.askForRelations(hass, (id) => id === SENSORS[2]);
    const [left] = second.relationsOf(hass)!;
    expect(left!.candidates).toEqual([b]);
    const after = JSON.parse(localStorage.getItem(KEY)!) as { relations: Relation[] };
    expect(after.relations).toEqual([left]);
  });

  it("mean nothing where they are broken", async () => {
    const { hass } = server();
    const first = await open();
    first.askForRelations(hass);
    await settle();
    const kept = JSON.parse(localStorage.getItem(KEY)!) as { relations: object[] };
    kept.relations[0] = { ...kept.relations[0], candidates: [1] };
    localStorage.setItem(KEY, JSON.stringify(kept));
    expect((await open()).relationsOf(hass)).toBeUndefined();
  });
});

describe("what the browser keeps", () => {
  it("is only what was found and for which entities", async () => {
    const { hass } = server();
    const store = await open();
    store.askForRelations(hass);
    await settle();
    const kept = JSON.parse(localStorage.getItem(KEY)!);
    expect(Object.keys(kept).sort()).toEqual([
      "algorithm",
      "calculatedAt",
      "entities",
      "relations",
    ]);
    expect(kept.entities[0]).toBe("binary_sensor.motion_0 motion motion_0");
    expect(Object.keys(kept.relations[0])).toEqual(["relation", "a", "b", "confidence", "shown"]);
  });

  it.each([
    ["{"],
    ["[]"],
    ["{}"],
    [JSON.stringify({ algorithm: 0, relations: [], entities: [], calculatedAt: END })],
    [JSON.stringify({ algorithm: 6, relations: [{}], entities: [], calculatedAt: END })],
    [JSON.stringify({ algorithm: 6, relations: [], entities: [1], calculatedAt: END })],
    [JSON.stringify({ algorithm: 6, relations: [], entities: [], calculatedAt: END + 1 })],
  ])("counts for nothing when it is %s", async (kept) => {
    localStorage.setItem(KEY, kept);
    const { hass } = server();
    expect((await open()).relationsOf(hass)).toBeUndefined();
  });

  it("may be nothing, because the browser refuses every access", async () => {
    vi.stubGlobal(
      "localStorage",
      new Proxy(
        {},
        {
          get: () => {
            throw new Error("denied");
          },
        },
      ),
    );
    const { hass } = server();
    const store = await open();
    expect(store.relationsOf(hass)).toBeUndefined();
    store.askForRelations(hass);
    await settle();
    expect(store.relationsOf(hass)).not.toHaveLength(0);
    expect(() => store.forgetRelations()).not.toThrow();
  });
});

/** The work is measured, not the time: on a busy computer the same work takes longer. */
const PATIENCE_MS = 30_000;

describe("a large home", () => {
  /** About 4000 entities. 60 more are in 15 rooms and change up to 2800 times in the week. */
  function home(): HomeAssistant {
    const large = largeHome(3850);
    for (const entry of Object.values(large.entities)) entry.hidden = true;
    const rooms = fixtureHass({}, roomsWithSensors(15));
    return {
      ...large,
      states: { ...large.states, ...rooms.states },
      entities: { ...large.entities, ...rooms.entities },
      devices: { ...large.devices, ...rooms.devices },
    };
  }

  it("is asked only for what counts, in small parts", async () => {
    const { hass, asked } = server(home(), 4);
    expect(Object.keys(hass.states).length).toBeGreaterThan(4000);
    const store = await open();
    store.askForRelations(hass);
    await settle();
    // 45 switching and 15 measuring entities on 7 days.
    expect(asked).toHaveLength((3 + 4) * 7);
    expect(new Set(asked.flatMap(({ entity_ids }) => entity_ids)).size).toBe(60);
    expect(Math.max(...asked.map(({ entity_ids }) => entity_ids.length))).toBe(20);
  });

  it("decides quickly with each new state that there is nothing to do", async () => {
    const { hass } = server(home(), 4);
    const store = await open();
    store.askForRelations(hass);
    await settle();
    vi.advanceTimersByTime(HOUR);
    store.askForRelations(hass);
    vi.useRealTimers();
    vi.setSystemTime(END + HOUR);
    const block = await longestBlock(async () => {
      for (let index = 0; index < 1000; index += 1) store.askForRelations({ ...hass });
    });
    expect(block).toBeLessThan(limit(20));
  });

  it(
    "never blocks the main thread for long, also with meters that change every few seconds",
    async () => {
      vi.useRealTimers();
      const meters = [0, 1, 2, 3].map((index) => ({
        id: `sensor.power_${index}`,
        attributes: { device_class: "power" },
      }));
      const { hass } = server([...roomsWithSensors(15), ...meters]);
      const days = Array.from({ length: 7 }, (_, day) => END - (7 - day) * DAY);
      // Worked out before, because only the work of the page counts.
      const answers = new Map(
        days.map((from) => [
          from,
          Object.fromEntries(
            Object.keys(hass.states).map((id) => [
              id,
              id.startsWith("sensor.power")
                ? Array.from({ length: 20_000 }, (_, row) => ({
                    s: String(row % 50),
                    lu: from / 1000 + row * 4,
                  }))
                : rowsOf(id, pastOf(id, 200), from, from + DAY),
            ]),
          ),
        ]),
      );
      const callWS = async ({ start_time, entity_ids }: Question) => {
        const ofDay = answers.get(Date.parse(start_time))!;
        return Object.fromEntries(entity_ids.map((id) => [id, ofDay[id]]));
      };
      const later = setTimeout;
      // The rests between two questions would only make the test long.
      vi.stubGlobal("setTimeout", (run: () => void, ms = 0) => later(run, ms > 1000 ? ms : 0));
      const store = await open();
      const block = await longestBlock(async () => {
        vi.spyOn(Date, "now").mockReturnValue(END);
        store.forgetRelations();
        const done = new Promise<void>((resolve) => store.onRelations(resolve));
        store.askForRelations({ ...hass, callWS: callWS as unknown as HomeAssistant["callWS"] });
        await done;
      });
      expect(store.relationsOf(hass)).not.toHaveLength(0);
      expect(block).toBeLessThan(limit(50));
    },
    PATIENCE_MS,
  );
});
