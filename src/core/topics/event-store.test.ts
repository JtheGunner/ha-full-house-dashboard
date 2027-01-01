import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FakeConnection } from "../../../test/connection";
import { topicHass } from "../../../test/topics";
import type { HomeAssistant } from "../types";
import { eventsByDay } from "./calendar-days";
import {
  watchEachCalendar,
  watchEvents,
  type CalendarEvents,
  type CalendarsKnown,
} from "./event-store";
import { nextOne, nextThree, upcoming } from "./events";
import type { Span } from "./feed";

const FAMILY = "calendar.family";
const WASTE = "calendar.waste";
const NOW = new Date("2026-12-29T17:30:00Z");
const MINUTE = 60_000;

const dentist = {
  summary: "Dentist",
  start: "2026-12-30T15:00:00+01:00",
  end: "2026-12-30T16:00:00+01:00",
  all_day: false,
};
const paper = { summary: "Paper", start: "2026-12-31", end: "2027-01-01", all_day: true };

let connection: FakeConnection;
let hass: HomeAssistant;

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
  connection = new FakeConnection();
  hass = { ...topicHass([{ id: FAMILY }, { id: WASTE }]), connection };
});
afterEach(() => void vi.useRealTimers());

/** Watches, and keeps what it was told. */
function watch(calendars = [FAMILY], home = hass, span?: Span) {
  const told: CalendarEvents[] = [];
  const stop = watchEvents(home, calendars, (events) => told.push(events), span);
  return {
    told,
    stop,
    last: () => {
      const { state, events } = told.at(-1)!;
      return [state, ...events.map(({ title }) => title)];
    },
  };
}
const settle = () => vi.advanceTimersByTimeAsync(0);

