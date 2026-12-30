import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FakeConnection } from "../../../test/connection";
import { recordCalls } from "../../../test/mount";
import { topicHass } from "../../../test/topics";
import type { HomeAssistant } from "../types";
import {
  dueWords,
  openCount,
  openTasks,
  setDone,
  toTasks,
  watchTasks,
  type ListTasks,
  type Task,
} from "./tasks";

const NOW = new Date("2026-12-29T17:30:00Z"); // Tuesday, 18:30 in Zurich
const HOME = "todo.home";
const GARDEN = "todo.garden";

const item = (uid: string, rest: object = {}) => ({
  uid,
  summary: `Task ${uid}`,
  status: "needs_action",
  due: null,
  description: null,
  completed: null,
  ...rest,
});
const task = (uid: string, rest: Partial<Task> = {}): Task => ({
  list: HOME,
  uid,
  title: `Task ${uid}`,
  isDone: false,
  ...rest,
});

let connection: FakeConnection;
let hass: HomeAssistant;

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
  connection = new FakeConnection();
  hass = {
    ...topicHass([
      { id: HOME, state: "3" },
      { id: GARDEN, state: "1" },
    ]),
    connection,
  };
});
afterEach(() => void vi.useRealTimers());

describe("toTasks", () => {
  it("reads what Home Assistant sends of a list", () => {
    expect(
      toTasks(HOME, [
        item("a"),
        item("b", { summary: " Water plants ", status: "completed", due: "2026-12-30" }),
      ]),
    ).toEqual([task("a"), task("b", { title: "Water plants", due: "2026-12-30", isDone: true })]);
  });

  it.each([
    "2026-12-30",
    "2026-12-30T15:00:00+01:00",
    "2026-12-30T14:00:00Z",
    "2026-12-30T15:00:00",
    "2026-12-30T15:00:00.123456",
  ])("takes %s as a due date", (due) => {
    expect(toTasks(HOME, [item("a", { due })])).toEqual([task("a", { due })]);
  });

  it.each([null, undefined, 5, {}, "", "soon", "2026-02-31", "2026-12-30T25:00:00"])(
    "keeps a task whose due date is %j, without it",
    (due) => expect(toTasks(HOME, [item("a", { due })])).toEqual([task("a")]),
  );

  it.each([
    ["nothing", null],
    ["a text", "Task"],
    ["no title", item("a", { summary: null })],
    ["an empty title", item("a", { summary: " " })],
    ["a title that is no text", item("a", { summary: { toString: 1 } })],
    // Home Assistant does not count it as open either.
    ["no status", item("a", { status: null })],
    ["an unknown status", item("a", { status: "in_process" })],
  ])("leaves out %s", (_name, raw) => {
    expect(toTasks(HOME, [raw, item("b")])).toEqual([task("b")]);
  });

  it("names one without an id by its title, as Home Assistant finds it that way", () => {
    expect(toTasks(HOME, [item("", { uid: null, summary: "Milk " })])).toEqual([
      task("Milk ", { title: "Milk" }),
    ]);
  });

  it("keeps two of the same title apart, but not two of the same id", () => {
    const [a, b] = [item("a", { summary: "Milk" }), item("b", { summary: "Milk" })];
    expect(toTasks(HOME, [a, b, a])!.map(({ uid }) => uid)).toEqual(["a", "b"]);
  });

  it.each([null, undefined, "text", {}])("cannot read %j", (items) => {
    expect(toTasks(HOME, items)).toBeUndefined();
  });
});

