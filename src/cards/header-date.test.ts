import type { LitElement } from "lit";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FakeConnection } from "../../test/connection";
import type { FixtureEntity } from "../../test/fixture";
import { EDITABLE } from "../../test/homes/parts";
import { find, findAll, mount, textOf, withState } from "../../test/mount";
import { topicHass } from "../../test/topics";
import { forgetDashboards } from "../core/shown-dashboard";
import type { HomeAssistant } from "../core/types";
import { HOME_CHIPS } from "./header-card";

const NOW = new Date("2026-12-29T17:30:00Z"); // Tuesday, 18:30 in Zurich
const MINUTE = 60_000;
const FAMILY = "calendar.family";
const WASTE = "calendar.waste";
const HOME = "todo.home";
const DATE = "Tue, Dec 29";

type Card = LitElement & {
  hass: HomeAssistant | undefined;
  setConfig(config: object): void;
};

const calendar = (id: string): FixtureEntity => ({ id, platform: "local_calendar" });
const list = (id: string, state: string): FixtureEntity => ({
  id,
  state,
  platform: "local_todo",
  attributes: { supported_features: EDITABLE },
});
const CALENDARS = [calendar(FAMILY), calendar(WASTE)];
const LISTS = [list(HOME, "2"), list("todo.garden", "1")];

const event = (summary: string, start: string, end: string) => ({ summary, start, end });
const film = event("Film night", "2026-12-29T20:30:00+01:00", "2026-12-29T22:30:00+01:00");
const birthday = event("Mia's birthday", "2026-12-29", "2026-12-30");
const dentist = event("Dentist", "2026-12-30T15:00:00+01:00", "2026-12-30T16:00:00+01:00");

let connection: FakeConnection;

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
  connection = new FakeConnection();
});
afterEach(() => {
  document.body.replaceChildren();
  forgetDashboards();
  vi.useRealTimers();
});

const homeWith = (entities: FixtureEntity[], language = "en"): HomeAssistant => ({
  ...topicHass(entities, { hall: "Hall" }, language),
  connection,
});
const show = (hass: HomeAssistant, options: object = {}): Promise<Card> =>
  mount<Card>("fh-header-card", {
    hass,
    config: { type: "", dashboard: { type: "x" }, next_event: true, ...options },
  });
const line = (element: Card): string => textOf(find(element, ".date"));
/** The calendars answer with these events, in their order; none stands for an error. */
async function answer(element: Card, ...events: (object[] | null)[]): Promise<void> {
  [FAMILY, WASTE].forEach((id, index) => connection.last(id).push(events[index] ?? null));
  await element.updateComplete;
}