describe("the subscriptions", () => {
  it("ask from the start of yesterday at home until 28 days from today", () => {
    watch();
    expect(connection.subscriptions.map(({ message }) => message)).toEqual([
      {
        type: "calendar/event/subscribe",
        entity_id: FAMILY,
        start: "2026-12-27T23:00:00.000Z",
        end: "2027-01-25T23:00:00.000Z",
      },
    ]);
  });

  it("ask for whole days also when the clock changes in between", () => {
    vi.setSystemTime("2026-03-10T12:00:00Z");
    watch();
    expect(connection.last(FAMILY).message).toMatchObject({
      start: "2026-03-08T23:00:00.000Z",
      end: "2026-04-06T22:00:00.000Z",
    });
  });

  it("are shared by all cards, also with a newer hass", () => {
    watch([FAMILY, WASTE]);
    watch([WASTE], { ...hass });
    watch([FAMILY, FAMILY]);
    expect(connection.subscriptions).toHaveLength(2);
  });

  it("go by the time zone of the newest card, from the next one on", async () => {
    watch();
    watch([FAMILY], { ...hass, config: { time_zone: "America/New_York" } });
    connection.last(FAMILY).refuse();
    await vi.advanceTimersByTimeAsync(30_000);
    expect(connection.of(FAMILY).map(({ message }) => message.start)).toEqual([
      "2026-12-27T23:00:00.000Z",
      "2026-12-28T05:00:00.000Z",
    ]);
  });

  it("belong to their connection", () => {
    const other = new FakeConnection();
    watch();
    watch([FAMILY], { ...hass, connection: other });
    expect(other.subscriptions).toHaveLength(1);
  });

  it("end when the last card has left, and leave no timer", async () => {
    const [first, second] = [watch([FAMILY, WASTE]), watch([FAMILY])];
    for (const { confirm } of connection.subscriptions) confirm();
    await settle();
    first.stop();
    first.stop();
    await settle();
    expect(connection.last(WASTE).end).toHaveBeenCalledTimes(1);
    expect(connection.last(FAMILY).end).not.toHaveBeenCalled();
    second.stop();
    second.stop();
    await settle();
    expect(connection.last(FAMILY).end).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("end also when they are confirmed only after everybody has left", async () => {
    const { stop, told } = watch();
    const { confirm, push, end } = connection.last(FAMILY);
    stop();
    confirm();
    await settle();
    expect(end).toHaveBeenCalledTimes(1);
    push([dentist]);
    expect(told).toHaveLength(1);
  });

  it("are not tried again when they are refused after everybody has left", async () => {
    const { stop, told } = watch();
    stop();
    connection.last(FAMILY).refuse();
    await vi.advanceTimersByTimeAsync(MINUTE);
    expect(connection.subscriptions).toHaveLength(1);
    expect(told).toHaveLength(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("may fail to end without anybody noticing", async () => {
    const { stop } = watch();
    const { confirm, end } = connection.last(FAMILY);
    end.mockRejectedValue(new Error("connection lost"));
    confirm();
    stop();
    await settle();
    expect(end).toHaveBeenCalledTimes(1);
  });

  it("begin anew for a card that comes back, whatever the earlier one does", async () => {
    const early = watch();
    early.stop();
    const late = watch();
    early.stop();
    connection.of(FAMILY)[0]!.refuse();
    await settle();
    expect(connection.of(FAMILY)).toHaveLength(2);
    connection.last(FAMILY).push([dentist]);
    expect(late.last()).toEqual(["ready", "Dentist"]);
  });
});

describe("the subscriptions for other days", () => {
  const march = { first: "2027-03-01", end: "2027-04-12" };

  it("ask for whole days at home, also when the clock changes in between", () => {
    watch([FAMILY], hass, march);
    expect(connection.last(FAMILY).message).toMatchObject({
      start: "2027-02-28T23:00:00.000Z",
      end: "2027-04-11T22:00:00.000Z",
    });
  });

  it("are apart from those for the next days, and shared by their own days", () => {
    const [usual, other, same] = [
      watch(),
      watch([FAMILY], hass, march),
      watch([FAMILY], hass, { ...march }),
    ];
    expect(connection.of(FAMILY)).toHaveLength(2);
    connection.of(FAMILY)[0]!.push([dentist]);
    connection.of(FAMILY)[1]!.push([]);
    expect([usual, other, same].map(({ last }) => last())).toEqual([
      ["ready", "Dentist"],
      ["ready"],
      ["ready"],
    ]);
  });

  it("end when nobody listens, and are not renewed at midnight", async () => {
    const card = watch([FAMILY], hass, march);
    connection.last(FAMILY).confirm();
    await settle();
    expect(vi.getTimerCount()).toBe(0);
    card.stop();
    await settle();
    expect(connection.last(FAMILY).end).toHaveBeenCalledTimes(1);
  });
});

describe("what a card is told", () => {
  it("is at once that events are loading, then what has arrived", () => {
    const card = watch();
    expect(card.told).toEqual([{ state: "loading", events: [], states: { [FAMILY]: "loading" } }]);
    connection.last(FAMILY).push([dentist]);
    expect(card.told.at(-1)).toEqual({
      state: "ready",
      events: [
        {
          calendar: FAMILY,
          title: "Dentist",
          start: dentist.start,
          end: dentist.end,
          isAllDay: false,
        },
      ],
      states: { [FAMILY]: "ready" },
    });
    connection.last(FAMILY).push([]);
    expect(card.last()).toEqual(["ready"]);
  });

  it("is at once what is known when it comes later", () => {
    watch();
    connection.last(FAMILY).push([dentist]);
    expect(watch().told).toHaveLength(1);
    expect(watch().last()).toEqual(["ready", "Dentist"]);
  });

  it("is loading until every calendar has answered, with the events so far", () => {
    const card = watch([FAMILY, WASTE]);
    connection.last(WASTE).push([paper]);
    expect(card.last()).toEqual(["loading", "Paper"]);
    connection.last(FAMILY).push([dentist]);
    expect(card.last()).toEqual(["ready", "Dentist", "Paper"]);
  });

  it("is nothing any more after it has left", () => {
    const [card] = [watch(), watch()];
    card.stop();
    connection.last(FAMILY).push([dentist]);
    expect(card.told).toHaveLength(1);
  });

  it("reaches the others when one of them cannot take it, and the error is reported", () => {
    const report = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const error = new Error("broken card");
    const stop = watchEvents(hass, [FAMILY], () => {
      throw error;
    });
    const card = watch();
    connection.last(FAMILY).push([dentist]);
    expect(card.last()).toEqual(["ready", "Dentist"]);
    expect(report.mock.calls.map((call) => call.at(-1))).toEqual([error, error]);
    report.mockRestore();
    // The broken one can leave as well.
    stop();
    card.stop();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("is ready without a calendar", () => {
    expect(watch([]).told).toEqual([{ state: "ready", events: [], states: {} }]);
  });

  it("leaves out events that cannot be read", () => {
    const card = watch();
    connection.last(FAMILY).push([null, { summary: "Broken" }, dentist, "text"]);
    expect(card.last()).toEqual(["ready", "Dentist"]);
  });
});

describe("an event that ended before today", () => {
  const film = {
    summary: "Film",
    start: "2026-12-28T21:00:00+01:00",
    end: "2026-12-29T00:00:00+01:00",
  };
  const trip = { summary: "Trip", start: "2026-12-28", end: "2026-12-29" };
  const eventsOfEach = () => {
    const told: CalendarsKnown[] = [];
    watchEachCalendar(hass, [FAMILY], (known) => told.push(known));
    connection.last(FAMILY).push([film, trip, dentist]);
    return told.at(-1)!.get(FAMILY)!.entries;
  };

  it("is known of its calendar, but shown by none of those that list events", () => {
    const events = eventsOfEach();
    expect(events.map(({ title }) => title)).toEqual(["Film", "Trip", "Dentist"]);
    const titles = (shown: { title: string }[]) => shown.map(({ title }) => title);
    expect(titles(upcoming(hass, events, NOW))).toEqual(["Dentist"]);
    expect(titles(nextThree(hass, events, NOW))).toEqual(["Dentist"]);
    expect(nextOne(hass, events, NOW)?.title).toBe("Dentist");
    const week = { first: "2026-12-29", end: "2027-01-05" };
    const byDay = eventsByDay(hass, events, week, { hidden: new Set(), chosen: new Set() });
    expect(titles([...byDay.values()].flat())).toEqual(["Dentist"]);
  });

  // As before the feed reached back: they could change which calendar only counts.
  it("is not told to those that list events", () => {
    const card = watch();
    connection.last(FAMILY).push([film, trip, dentist]);
    expect(card.last()).toEqual(["ready", "Dentist"]);
  });

  it("is told to a card that asks for those days", () => {
    const card = watch([FAMILY], hass, { first: "2026-12-22", end: "2027-01-19" });
    connection.last(FAMILY).push([film, trip, dentist]);
    expect(card.last()).toEqual(["ready", "Film", "Trip", "Dentist"]);
  });

  it("is told when it ended earlier today", () => {
    const card = watch();
    connection.last(FAMILY).push([
      { summary: "Run", start: "2026-12-28T23:30:00+01:00", end: "2026-12-29T00:30:00+01:00" },
      { summary: "Fair", start: "2026-12-27", end: "2026-12-30" },
      { summary: "Call", start: "2026-12-29", end: "2026-12-29" },
    ]);
    expect(card.last()).toEqual(["ready", "Run", "Fair", "Call"]);
  });
});

describe("what a card is told of each calendar", () => {
  function watchEach(home = hass) {
    const told: CalendarsKnown[] = [];
    const stop = watchEachCalendar(home, [FAMILY, WASTE, FAMILY], (known) => told.push(known));
    const last = () =>
      [...told.at(-1)!].map(([calendar, { state, entries }]) => [
        calendar,
        state,
        ...entries.map(({ title }) => title),
      ]);
    return { told, stop, last };
  }

  it("keeps what is ready while the other is loading or has failed", async () => {
    const card = watchEach();
    expect(card.last()).toEqual([
      [FAMILY, "loading"],
      [WASTE, "loading"],
    ]);
    connection.last(FAMILY).push([dentist]);
    expect(card.last()).toEqual([
      [FAMILY, "ready", "Dentist"],
      [WASTE, "loading"],
    ]);
    connection.last(WASTE).refuse();
    await settle();
    expect(card.last()).toEqual([
      [FAMILY, "ready", "Dentist"],
      [WASTE, "failed"],
    ]);
    expect(connection.subscriptions).toHaveLength(2);
    card.stop();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("is known also without a connection", () => {
    const attributes = {
      message: "Dentist",
      start_time: "2026-12-30 15:00:00",
      end_time: "2026-12-30 16:00:00",
      all_day: false,
    };
    const offline = topicHass([
      { id: FAMILY, state: "off", attributes },
      { id: WASTE, state: "unavailable" },
    ]);
    const card = watchEach(offline);
    expect(card.told).toHaveLength(1);
    expect(card.last()).toEqual([
      [FAMILY, "ready", "Dentist"],
      [WASTE, "failed"],
    ]);
    card.stop();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("a calendar that fails", () => {
  it("leaves the others", async () => {
    const card = watch([FAMILY, WASTE]);
    connection.last(FAMILY).refuse();
    connection.last(WASTE).push([paper]);
    await settle();
    expect(card.last()).toEqual(["failed", "Paper"]);
  });

  it("says so as soon as all have answered or failed", async () => {
    const card = watch([FAMILY, WASTE]);
    connection.last(FAMILY).refuse();
    await settle();
    expect(card.last()).toEqual(["loading"]);
    connection.last(WASTE).push(null);
    expect(card.last()).toEqual(["failed"]);
  });

  it.each([null, undefined, "text", {}])("has failed with %j instead of a list", (events) => {
    const card = watch();
    connection.last(FAMILY).push([dentist]);
    connection.last(FAMILY).push(events);
    expect(card.last()).toEqual(["failed"]);
  });

  it("is tried again every 30 seconds and then shown", async () => {
    const card = watch();
    connection.last(FAMILY).refuse();
    await vi.advanceTimersByTimeAsync(29_999);
    expect(connection.of(FAMILY)).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(connection.of(FAMILY)).toHaveLength(2);
    expect(card.last()).toEqual(["failed"]);
    connection.last(FAMILY).refuse();
    await vi.advanceTimersByTimeAsync(30_000);
    expect(connection.of(FAMILY)).toHaveLength(3);
    connection.last(FAMILY).push([dentist]);
    expect(card.last()).toEqual(["ready", "Dentist"]);
    await vi.advanceTimersByTimeAsync(MINUTE);
    expect(connection.of(FAMILY)).toHaveLength(3);
  });

  it("ends the subscription that could not read its events before the next", async () => {
    watch();
    connection.last(FAMILY).confirm();
    connection.last(FAMILY).push(null);
    connection.last(FAMILY).push(null);
    await vi.advanceTimersByTimeAsync(30_000);
    expect(connection.of(FAMILY)).toHaveLength(2);
    expect(connection.of(FAMILY)[0]!.end).toHaveBeenCalledTimes(1);
  });

  it("is not tried again when its events arrive by themselves", async () => {
    const card = watch();
    connection.last(FAMILY).push(null);
    connection.last(FAMILY).push([dentist]);
    await vi.advanceTimersByTimeAsync(MINUTE);
    expect(connection.of(FAMILY)).toHaveLength(1);
    expect(card.last()).toEqual(["ready", "Dentist"]);
  });

  it("is not tried again when nobody watches", async () => {
    const { stop } = watch();
    connection.last(FAMILY).refuse();
    await settle();
    stop();
    expect(vi.getTimerCount()).toBe(0);
    await vi.advanceTimersByTimeAsync(MINUTE);
    expect(connection.of(FAMILY)).toHaveLength(1);
  });
});

describe("a calendar whose integration is loaded again", () => {
  const without = (state?: string): HomeAssistant => ({
    ...hass,
    states: state ? { ...hass.states, [FAMILY]: { ...hass.states[FAMILY]!, state } } : {},
  });

  it.each([
    ["unavailable", "unavailable"],
    ["missing", undefined],
  ])("is subscribed once more when it was %s, and keeps its events", async (_name, state) => {
    const [first, second] = [watch(), watch()];
    const old = connection.last(FAMILY);
    old.confirm();
    old.push([dentist]);
    watch([FAMILY], without(state));
    watch([FAMILY], without(state));
    expect(connection.of(FAMILY)).toHaveLength(1);
    watch();
    watch();
    expect(connection.of(FAMILY)).toHaveLength(2);
    await settle();
    expect(old.end).toHaveBeenCalledTimes(1);
    for (const card of [first, second]) expect(card.last()).toEqual(["ready", "Dentist"]);
    connection.last(FAMILY).push([paper]);
    for (const card of [first, second]) expect(card.last()).toEqual(["ready", "Paper"]);
  });

  it("is asked at once when it appears, not only after 30 seconds", async () => {
    watch([FAMILY], without());
    connection.last(FAMILY).refuse();
    await settle();
    watch();
    expect(connection.of(FAMILY)).toHaveLength(2);
    connection.last(FAMILY).push([dentist]);
    await vi.advanceTimersByTimeAsync(MINUTE);
    expect(connection.of(FAMILY)).toHaveLength(2);
  });

  it("keeps its events for one more try when it is not ready yet", async () => {
    const card = watch();
    connection.last(FAMILY).push([dentist]);
    watch([FAMILY], without("unavailable"));
    watch();
    connection.last(FAMILY).refuse();
    await settle();
    expect(card.last()).toEqual(["ready", "Dentist"]);
  });
});

describe("a connection that is lost", () => {
  /** A card with the dentist, whose subscription is confirmed. */
  async function shown() {
    const card = watch();
    connection.last(FAMILY).confirm();
    connection.last(FAMILY).push([dentist]);
    await settle();
    return card;
  }

  it("is left to the store, so that it learns of a refusal", () => {
    watch();
    expect(connection.last(FAMILY).options).toEqual({ resubscribe: false });
  });

  it("is subscribed once when it is back, and keeps the known events until then", async () => {
    const card = await shown();
    const old = connection.last(FAMILY);
    connection.close();
    await vi.advanceTimersByTimeAsync(MINUTE);
    expect(connection.of(FAMILY)).toHaveLength(1);
    connection.reopen();
    expect(connection.of(FAMILY)).toHaveLength(2);
    expect(card.last()).toEqual(["ready", "Dentist"]);
    connection.last(FAMILY).push([paper]);
    expect(card.last()).toEqual(["ready", "Paper"]);
    // Its number may belong to another subscription by now.
    card.stop();
    await settle();
    expect(old.end).not.toHaveBeenCalled();
  });

  it("keeps the known events while a calendar is not ready after a restart", async () => {
    const card = await shown();
    connection.close();
    connection.reopen();
    connection.last(FAMILY).refuse();
    await vi.advanceTimersByTimeAsync(29_999);
    expect(card.last()).toEqual(["ready", "Dentist"]);
    expect(connection.of(FAMILY)).toHaveLength(2);
    await vi.advanceTimersByTimeAsync(1);
    expect(connection.of(FAMILY)).toHaveLength(3);
    connection.last(FAMILY).push([paper]);
    expect(card.last()).toEqual(["ready", "Paper"]);
    connection.last(FAMILY).push(null);
    expect(card.last()).toEqual(["failed"]);
  });

  it("has failed when the calendar is refused a second time", async () => {
    const card = await shown();
    connection.close();
    connection.reopen();
    connection.last(FAMILY).refuse();
    await vi.advanceTimersByTimeAsync(30_000);
    connection.last(FAMILY).refuse();
    await settle();
    expect(card.last()).toEqual(["failed"]);
    await vi.advanceTimersByTimeAsync(30_000);
    connection.last(FAMILY).push([dentist]);
    expect(card.last()).toEqual(["ready", "Dentist"]);
  });

  it("is no failure of a calendar that has not answered yet", async () => {
    const card = watch();
    connection.close();
    await settle();
    expect(card.last()).toEqual(["loading"]);
    connection.reopen();
    expect(connection.of(FAMILY)).toHaveLength(2);
    connection.last(FAMILY).refuse();
    await settle();
    expect(card.last()).toEqual(["failed"]);
  });

  it("is not used while it is away: by a new card, a retry or at midnight", async () => {
    watch();
    connection.last(FAMILY).refuse();
    await settle();
    connection.close();
    watch([WASTE]);
    await vi.advanceTimersByTimeAsync(24 * 60 * MINUTE);
    expect(connection.subscriptions).toHaveLength(1);
    connection.reopen();
    expect(connection.of(FAMILY)).toHaveLength(2);
    expect(connection.of(WASTE)).toHaveLength(1);
    expect(connection.last(WASTE).message.start).toBe("2026-12-28T23:00:00.000Z");
    await vi.advanceTimersByTimeAsync(MINUTE);
    expect(connection.subscriptions).toHaveLength(3);
  });

  it("costs nothing when nobody watches any more", async () => {
    const card = await shown();
    connection.last(FAMILY).end.mockRejectedValue(new Error("connection lost"));
    connection.close();
    card.stop();
    await settle();
    expect(connection.listeners.size).toBe(0);
    expect(vi.getTimerCount()).toBe(0);
    connection.reopen();
    expect(connection.of(FAMILY)).toHaveLength(1);
  });

  it("is left to the connection of a frontend that does not tell when it is back", () => {
    const { subscriptions } = connection;
    const old = {
      subscribeEvents: connection.subscribeEvents,
      subscribeMessage: connection.subscribeMessage.bind(connection),
    };
    const card = watch([FAMILY], { ...hass, connection: old });
    expect(subscriptions[0]!.options).toEqual({ resubscribe: true });
    subscriptions[0]!.push([dentist]);
    expect(card.last()).toEqual(["ready", "Dentist"]);
    card.stop();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("at midnight at home", () => {
  const midnight = new Date("2026-12-29T23:00:00Z").getTime();
  const toMidnight = (): Promise<unknown> => vi.advanceTimersByTimeAsync(midnight - Date.now());

  it("asks for the new days, and shows what is known until they arrive", async () => {
    const card = watch();
    const old = connection.last(FAMILY);
    old.confirm();
    old.push([dentist]);
    await vi.advanceTimersByTimeAsync(midnight - Date.now() - 1);
    expect(connection.of(FAMILY)).toHaveLength(1);
    await toMidnight();
    expect(connection.of(FAMILY)).toHaveLength(2);
    expect(connection.last(FAMILY).message).toMatchObject({
      start: "2026-12-28T23:00:00.000Z",
      end: "2027-01-26T23:00:00.000Z",
    });
    expect(old.end).toHaveBeenCalledTimes(1);
    expect(card.last()).toEqual(["ready", "Dentist"]);
    old.push([]);
    expect(card.last()).toEqual(["ready", "Dentist"]);
    connection.last(FAMILY).push([paper]);
    expect(card.last()).toEqual(["ready", "Paper"]);
  });

  it("does so every day, also on one with 23 hours", async () => {
    vi.setSystemTime("2026-03-28T12:00:00Z");
    watch();
    await vi.advanceTimersByTimeAsync(2.5 * 24 * 60 * MINUTE);
    expect(connection.of(FAMILY).map(({ message }) => message.start)).toEqual([
      "2026-03-26T23:00:00.000Z",
      "2026-03-27T23:00:00.000Z",
      "2026-03-28T23:00:00.000Z",
      "2026-03-29T22:00:00.000Z",
    ]);
  });

  it("does not try a failed calendar twice", async () => {
    vi.setSystemTime(midnight - 10_000);
    watch();
    connection.last(FAMILY).refuse();
    await vi.advanceTimersByTimeAsync(MINUTE);
    expect(connection.of(FAMILY)).toHaveLength(2);
  });
});

describe("without a connection", () => {
  const next = (message: string, start_time: string, end_time: string, all_day: boolean) => ({
    message,
    start_time,
    end_time,
    all_day,
  });
  const offline = (attributes: Record<string, unknown>[], state = "off"): HomeAssistant =>
    topicHass(
      attributes.map((of, index) => ({ id: [FAMILY, WASTE][index]!, state, attributes: of })),
    );

  it("shows the next event that each calendar has in its attributes", () => {
    const home = offline([
      next("Dentist", "2026-12-30 15:00:00", "2026-12-30 16:00:00", false),
      next("Paper", "2026-12-31 00:00:00", "2027-01-01 00:00:00", true),
    ]);
    const card = watch([FAMILY, WASTE], home);
    expect(card.told).toHaveLength(1);
    expect(card.last()).toEqual(["ready", "Dentist", "Paper"]);
    expect(card.told[0]!.events[0]!.start).toBe("2026-12-30T14:00:00.000Z");
    card.stop();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("is ready when there is none within 28 days", () => {
    const late = next("Fair", "2027-01-26 00:00:00", "2027-01-27 00:00:00", true);
    const last = next("Paper", "2027-01-25 00:00:00", "2027-01-26 00:00:00", true);
    expect(watch([FAMILY], offline([{}])).last()).toEqual(["ready"]);
    expect(watch([FAMILY, WASTE], offline([late, last])).last()).toEqual(["ready", "Paper"]);
  });

  it("has failed when no calendar can be reached", () => {
    expect(watch([FAMILY], offline([{}], "unavailable")).last()).toEqual(["failed"]);
    expect(watch(["calendar.gone"], offline([])).last()).toEqual(["failed"]);
  });
});