describe("watchTasks", () => {
  function watch(lists = [HOME, GARDEN], home = hass) {
    const told: ListTasks[][] = [];
    const stop = watchTasks(home, lists, (known) => told.push(known));
    return {
      told,
      stop,
      last: () => told.at(-1)!.map(({ state, tasks }) => [state, ...tasks.map(({ uid }) => uid)]),
    };
  }

  it("subscribes to every list once for all cards, and tells each list for itself", async () => {
    const card = watch();
    watch([GARDEN, GARDEN]);
    expect(connection.subscriptions.map(({ message }) => message)).toEqual([
      { type: "todo/item/subscribe", entity_id: HOME },
      { type: "todo/item/subscribe", entity_id: GARDEN },
    ]);
    expect(card.told[0]).toEqual([
      { list: HOME, state: "loading", tasks: [] },
      { list: GARDEN, state: "loading", tasks: [] },
    ]);
    connection.last(HOME).pushItems([item("a")]);
    expect(card.last()).toEqual([["ready", "a"], ["loading"]]);
    connection.last(GARDEN).refuse();
    await vi.advanceTimersByTimeAsync(0);
    expect(card.last()).toEqual([["ready", "a"], ["failed"]]);
  });

  it("tries a list again that is not ready, and leaves nothing behind", async () => {
    const card = watch([HOME]);
    connection.last(HOME).refuse();
    await vi.advanceTimersByTimeAsync(30_000);
    connection.last(HOME).confirm();
    connection.last(HOME).pushItems([item("a")]);
    expect(card.last()).toEqual([["ready", "a"]]);
    // Tasks need no renewal at midnight.
    expect(vi.getTimerCount()).toBe(0);
    card.stop();
    await vi.advanceTimersByTimeAsync(0);
    expect(connection.last(HOME).end).toHaveBeenCalledTimes(1);
    expect(connection.listeners.size).toBe(0);
  });

  it("subscribes anew after a restart and keeps what is known until then", () => {
    const card = watch([HOME]);
    connection.last(HOME).pushItems([item("a")]);
    connection.close();
    connection.reopen();
    expect(connection.of(HOME)).toHaveLength(2);
    expect(card.last()).toEqual([["ready", "a"]]);
  });

  it("subscribes once more when a list comes back, and keeps what is known until then", () => {
    const card = watch([HOME]);
    connection.last(HOME).pushItems([item("a")]);
    const away = { ...hass.states[HOME]!, state: "unavailable" };
    watch([HOME], { ...hass, states: { ...hass.states, [HOME]: away } });
    expect(connection.of(HOME)).toHaveLength(1);
    watch([HOME]);
    expect(connection.of(HOME)).toHaveLength(2);
    expect(card.last()).toEqual([["ready", "a"]]);
    connection.last(HOME).pushItems([item("b")]);
    expect(card.last()).toEqual([["ready", "b"]]);
  });

  it("has failed with an answer that is no list", () => {
    const card = watch([HOME]);
    connection.last(HOME).pushItems(null);
    expect(card.last()).toEqual([["failed"]]);
  });

  it("cannot read a list without a connection, and says so once", () => {
    const card = watch([HOME], { ...hass, connection: undefined });
    expect(card.told).toEqual([[{ list: HOME, state: "failed", tasks: [] }]]);
    card.stop();
  });
});

describe("setDone", () => {
  it("ticks off and brings back by the id", async () => {
    const calls = recordCalls(hass);
    await setDone(hass, task("a"), true);
    await setDone(hass, task("a"), false);
    expect(calls).toEqual(
      ["completed", "needs_action"].map((status) => ({
        domain: "todo",
        service: "update_item",
        data: { entity_id: HOME, item: "a", status },
      })),
    );
  });
});

describe("openTasks", () => {
  it("has the due ones first by day and time, the others in the order of the list", () => {
    const sorted = openTasks(hass, [
      task("later"),
      task("done", { isDone: true, due: "2026-12-29" }),
      task("evening", { due: "2026-12-30T20:00:00" }),
      task("noon", { due: "2026-12-30T11:00:00Z" }),
      task("day", { due: "2026-12-30" }),
      task("last"),
      task("past", { due: "2026-12-01" }),
    ]);
    expect(sorted.map(({ uid }) => uid)).toEqual([
      "past",
      "day",
      "noon",
      "evening",
      "later",
      "last",
    ]);
  });
});

describe("openCount", () => {
  it("adds up the lists, without those that cannot be read", () => {
    const home = topicHass([
      { id: "todo.a", state: "2" },
      { id: "todo.b", state: "unavailable" },
      { id: "todo.c", state: "unknown" },
      { id: "todo.d", state: "1" },
    ]);
    expect(openCount(home, ["todo.a", "todo.b", "todo.c", "todo.d", "todo.gone"])).toBe(3);
    expect(openCount(home, [])).toBe(0);
  });
});

describe("dueWords", () => {
  const words = (due?: string) => dueWords(hass, task("a", { due }), NOW);

  it("name the day and the time at home", () => {
    expect(words("2026-12-29")).toEqual({ day: "Today", isOverdue: false });
    expect(words("2026-12-29T19:00:00Z")).toEqual({
      day: "Today",
      time: "20:00",
      isOverdue: false,
    });
    expect(words("2026-12-30T00:30:00")).toEqual({
      day: "Tomorrow",
      time: "00:30",
      isOverdue: false,
    });
    expect(words("2027-01-01")?.day).toBe("Friday");
    expect(words("2027-01-05")?.day).toBe("Tue, Jan 5");
    expect(words()).toBeUndefined();
  });

  it("say what is overdue, with the date also within the last week", () => {
    expect(words("2026-12-28")).toEqual({ day: "Mon, Dec 28", isOverdue: true });
    expect(words("2026-12-29T18:30:00")).toMatchObject({ day: "Today", isOverdue: true });
    expect(dueWords(hass, task("a", { due: "2026-12-28", isDone: true }), NOW)?.isOverdue).toBe(
      false,
    );
    expect(words("2026-12-29T18:31:00")).toMatchObject({ day: "Today", isOverdue: false });
  });
});