describe("the line of the date with next_event", () => {
  it("shows the next event, and opens the page of today", async () => {
    const element = await show(homeWith(CALENDARS));
    await answer(element, [dentist, film], [birthday]);
    expect(line(element)).toBe(`${DATE} · 20:30 Film night`);
    expect(textOf(find(element, ".date strong"))).toBe("20:30 Film night");
    window.history.replaceState(null, "", "/full-house/home");
    find(element, "button.date").click();
    expect(window.location.pathname).toBe("/full-house/topic-today");
  });

  it("shows only the date, which is no button, until every calendar has answered", async () => {
    const element = await show(homeWith([...CALENDARS, ...LISTS]));
    const isDateAlone = (): void => {
      expect(line(element)).toBe(DATE);
      expect(findAll(element, "button.date")).toHaveLength(0);
    };
    isDateAlone();
    connection.last(FAMILY).push([dentist]);
    await element.updateComplete;
    isDateAlone();
    connection.last(WASTE).push([birthday]);
    await element.updateComplete;
    expect(line(element)).toBe(`${DATE} · All day Mia's birthday`);
  });

  it("shows how many tasks are open where there is no event", async () => {
    const element = await show(homeWith([...CALENDARS, ...LISTS]));
    await answer(element, [], []);
    expect(line(element)).toBe(`${DATE} · 3 tasks open`);
    element.hass = withState(element.hass!, HOME, "0");
    await element.updateComplete;
    expect(line(element)).toBe(`${DATE} · 1 task open`);
    element.hass = withState(element.hass!, "todo.garden", "0");
    await element.updateComplete;
    expect(line(element)).toBe(DATE);
    expect(findAll(element, "button.date")).toHaveLength(0);
    await answer(element, [film], []);
    expect(line(element)).toBe(`${DATE} · 20:30 Film night`);
  });

  it("shows the tasks at once where there is no calendar", async () => {
    const element = await show(homeWith(LISTS));
    expect(line(element)).toBe(`${DATE} · 3 tasks open`);
    expect(findAll(element, "button.date")).toHaveLength(1);
  });

  it("says quietly that a calendar is not readable, but only without a known event", async () => {
    const element = await show(homeWith([...CALENDARS, ...LISTS]));
    await answer(element, null, []);
    expect(line(element)).toBe(`${DATE} · A calendar is not readable`);
    expect(findAll(element, ".date strong")).toHaveLength(0);
    expect(findAll(element, "button.date")).toHaveLength(1);
    await answer(element, null, [dentist]);
    expect(line(element)).toBe(`${DATE} · Tomorrow 15:00 Dentist`);
  });

  it("speaks German", async () => {
    const element = await show(homeWith([...CALENDARS, ...LISTS], "de"));
    await answer(element, [dentist], []);
    expect(line(element)).toMatch(/^Di\.?, 29\. Dez\. · Morgen 15:00 Dentist$/);
    await answer(element, [], []);
    expect(line(element)).toMatch(/ · 3 Aufgaben offen$/);
    await answer(element, null, []);
    expect(line(element)).toMatch(/ · Ein Kalender ist nicht lesbar$/);
  });

  it("follows the time without a new state", async () => {
    const element = await show(homeWith(CALENDARS));
    await answer(element, [film], [dentist]);
    await vi.advanceTimersByTimeAsync(130 * MINUTE);
    expect(line(element)).toBe(`${DATE} · Now Film night`);
    await vi.advanceTimersByTimeAsync(120 * MINUTE);
    expect(line(element)).toBe(`${DATE} · Tomorrow 15:00 Dentist`);
  });

  it("shows a title as text only", async () => {
    const element = await show(homeWith(CALENDARS));
    await answer(element, [{ ...film, summary: "<i>x</i>" }], []);
    expect(line(element)).toBe(`${DATE} · 20:30 <i>x</i>`);
    expect(findAll(element, ".date i")).toHaveLength(0);
  });

  it("leaves out what only counts, unless it was chosen", async () => {
    const weeks = ["2027-01-04", "2027-01-11", "2027-01-18"].map((day, index) =>
      event(
        `Week ${index + 2}`,
        day,
        day.replace(/\d$/, (digit) => String(Number(digit) + 1)),
      ),
    );
    const element = await show(homeWith(CALENDARS));
    await answer(element, weeks, []);
    expect(line(element)).toBe(DATE);
    element.remove();
    const chosen = await show(homeWith(CALENDARS), {
      dashboard: { type: "x", topics: { show: [FAMILY] } },
    });
    await answer(chosen, weeks, []);
    expect(line(chosen)).toBe(`${DATE} · Mon Week 2`);
  });

  it("has nothing beside the date while the topic is hidden", async () => {
    const element = await show(homeWith([...CALENDARS, ...LISTS]), {
      dashboard: { type: "x", topics: { hide: ["today"] } },
    });
    expect(line(element)).toBe(DATE);
    expect(connection.subscriptions).toHaveLength(0);
  });

  it.each([
    ["without the option", { next_event: false }],
    ["without the date", { hide_date: true }],
    ["for a room", { room: "hall" }],
  ])("asks no calendar %s", async (_, options) => {
    const element = await show(homeWith([...CALENDARS, ...LISTS]), options);
    expect(connection.subscriptions).toHaveLength(0);
    expect(textOf(element.shadowRoot as unknown as Element)).not.toContain("tasks open");
    expect(findAll(element, "button.date")).toHaveLength(0);
  });

  it("stays as it was without the option", async () => {
    const element = await show(homeWith(CALENDARS), { next_event: undefined });
    expect(line(element)).toBe("Tuesday, December 29");
  });

  it("follows the lists also without any chip", async () => {
    const element = await show(homeWith(LISTS), { hide_chips: [...HOME_CHIPS] });
    element.hass = withState(element.hass!, HOME, "5");
    await element.updateComplete;
    expect(line(element)).toBe(`${DATE} · 6 tasks open`);
  });

  it("ends its subscriptions with the option and when it leaves the page", async () => {
    const element = await show(homeWith(CALENDARS));
    for (const { confirm } of connection.subscriptions) confirm();
    element.setConfig({ type: "", dashboard: { type: "x" } });
    await element.updateComplete;
    await vi.advanceTimersByTimeAsync(0);
    for (const { end } of connection.subscriptions) expect(end).toHaveBeenCalledTimes(1);

    element.setConfig({ type: "", dashboard: { type: "x" }, next_event: true });
    await element.updateComplete;
    connection.last(FAMILY).confirm();
    element.remove();
    await vi.advanceTimersByTimeAsync(0);
    expect(connection.last(FAMILY).end).toHaveBeenCalledTimes(1);
  });

  it("is text, not a button, where the page of today is gone", async () => {
    const callWS = (async () => ({ views: [{ path: "home" }] })) as HomeAssistant["callWS"];
    const element = await show({ ...homeWith(LISTS), callWS });
    await vi.advanceTimersByTimeAsync(0);
    await element.updateComplete;
    expect(line(element)).toBe(`${DATE} · 3 tasks open`);
    expect(findAll(element, "button.date, .date ha-icon")).toHaveLength(0);
  });
});
