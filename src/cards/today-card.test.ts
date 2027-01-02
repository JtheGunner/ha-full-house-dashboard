import type { LitElement } from "lit";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FakeConnection } from "../../test/connection";
import type { FixtureEntity } from "../../test/fixture";
import { EDITABLE } from "../../test/homes/parts";
import { find, findAll, mount, recordCalls, textOf, withState } from "../../test/mount";
import { topicHass } from "../../test/topics";
import { forgetDashboards } from "../core/shown-dashboard";
import type { HomeAssistant } from "../core/types";

const NOW = new Date("2026-12-29T17:30:00Z"); // Tuesday, 18:30 in Zurich
const MINUTE = 60_000;
const DASHBOARD = { type: "x" };
const FAMILY = "calendar.family";
const WASTE = "calendar.waste";
const HOME = "todo.home";
const GARDEN = "todo.garden";
const CAN_TICK = EDITABLE + 4;

type Card = LitElement & { hass: HomeAssistant | undefined };

const calendar = (id: string, name: string): FixtureEntity => ({
  id,
  platform: "local_calendar",
  attributes: { friendly_name: name },
});
const list = (id: string, name: string, state = "3", features = CAN_TICK): FixtureEntity => ({
  id,
  state,
  platform: "local_todo",
  attributes: { friendly_name: name, supported_features: features },
});
const CALENDARS = [calendar(FAMILY, "Family"), calendar(WASTE, "Waste")];
const LISTS = [list(HOME, "Household"), list(GARDEN, "Garden", "1")];

const event = (summary: string, start: string, end: string) => ({ summary, start, end });
const film = event("Film night", "2026-12-29T20:30:00+01:00", "2026-12-29T22:30:00+01:00");
const birthday = event("Mia's birthday", "2026-12-29", "2026-12-30");
const dentist = event("Dentist", "2026-12-30T15:00:00+01:00", "2026-12-30T16:00:00+01:00");
const item = (uid: string, rest: object = {}) => ({
  uid,
  summary: `Task ${uid}`,
  status: "needs_action",
  due: null,
  ...rest,
});
const items = (...uids: string[]) => uids.map((uid) => item(uid));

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
  ...topicHass(entities, {}, language),
  connection,
});
const show = (tag: string, hass: HomeAssistant): Promise<Card> =>
  mount<Card>(tag, { hass, config: { type: "", dashboard: DASHBOARD } });
/** Lets refused subscriptions and answered calls arrive, then draws. */
async function settle(element: Card): Promise<void> {
  await vi.advanceTimersByTimeAsync(0);
  await element.updateComplete;
}
async function update(element: Card, hass: HomeAssistant): Promise<void> {
  element.hass = hass;
  await element.updateComplete;
}
const reopen = async (element: Card): Promise<void> => {
  element.remove();
  document.body.append(element);
  await element.updateComplete;
};

describe("fh-today-card", () => {
  it("follows the saved dashboard while it has no configuration of its own", async () => {
    const strategy = { type: "custom:full-house", hide: [FAMILY] };
    const callWS = (async () => ({ strategy })) as HomeAssistant["callWS"];
    const element = await mount<Card>("fh-today-card", {
      hass: { ...homeWith(CALENDARS), callWS },
      config: { type: "" },
    });
    const { end } = connection.last(FAMILY);
    connection.last(FAMILY).confirm();
    await settle(element);
    await settle(element);
    expect(end).toHaveBeenCalled();
    expect(connection.of(WASTE)).toHaveLength(1);
  });

  const card = (hass: HomeAssistant): Promise<Card> => show("fh-today-card", hass);
  /** The rows that say something. */
  const rows = (element: Element): string[] =>
    findAll(element, "li:not([aria-hidden])").map((row) =>
      [...row.querySelectorAll(".when, .name, .label")].map(textOf).filter(Boolean).join(" | "),
    );
  const count = (element: Element): number => findAll(element, "li").length;
  const heading = (element: Element): string => textOf(find(element, ".head"));

  it("shows the next events, and opens its page", async () => {
    const element = await card(homeWith(CALENDARS));
    connection.last(FAMILY).push([dentist, film]);
    connection.last(WASTE).push([birthday]);
    await element.updateComplete;
    expect(heading(element)).toBe("Today");
    expect(rows(element)).toEqual([
      "All day | Mia's birthday | Waste",
      "20:30 | Film night | in 2 h",
      "Tomorrow | Dentist | 15:00",
    ]);
    window.history.replaceState(null, "", "/full-house/home");
    const button = find(element, "button");
    expect(button.getAttribute("aria-label")).toBe("Today");
    button.click();
    expect(window.location.pathname).toBe("/full-house/topic-today");
  });

  it("has the name that the user chose for Today", async () => {
    const dashboard = { type: "x", topics: { names: { today: "Agenda" } } };
    const element = await mount<Card>("fh-today-card", {
      hass: homeWith(CALENDARS),
      config: { type: "", dashboard },
    });
    expect(textOf(find(element, "h2"))).toBe("Agenda");
    expect(find(element, "button").getAttribute("aria-label")).toBe("Agenda");
  });

  it("has three rows of the same lines in every state", async () => {
    const element = await card(homeWith(CALENDARS));
    const check = (...expected: string[]): void => {
      expect(rows(element)).toEqual(expected);
      expect(count(element)).toBe(3);
      for (const row of findAll(element, "li"))
        expect([...row.children].map(({ className }) => className)).toEqual([
          "when",
          "name",
          "label",
        ]);
    };
    check("Loading …");
    connection.last(WASTE).push([]);
    for (const events of [[film], [film, dentist], [film, dentist, birthday]]) {
      connection.last(FAMILY).push(events);
      await element.updateComplete;
      expect(rows(element)).toHaveLength(events.length);
      expect(count(element)).toBe(3);
    }
    connection.last(FAMILY).push([]);
    await element.updateComplete;
    check("Nothing planned");
    connection.last(FAMILY).push(null);
    connection.last(WASTE).push(null);
    await element.updateComplete;
    check("A calendar cannot be read");
    // Nobody knows whether something is planned in it.
    connection.last(WASTE).push([]);
    await element.updateComplete;
    check("A calendar cannot be read");
    connection.last(WASTE).push([dentist]);
    await element.updateComplete;
    expect(rows(element)).toHaveLength(1);
    expect(count(element)).toBe(3);
  });

  it("gives an empty part the height of its line, so that a row does not grow", async () => {
    const element = await card(homeWith(CALENDARS));
    for (const part of [".when", ".name", ".label"]) {
      const { lineHeight, minHeight, fontSize } = getComputedStyle(find(element, part));
      expect(Number(lineHeight), part).toBeGreaterThan(1);
      expect(minHeight, part).toBe(`calc(${lineHeight} * ${fontSize})`);
    }
  });

  it("speaks German", async () => {
    const element = await card(homeWith([...CALENDARS, ...LISTS], "de"));
    for (const { push } of connection.subscriptions) push([]);
    await element.updateComplete;
    expect([heading(element), ...rows(element)]).toEqual([
      "Heute 4 Aufgaben offen",
      "Nichts geplant",
    ]);
  });

  it("keeps a long title on one line and shows it as text only", async () => {
    const element = await card(homeWith(CALENDARS));
    const long = "<b>x</b>".padEnd(120, "x");
    connection.last(FAMILY).push([{ ...film, summary: long }]);
    await element.updateComplete;
    expect(textOf(find(element, ".name"))).toBe(long);
    expect(findAll(element, "b")).toHaveLength(0);
    for (const part of [".when", ".name", ".label"]) {
      const { whiteSpace, overflow } = getComputedStyle(find(element, part));
      expect([whiteSpace, overflow], part).toEqual(["nowrap", "hidden"]);
    }
  });

  it("counts the open tasks by the states of the lists, without a subscription", async () => {
    const hass = homeWith([...CALENDARS, ...LISTS]);
    const element = await card(hass);
    expect(heading(element)).toBe("Today 4 tasks open");
    expect(connection.of(HOME)).toHaveLength(0);
    await update(element, withState(element.hass!, HOME, "0"));
    expect(heading(element)).toBe("Today 1 task open");
    await update(element, withState(element.hass!, GARDEN, "unavailable"));
    expect(heading(element)).toBe("Today");
  });

  describe("without a calendar", () => {
    it("shows up to three open tasks, the due ones first", async () => {
      const element = await card(homeWith(LISTS));
      expect(rows(element)).toEqual(["Loading …"]);
      connection
        .last(HOME)
        .pushItems([...items("a", "b"), item("c", { due: "2026-12-30T15:00:00" })]);
      connection.last(GARDEN).pushItems([item("d", { due: "2026-12-28" })]);
      await element.updateComplete;
      expect(rows(element)).toEqual([
        "Overdue | Task d | Garden",
        "Tomorrow | Task c | 15:00 · Household",
        "No date | Task a | Household",
      ]);
      expect(count(element)).toBe(3);
    });

    it("says that there are none only when every list can be read", async () => {
      const element = await card(homeWith(LISTS));
      connection.last(HOME).pushItems([item("a", { status: "completed" })]);
      connection.last(GARDEN).pushItems([]);
      await element.updateComplete;
      expect(rows(element)).toEqual(["No open tasks"]);
      await update(element, withState(element.hass!, GARDEN, "unavailable"));
      expect(rows(element)).toEqual(["The tasks cannot be read"]);
      await update(element, withState(element.hass!, GARDEN, "0"));
      connection.last(GARDEN).pushItems([]);
      connection.last(GARDEN).pushItems(null);
      await element.updateComplete;
      expect(rows(element)).toEqual(["The tasks cannot be read"]);
      expect(count(element)).toBe(3);
    });
  });

  const paper = (day: string): FixtureEntity => ({
    id: "sensor.paper",
    state: day,
    key: "paper_waste_pickup",
    name: "Paper",
    attributes: { device_class: "date" },
  });

  it("has the collection of waste among the events once it is due", async () => {
    const element = await card(homeWith([CALENDARS[0]!, paper("2026-12-30")]));
    connection.last(FAMILY).push([film]);
    await element.updateComplete;
    expect(rows(element)[1]).toMatch(/^Tomorrow \| Paper/);
    await update(element, withState(element.hass!, "sensor.paper", "2027-01-05"));
    expect(rows(element)).toHaveLength(1);
  });

  it("says that nothing is planned where only a later collection is known", async () => {
    expect(rows(await card(homeWith([paper("2027-01-05")])))).toEqual(["Nothing planned"]);
  });

  it("follows the time without a new state", async () => {
    const element = await card(homeWith(CALENDARS));
    connection.last(FAMILY).push([film]);
    connection.last(WASTE).push([]);
    await element.updateComplete;
    expect(rows(element)).toEqual(["20:30 | Film night | in 2 h"]);
    await vi.advanceTimersByTimeAsync(75 * MINUTE);
    expect(rows(element)).toEqual(["20:30 | Film night | in 45 min"]);
    await vi.advanceTimersByTimeAsync(60 * MINUTE);
    expect(rows(element)).toEqual(["Now | Film night | Family"]);
    await vi.advanceTimersByTimeAsync(120 * MINUTE);
    expect(rows(element)).toEqual(["Nothing planned"]);
  });

  it("watches while it is on the page only, and leaves no timer", async () => {
    const element = await card(homeWith(CALENDARS));
    for (const { confirm, push } of connection.subscriptions) {
      confirm();
      push([film]);
    }
    await settle(element);
    element.remove();
    await vi.advanceTimersByTimeAsync(0);
    for (const { end } of connection.subscriptions) expect(end).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
    document.body.append(element);
    await element.updateComplete;
    expect(connection.of(FAMILY)).toHaveLength(2);
    connection.last(FAMILY).push([dentist]);
    connection.last(WASTE).push([]);
    await element.updateComplete;
    expect(rows(element)).toEqual(["Tomorrow | Dentist | 15:00"]);
  });

  it("begins to watch also when it gets the home only on the page", async () => {
    const element = document.createElement("fh-today-card") as Card & {
      setConfig(config: object): void;
    };
    document.body.append(element);
    element.setConfig({ type: "", dashboard: DASHBOARD });
    await element.updateComplete;
    expect(connection.subscriptions).toHaveLength(0);
    await update(element, homeWith(CALENDARS));
    expect(connection.subscriptions).toHaveLength(2);
    await update(element, homeWith(CALENDARS));
    expect(connection.subscriptions).toHaveLength(2);
  });

  it("follows the calendars that count", async () => {
    const element = await card(homeWith(CALENDARS));
    await update(element, homeWith([CALENDARS[1]!, calendar("calendar.work", "Work")]));
    await vi.advanceTimersByTimeAsync(0);
    const watched = ["calendar.work", WASTE, FAMILY].map((id) => connection.of(id).length);
    expect(watched).toEqual([1, 1, 1]);
    connection.last(FAMILY).push([film]);
    connection.last("calendar.work").push([dentist]);
    connection.last(WASTE).push([]);
    await element.updateComplete;
    expect(rows(element)).toEqual(["Tomorrow | Dentist | 15:00"]);
  });

  it("shows the next event of each calendar without a connection, and follows it", async () => {
    const hass = { ...homeWith(CALENDARS), connection: undefined };
    const element = await card(hass);
    expect(rows(element)).toEqual(["Nothing planned"]);
    await update(
      element,
      withState(hass, FAMILY, "off", {
        message: "Dentist",
        start_time: "2026-12-30 15:00:00",
        end_time: "2026-12-30 16:00:00",
        all_day: false,
      }),
    );
    expect(rows(element)).toEqual(["Tomorrow | Dentist | 15:00"]);
  });

  it("draws again only when something it shows changes", async () => {
    const element = await card(homeWith([...CALENDARS, ...LISTS, { id: "light.lamp" }]));
    const render = vi.spyOn(element as unknown as { render(): unknown }, "render");
    await update(element, withState(element.hass!, "light.lamp", "on"));
    expect(render).not.toHaveBeenCalled();
    await update(element, withState(element.hass!, HOME, "2"));
    expect(render).toHaveBeenCalledOnce();
  });

  it("is empty when nothing of today is left", async () => {
    const element = await card(homeWith([{ id: "light.lamp" }]));
    expect(findAll(element, ".surface")).toHaveLength(0);
  });
});

describe("fh-today-page-card", () => {
  const page = (hass: HomeAssistant): Promise<Card> => show("fh-today-page-card", hass);
  /** Headings and lines in their order; a task has its box. */
  const lines = (element: Element): string[] =>
    findAll(element, "h2, h3, .line, .empty, .more, .note")
      .filter((line) => !line.closest(".bar"))
      .map((line) => {
        if (/^h\d$/.test(line.localName)) return `# ${textOf(line)}`;
        const parts = [...line.querySelectorAll(".when, .name, .label")].map(textOf);
        const checked = line.getAttribute("aria-checked");
        const box = checked === null ? "" : checked === "true" ? "[x] " : "[ ] ";
        return box + (parts.filter(Boolean).join(" | ") || textOf(line));
      });
  const boxes = (element: Element) => findAll(element, '[role="checkbox"]');
  const said = (element: Element): string => textOf(find(element, '[role="status"]'));
  /** One list with these items, shown. */
  async function listed(raw: unknown, entity = LISTS[0]!) {
    const hass = homeWith([entity]);
    const calls = recordCalls(hass);
    const element = await page(hass);
    connection.last(HOME).pushItems(raw);
    await element.updateComplete;
    return { element, hass, calls };
  }

  it("groups the events of seven days, then lists the open tasks", async () => {
    const element = await page(homeWith([...CALENDARS, ...LISTS]));
    connection.last(WASTE).push([birthday, event("Fair", "2027-01-05", "2027-01-06")]);
    connection.last(FAMILY).push([film, dentist, event("Trip", "2027-01-04", "2027-01-05")]);
    connection.last(HOME).pushItems([item("a"), item("b", { due: "2026-12-29" })]);
    connection.last(GARDEN).pushItems([]);
    await element.updateComplete;
    expect(lines(element)).toEqual([
      "# Today",
      "All day | Mia's birthday | Waste",
      "20:30 – 22:30 | Film night | Family",
      "# Tomorrow",
      "15:00 – 16:00 | Dentist | Family",
      "# Monday",
      "All day | Trip | Family",
      "# Household",
      "[ ] Task b | Today",
      "[ ] Task a",
      "# Garden",
      "No open tasks",
    ]);
  });

  it("has the next collections and departures, without what a calendar says as well", async () => {
    const pickup = (name: string, state: string): FixtureEntity => ({
      id: `sensor.${name.toLowerCase()}`,
      state,
      key: `${name.toLowerCase()}_waste_pickup`,
      name,
      attributes: { device_class: "date" },
    });
    const bus: FixtureEntity = {
      id: "sensor.bus",
      state: "2026-12-29T18:42:00+01:00",
      attributes: {
        friendly_name: "Market",
        device_class: "timestamp",
        line: "7",
        direction: "Lake",
      },
    };
    const element = await page(
      homeWith([
        CALENDARS[0]!,
        pickup("Glass", "2027-01-15"),
        pickup("Paper", "2026-12-30"),
        pickup("Organic", "2026-12-31"),
        bus,
      ]),
    );
    connection.last(FAMILY).push([event("Paper", "2026-12-30", "2026-12-31")]);
    await element.updateComplete;
    expect(lines(element)).toEqual([
      "# Tomorrow",
      "All day | Paper | Family",
      "# Waste collection",
      "Thursday | Organic",
      "Fri, Jan 15 | Glass",
      "# Departures",
      "18:42 | Market | 7 · Lake",
    ]);
  });

  it("keeps the line of an event when others arrive before it, so that a press stays with it", async () => {
    const element = await page(homeWith(CALENDARS));
    connection.last(FAMILY).push([dentist]);
    await element.updateComplete;
    const lineOf = (title: string) =>
      findAll(element, ".event").find((line) => textOf(line).includes(title));
    const before = lineOf("Dentist");
    expect(before).toBeDefined();
    // One on a day before it, and one before it on the same day.
    const meeting = event("Meeting", "2026-12-30T14:30:00+01:00", "2026-12-30T15:30:00+01:00");
    connection.last(WASTE).push([birthday, meeting]);
    await element.updateComplete;
    expect(lines(element)).toEqual([
      "# Today",
      "All day | Mia's birthday | Waste",
      "# Tomorrow",
      "14:30 – 15:30 | Meeting | Waste",
      "15:00 – 16:00 | Dentist | Family",
    ]);
    expect(lineOf("Dentist")).toBe(before);
  });

  const button = (element: Element, name: string): HTMLElement =>
    findAll(element, "button").find(
      (each) => (each.getAttribute("aria-label") ?? textOf(each)) === name,
    )!;
  const grid = (element: Element) => element.shadowRoot!.querySelector<LitElement>("fh-month-grid");
  const press = async (element: Card, target: HTMLElement): Promise<void> => {
    target.click();
    await element.updateComplete;
    await grid(element)?.updateComplete;
  };
  const period = (element: Element): string => textOf(find(element, ".bar h2"));
  const dayIn = (element: Element, day: string): HTMLElement =>
    find(grid(element)!, `[data-day="${day}"]`) as HTMLElement;

  it("says when there is no event in these days, or none can be read", async () => {
    const element = await page(homeWith([CALENDARS[0]!]));
    expect(lines(element)).toEqual(["Loading …"]);
    connection.last(FAMILY).push([event("Fair", "2027-01-05", "2027-01-06")]);
    await element.updateComplete;
    expect(lines(element)).toEqual(["No events"]);
    connection.last(FAMILY).push(null);
    await element.updateComplete;
    expect(lines(element)).toEqual(["Cannot be read: Family"]);
  });

  it("names a calendar that cannot be read, also beside the events of others", async () => {
    const element = await page(homeWith(CALENDARS));
    connection.last(WASTE).push(null);
    await element.updateComplete;
    expect(lines(element)).toEqual(["Loading …", "Cannot be read: Waste"]);
    connection.last(FAMILY).push([]);
    await element.updateComplete;
    expect(lines(element)).toEqual(["Cannot be read: Waste"]);
    connection.last(FAMILY).push([film]);
    await element.updateComplete;
    expect(lines(element)).toEqual([
      "# Today",
      "20:30 – 22:30 | Film night | Family",
      "Cannot be read: Waste",
    ]);
  });

  it("shows all events of a day, and those that overlap one below the other", async () => {
    const element = await page(homeWith([CALENDARS[0]!]));
    const many = Array.from({ length: 13 }, (_, index) => ({ ...film, summary: `Film ${index}!` }));
    connection.last(FAMILY).push(many);
    await element.updateComplete;
    expect(findAll(element, ".line")).toHaveLength(13);
  });

  it("shows an event of several days on each of them, and says what is running", async () => {
    const element = await page(homeWith([CALENDARS[0]!]));
    connection
      .last(FAMILY)
      .push([
        event("Trip", "2026-12-28T10:00:00+01:00", "2026-12-30T12:00:00+01:00"),
        event("Dinner", "2026-12-29T18:00:00+01:00", "2026-12-29T19:00:00+01:00"),
        event("Run", "2026-12-29T07:00:00+01:00", "2026-12-29T08:00:00+01:00"),
      ]);
    await element.updateComplete;
    expect(lines(element)).toEqual([
      "# Today",
      "All day | Trip | Now · Family",
      "18:00 – 19:00 | Dinner | Now · Family",
      "# Tomorrow",
      "until 12:00 | Trip | Family",
    ]);
  });

  it("pages by seven days in both directions, with one subscription at a time", async () => {
    const element = await page(homeWith([CALENDARS[0]!, LISTS[0]!]));
    connection.last(HOME).pushItems(items("a"));
    connection.last(FAMILY).push([film]);
    for (const { confirm } of connection.subscriptions) confirm();
    await settle(element);
    const today = button(element, "Today");
    expect(today.getAttribute("aria-disabled")).toBe("true");
    expect(period(element)).toMatch(/^Dec 29, 2026.*Jan 4, 2027$/);

    await press(element, button(element, "Later"));
    expect(period(element)).toMatch(/^Jan 5.*11, 2027$/);
    // The tasks do not follow.
    expect(lines(element)).toEqual(["Loading …", "# Household", "[ ] Task a"]);
    await settle(element);
    expect(connection.of(FAMILY)).toHaveLength(2);
    expect(connection.of(FAMILY)[0]!.end).toHaveBeenCalledTimes(1);
    expect(connection.last(FAMILY).message).toMatchObject({
      start: "2027-01-04T23:00:00.000Z",
      end: "2027-02-01T23:00:00.000Z",
    });
    connection
      .last(FAMILY)
      .push([
        event("Fair", "2027-01-05", "2027-01-06"),
        event("Too late", "2027-01-12", "2027-01-13"),
      ]);
    await element.updateComplete;
    expect(lines(element).slice(0, 2)).toEqual(["# Tue, Jan 5", "All day | Fair | Family"]);

    await press(element, button(element, "Earlier"));
    await press(element, button(element, "Earlier"));
    // What is over is there on earlier days.
    connection
      .last(FAMILY)
      .push([event("Run", "2026-12-28T07:00:00+01:00", "2026-12-28T08:00:00+01:00")]);
    await element.updateComplete;
    expect(lines(element)[1]).toBe("07:00 – 08:00 | Run | Family");

    expect(today.getAttribute("aria-disabled")).toBe("false");
    await press(element, today);
    expect(period(element)).toMatch(/^Dec 29/);
    element.remove();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("shows the month with the number of events, and those of the chosen day below", async () => {
    const element = await page(homeWith([CALENDARS[0]!]));
    await press(element, button(element, "Month"));
    expect(period(element)).toBe("December 2026");
    // The grid is there before the events are.
    expect(findAll(grid(element)!, "td")).toHaveLength(42);
    expect(lines(element)).toEqual(["# Tuesday, December 29", "Loading …"]);
    const morning = event("Run", "2026-12-29T07:00:00+01:00", "2026-12-29T08:00:00+01:00");
    connection
      .last(FAMILY)
      .push([
        morning,
        film,
        event("Holidays", "2026-12-23", "2026-12-26"),
        event("Fair", "2027-01-02", "2027-01-03"),
      ]);
    await element.updateComplete;
    await grid(element)!.updateComplete;
    const counts = findAll(grid(element)!, ".count").map((count) => [
      count.closest("button")!.dataset.day,
      textOf(count),
    ]);
    expect(counts).toEqual([
      ["2026-12-23", "1"],
      ["2026-12-24", "1"],
      ["2026-12-25", "1"],
      ["2026-12-29", "2"],
      ["2027-01-02", "1"],
    ]);
    // All of today, also what is over.
    expect(lines(element).slice(1)).toEqual([
      "07:00 – 08:00 | Run | Family",
      "20:30 – 22:30 | Film night | Family",
    ]);
    const today = dayIn(element, "2026-12-29");
    expect(today.getAttribute("aria-label")).toBe("Tuesday, December 29, 2 events");
    expect(today.getAttribute("aria-current")).toBe("date");

    await press(element, dayIn(element, "2027-01-02"));
    expect(period(element)).toBe("December 2026");
    expect(lines(element)).toEqual(["# Saturday, January 2", "All day | Fair | Family"]);
    await press(element, dayIn(element, "2026-12-30"));
    expect(dayIn(element, "2026-12-30").getAttribute("aria-pressed")).toBe("true");
    expect(lines(element)).toEqual(["# Wednesday, December 30", "No events"]);

    await press(element, button(element, "Later"));
    expect(period(element)).toBe("January 2027");
    expect(lines(element)[0]).toBe("# Friday, January 1");
    await press(element, button(element, "Today"));
    expect(lines(element)[0]).toBe("# Tuesday, December 29");
  });

  it("keeps calling the day Today, also while the page has another name", async () => {
    const dashboard = { type: "x", topics: { names: { today: "Agenda" } } };
    const element = await mount<Card>("fh-today-page-card", {
      hass: homeWith(CALENDARS),
      config: { type: "", dashboard },
    });
    connection.last(FAMILY).push([film]);
    connection.last(WASTE).push([]);
    await element.updateComplete;
    expect(button(element, "Today")).toBeDefined();
    expect(lines(element)[0]).toBe("# Today");
  });

  it("counts and lists events of one title and begin that end at different times", async () => {
    const element = await page(homeWith(CALENDARS));
    await press(element, button(element, "Month"));
    const start = "2026-12-29T18:00:00+01:00";
    connection.last(FAMILY).push([event("Training", start, "2026-12-29T19:00:00+01:00")]);
    connection.last(WASTE).push([event("Training", start, "2026-12-29T20:00:00+01:00")]);
    await element.updateComplete;
    await grid(element)!.updateComplete;
    expect(textOf(dayIn(element, "2026-12-29").querySelector(".count")!)).toBe("2");
    expect(lines(element).slice(1)).toEqual([
      "18:00 – 19:00 | Training | Now · Family",
      "18:00 – 20:00 | Training | Now · Waste",
    ]);
  });

  it("stays at the same time of the year when the view changes", async () => {
    const element = await page(homeWith([CALENDARS[0]!]));
    for (let step = 0; step < 5; step += 1) await press(element, button(element, "Later"));
    expect(period(element)).toMatch(/^Feb 2/);
    await press(element, button(element, "Month"));
    expect(period(element)).toBe("February 2027");
    expect(lines(element)[0]).toBe("# Tuesday, February 2");
    await press(element, dayIn(element, "2027-02-12"));
    await press(element, button(element, "Agenda"));
    expect(period(element)).toMatch(/^Feb 9.*15, 2027$/);
  });

  describe("left open over midnight", () => {
    const NEW_DAY = "2026-12-29T23:00:00Z"; // Wednesday, December 30
    const NEW_YEAR = "2026-12-31T23:00:00Z"; // Friday, January 1
    const inZone = (time_zone: string): HomeAssistant => {
      const hass = homeWith([CALENDARS[0]!]);
      return { ...hass, config: { ...hass.config, time_zone } };
    };
    /** Goes to the minute before, then over it. */
    async function pass(element: Card, midnight: string): Promise<void> {
      vi.setSystemTime(Date.parse(midnight) - MINUTE / 2);
      await vi.advanceTimersByTimeAsync(MINUTE);
      await settle(element);
    }
    const isToday = (element: Card): boolean =>
      button(element, "Today").getAttribute("aria-disabled") === "true";
    /** What is asked of the calendar tells the days, also where the title leaves out the year. */
    const asked = (): unknown => connection.last(FAMILY).message;

    it.each([
      ["Later", NEW_DAY, /^Jan 5 – 11, 2027$/],
      ["Earlier", NEW_DAY, /^Dec 22 – 28$/],
      ["Later", NEW_YEAR, /^Jan 5 – 11$/],
      ["Earlier", NEW_YEAR, /^Dec 22 – 28, 2026$/],
    ])("keeps the agenda of other days: %s at %s", async (arrow, midnight, days) => {
      const element = await page(homeWith([CALENDARS[0]!]));
      await press(element, button(element, arrow));
      const before = asked();
      await pass(element, midnight);
      expect(period(element).replace(/\s/g, " ")).toMatch(days);
      expect(asked()).toEqual(before);
      expect(isToday(element)).toBe(false);
    });

    it.each([
      ["Later", "January 2027", "# Friday, January 1"],
      ["Earlier", "November 2026", "# Sunday, November 1"],
    ])("keeps another month and its day: %s", async (arrow, month, day) => {
      const element = await page(homeWith([CALENDARS[0]!]));
      await press(element, button(element, "Month"));
      await press(element, button(element, arrow));
      for (const midnight of [NEW_DAY, NEW_YEAR]) {
        await pass(element, midnight);
        expect([period(element), lines(element)[0]]).toEqual([month, day]);
      }
    });

    it("keeps the day that was pressed, in this month and in another", async () => {
      const element = await page(homeWith([CALENDARS[0]!]));
      await press(element, button(element, "Month"));
      await press(element, dayIn(element, "2026-12-24"));
      await pass(element, NEW_YEAR);
      expect([period(element), lines(element)[0]]).toEqual([
        "December 2026",
        "# Thursday, December 24",
      ]);
      expect(isToday(element)).toBe(false);

      await press(element, button(element, "Later"));
      await press(element, button(element, "Later"));
      await press(element, dayIn(element, "2027-02-12"));
      await pass(element, "2027-01-31T23:00:00Z");
      expect([period(element), lines(element)[0]]).toEqual([
        "February 2027",
        "# Friday, February 12",
      ]);
    });

    it("goes on with today where today is shown", async () => {
      const element = await page(homeWith([CALENDARS[0]!]));
      await pass(element, NEW_DAY);
      expect(period(element)).toMatch(/^Dec 30, 2026.*Jan 5, 2027$/);
      expect(isToday(element)).toBe(true);

      await press(element, button(element, "Month"));
      // To press today is no choice of another day.
      await press(element, dayIn(element, "2026-12-30"));
      await pass(element, NEW_YEAR);
      await grid(element)!.updateComplete;
      expect([period(element), lines(element)[0]]).toEqual(["January 2027", "# Friday, January 1"]);
      expect(dayIn(element, "2027-01-01").getAttribute("aria-current")).toBe("date");
      expect(isToday(element)).toBe(true);
    });

    it("marks the new day in a month that stays", async () => {
      const element = await page(homeWith([CALENDARS[0]!]));
      await press(element, button(element, "Month"));
      await press(element, dayIn(element, "2026-12-24"));
      await pass(element, NEW_DAY);
      await grid(element)!.updateComplete;
      expect(dayIn(element, "2026-12-30").getAttribute("aria-current")).toBe("date");
      expect(dayIn(element, "2026-12-29").hasAttribute("aria-current")).toBe(false);
      expect(dayIn(element, "2026-12-24").getAttribute("aria-pressed")).toBe("true");
    });

    it("pages on from the days that are shown, and back to today with its button", async () => {
      const element = await page(homeWith([CALENDARS[0]!]));
      await press(element, button(element, "Later"));
      await pass(element, NEW_DAY);
      await press(element, button(element, "Later"));
      expect(period(element)).toMatch(/^Jan 12.*18, 2027$/);
      await press(element, button(element, "Earlier"));
      await press(element, button(element, "Earlier"));
      // Today is among them, but they do not begin with it.
      expect(period(element)).toMatch(/^Dec 29, 2026.*Jan 4, 2027$/);
      expect(isToday(element)).toBe(false);
      await press(element, button(element, "Today"));
      expect(period(element)).toMatch(/^Dec 30, 2026.*Jan 5, 2027$/);
      expect(isToday(element)).toBe(true);
    });

    it("pages on from the month that is shown, and follows today again in its month", async () => {
      const element = await page(homeWith([CALENDARS[0]!]));
      await press(element, button(element, "Month"));
      await press(element, button(element, "Earlier"));
      await pass(element, NEW_YEAR);
      await press(element, button(element, "Later"));
      expect([period(element), lines(element)[0]]).toEqual([
        "December 2026",
        "# Tuesday, December 1",
      ]);
      await press(element, button(element, "Later"));
      expect([period(element), lines(element)[0]]).toEqual(["January 2027", "# Friday, January 1"]);
      await pass(element, "2027-01-01T23:00:00Z");
      expect(lines(element)[0]).toBe("# Saturday, January 2");
    });

    it("follows today again when the arrows lead back to it", async () => {
      const element = await page(homeWith([CALENDARS[0]!]));
      await press(element, button(element, "Later"));
      await press(element, button(element, "Earlier"));
      expect(isToday(element)).toBe(true);
      await pass(element, NEW_DAY);
      expect(period(element)).toMatch(/^Dec 30, 2026/);
    });

    it("follows today from when the day it stays at has come", async () => {
      const element = await page(homeWith([CALENDARS[0]!]));
      await press(element, button(element, "Month"));
      await press(element, dayIn(element, "2026-12-30"));
      await pass(element, NEW_DAY);
      expect(isToday(element)).toBe(true);
      await pass(element, "2026-12-30T23:00:00Z");
      expect(lines(element)[0]).toBe("# Thursday, December 31");
      expect(isToday(element)).toBe(true);

      await press(element, button(element, "Agenda"));
      await press(element, button(element, "Later"));
      expect(period(element)).toMatch(/^Jan 7.*13, 2027$/);
      await pass(element, "2027-01-06T23:00:00Z");
      expect(period(element)).toMatch(/^Jan 7.*13$/);
      expect(isToday(element)).toBe(true);
      await pass(element, "2027-01-07T23:00:00Z");
      expect(period(element)).toMatch(/^Jan 8.*14$/);
    });

    it("follows today from when a day of the next month in the grid has come", async () => {
      const element = await page(homeWith([CALENDARS[0]!]));
      await press(element, button(element, "Month"));
      await press(element, dayIn(element, "2027-01-01"));
      await pass(element, NEW_DAY);
      expect([period(element), lines(element)[0]]).toEqual([
        "December 2026",
        "# Friday, January 1",
      ]);
      await pass(element, NEW_YEAR);
      expect([period(element), lines(element)[0]]).toEqual(["January 2027", "# Friday, January 1"]);
      expect(isToday(element)).toBe(true);
      await pass(element, "2027-01-01T23:00:00Z");
      expect(lines(element)[0]).toBe("# Saturday, January 2");
    });

    it("stays in the month in which today was pressed as a day of the next one", async () => {
      vi.setSystemTime(new Date("2027-01-01T12:00:00Z"));
      const element = await page(homeWith([CALENDARS[0]!]));
      await press(element, button(element, "Month"));
      await press(element, button(element, "Earlier"));
      await press(element, dayIn(element, "2027-01-01"));
      expect([period(element), lines(element)[0]]).toEqual([
        "December 2026",
        "# Friday, January 1",
      ]);
      expect(isToday(element)).toBe(false);
      await pass(element, "2027-01-01T23:00:00Z");
      expect([period(element), lines(element)[0]]).toEqual([
        "December 2026",
        "# Friday, January 1",
      ]);
    });

    it.each([
      ["Agenda", "Month", "January 2027", "# Friday, January 1"],
      ["Month", "Agenda", "Jan 1 – 7", undefined],
    ])("goes from %s to %s at today before the new day is drawn", async (from, to, title, day) => {
      vi.setSystemTime(new Date("2026-12-31T12:00:00Z"));
      const element = await page(homeWith([CALENDARS[0]!]));
      if (from === "Month") await press(element, button(element, from));
      vi.setSystemTime(Date.parse(NEW_YEAR) + 1000);
      await press(element, button(element, to));
      expect(period(element).replace(/\s/g, " ")).toBe(title);
      if (day) expect(lines(element)[0]).toBe(day);
      expect(isToday(element)).toBe(true);
    });

    it("follows today also when nothing was drawn on the day that was ahead", async () => {
      const element = await page(homeWith([CALENDARS[0]!]));
      await press(element, button(element, "Later"));
      await pass(element, "2027-01-06T23:00:00Z");
      expect(period(element)).toMatch(/^Jan 7.*13$/);
      expect(isToday(element)).toBe(true);
    });

    it("repeats no day when an arrow is pressed before the new day is drawn", async () => {
      const element = await page(homeWith([CALENDARS[0]!]));
      await press(element, button(element, "Later"));
      vi.setSystemTime(Date.parse(NEW_DAY) + 1000);
      await press(element, button(element, "Earlier"));
      expect(period(element)).toMatch(/^Dec 29, 2026.*Jan 4, 2027$/);
    });

    it("leaves out what is over today also when the days begin before it", async () => {
      const element = await page(homeWith([CALENDARS[0]!]));
      await press(element, button(element, "Later"));
      await pass(element, NEW_DAY);
      await press(element, button(element, "Earlier"));
      await vi.advanceTimersByTimeAsync(9 * 60 * MINUTE);
      connection
        .last(FAMILY)
        .push([
          event("Run", "2026-12-29T07:00:00+01:00", "2026-12-29T08:00:00+01:00"),
          event("Swim", "2026-12-30T07:00:00+01:00", "2026-12-30T08:00:00+01:00"),
          event("Film", "2026-12-30T20:00:00+01:00", "2026-12-30T22:00:00+01:00"),
        ]);
      await settle(element);
      const shown = lines(element).join("\n");
      expect(shown).toContain("Run");
      expect(shown).toContain("Film");
      expect(shown).not.toContain("Swim");
    });

    it("begins the new day when it begins at home", async () => {
      const element = await page(inZone("America/New_York"));
      await pass(element, NEW_DAY);
      expect(period(element)).toMatch(/^Dec 29, 2026/);
      await pass(element, "2026-12-30T05:00:00Z");
      expect(period(element)).toMatch(/^Dec 30, 2026/);
    });
  });

  it("begins the week as the profile says", async () => {
    const hass = homeWith([CALENDARS[0]!]);
    const locale = { ...hass.locale!, first_weekday: "saturday" };
    const element = await page({ ...hass, locale });
    await press(element, button(element, "Month"));
    expect(findAll(grid(element)!, "th").map(textOf)[0]).toBe("Sat");
  });

  it("shows a day of the grid also when the week begins with another day now", async () => {
    const hass = homeWith([CALENDARS[0]!]);
    const weekFrom = (first_weekday: string): HomeAssistant => ({
      ...hass,
      locale: { ...hass.locale!, first_weekday },
    });
    const element = await page(weekFrom("monday"));
    await press(element, button(element, "Month"));
    await press(element, dayIn(element, "2027-01-10"));
    await update(element, weekFrom("sunday"));
    expect(lines(element)[0]).toBe("# Tuesday, December 29");
  });

  it("switches calendars off on this page, until it is opened again", async () => {
    const element = await page(homeWith(CALENDARS));
    connection.last(FAMILY).push([film]);
    connection.last(WASTE).push([birthday]);
    await element.updateComplete;
    const names = (): string[] => findAll(element, ".event .name").map(textOf);
    const strokes = (): number => findAll(element, ".event .stroke").length;
    expect(names()).toEqual(["Mia's birthday", "Film night"]);
    expect(strokes()).toBe(2);
    await press(element, button(element, "Waste"));
    expect(button(element, "Waste").getAttribute("aria-pressed")).toBe("false");
    expect(names()).toEqual(["Film night"]);
    await press(element, button(element, "Family"));
    expect(lines(element)).toEqual(["No calendar is selected"]);
    await press(element, button(element, "Month"));
    expect(findAll(grid(element)!, ".count")).toHaveLength(0);

    await reopen(element);
    connection.last(FAMILY).push([film]);
    await element.updateComplete;
    expect(grid(element)).toBeNull();
    expect(names()).toContain("Film night");
  });

  it("has no filter for one calendar, and no place for a calendar that is left out", async () => {
    const one = await page(homeWith([CALENDARS[0]!]));
    expect(findAll(one, ".filter")).toHaveLength(0);
    one.remove();
    const config = { type: "", dashboard: { ...DASHBOARD, topics: { leave_out: [WASTE] } } };
    const element = await mount<Card>("fh-today-page-card", { hass: homeWith(CALENDARS), config });
    await press(element, button(element, "Month"));
    expect(connection.of(WASTE)).toHaveLength(0);
    expect(findAll(element, ".filter")).toHaveLength(0);
  });

  it("has only the tasks without a calendar", async () => {
    const { element } = await listed(items("a"));
    expect(findAll(element, ".calendar, .bar")).toHaveLength(0);
  });

  it("has no strokes where a colour means that something is on", async () => {
    const element = await mount<Card>("fh-today-page-card", {
      hass: homeWith(CALENDARS),
      config: { type: "", dashboard: { ...DASHBOARD, style: "focus" } },
    });
    connection.last(FAMILY).push([film]);
    await element.updateComplete;
    expect(findAll(element, ".event")).toHaveLength(1);
    expect(findAll(element, ".stroke")).toHaveLength(0);
  });

  it("opens the details of an event as text only", async () => {
    const element = await page(homeWith([CALENDARS[0]!]));
    const place = "https://example.com/map";
    const description = "<img src=x onerror=alert(1)>\n<a href='#'>Bring</a> the card";
    connection
      .last(FAMILY)
      .push([{ ...film, summary: "<b>Film</b>", location: place, description }, dentist]);
    await element.updateComplete;
    await press(element, findAll(element, ".event")[0]!);
    const popup = document.querySelector<LitElement>("fh-popup")!;
    await popup.updateComplete;
    expect(textOf(find(popup, "h2"))).toBe("<b>Film</b>");
    expect(findAll(popup, "dt").map(textOf)).toEqual(["When", "Calendar", "Place", "Description"]);
    const facts = findAll(popup, "dd").map((fact) => fact.textContent);
    expect(facts).toEqual([
      "Tuesday, December 29, 2026\n20:30 – 22:30",
      "Family",
      place,
      description,
    ]);
    expect(findAll(popup, "dd *, h2 *, a, img")).toHaveLength(0);
    popup.remove();

    await press(element, findAll(element, ".event")[1]!);
    const next = document.querySelector<LitElement>("fh-popup")!;
    await next.updateComplete;
    expect(findAll(next, "dt").map(textOf)).toEqual(["When", "Calendar"]);
  });

  it("shows week numbers only where the user has chosen the calendar", async () => {
    const weeks = ["2026-12-29", "2027-01-05", "2027-01-12"].map((day, index) =>
      event(`Week ${index}`, day, day),
    );
    for (const [topics, isThere] of [
      [{}, false],
      [{ show: [FAMILY] }, true],
    ] as const)
      for (const tag of ["fh-today-card", "fh-today-page-card"]) {
        const element = await mount<Card>(tag, {
          hass: homeWith([CALENDARS[0]!]),
          config: { type: "", dashboard: { ...DASHBOARD, topics } },
        });
        connection.last(FAMILY).push(weeks);
        await element.updateComplete;
        expect(findAll(element, ".name").map(textOf).includes("Week 0"), tag).toBe(isThere);
        element.remove();
      }
  });

  it("says which list cannot be read and keeps the others", async () => {
    const element = await page(homeWith(LISTS));
    expect(lines(element)).toEqual(["# Household", "Loading …", "# Garden", "Loading …"]);
    connection.last(HOME).refuse();
    connection.last(GARDEN).pushItems(items("a"));
    await settle(element);
    const failed = ["# Household", "This list cannot be read"];
    expect(lines(element)).toEqual([...failed, "# Garden", "[ ] Task a"]);
    // An unavailable list answers without items, which does not mean that nothing is open.
    connection.last(GARDEN).pushItems([]);
    await update(element, withState(element.hass!, GARDEN, "unavailable"));
    expect(lines(element)).toEqual([...failed, "# Garden", "This list cannot be read"]);
    connection.last(GARDEN).pushItems(items("a"));
    await update(element, withState(element.hass!, GARDEN, "1"));
    expect(lines(element)).toEqual([...failed, "# Garden", "[ ] Task a"]);
  });

  it("shows at most five open items, the due ones first, and says how many more", async () => {
    const raw = items(..."abcdefghijk");
    const { element } = await listed([...raw, item("due", { due: "2027-01-01T18:00:00" })]);
    expect(lines(element)).toEqual([
      "# Household",
      "[ ] Task due | Friday · 18:00",
      ..."abcd".split("").map((uid) => `[ ] Task ${uid}`),
      "and 7 more",
    ]);
  });

  it("speaks German", async () => {
    const element = await page(homeWith(LISTS, "de"));
    connection
      .last(HOME)
      .pushItems([...items(..."abcde"), item("due", { due: "2026-12-29T08:00:00" })]);
    connection.last(GARDEN).pushItems([]);
    await element.updateComplete;
    const all = lines(element);
    expect([all[1], all[6], all[8]]).toEqual([
      "[ ] Task due | Überfällig · Heute · 08:00",
      "und 1 weitere",
      "Keine offenen Aufgaben",
    ]);
  });

  it("has no boxes for a list that does not let anybody tick off", async () => {
    const { element } = await listed(items("a"), list(HOME, "Household", "1", EDITABLE));
    expect(lines(element)).toEqual(["# Household", "Task a"]);
    expect(findAll(element, "button, ha-icon")).toHaveLength(0);
  });

  it("shows titles as text only", async () => {
    const { element } = await listed([item("a", { summary: "<b>Milk</b>" })]);
    expect(lines(element)[1]).toBe("[ ] <b>Milk</b>");
    expect(findAll(element, "b")).toHaveLength(0);
  });

  describe("ticking off", () => {
    const done = (uid: string) => item(uid, { status: "completed" });
    const push = async (element: Card, raw: unknown): Promise<void> => {
      connection.last(HOME).pushItems(raw);
      await element.updateComplete;
    };
    /** Calls that wait until the test answers them. */
    function slowCalls(hass: HomeAssistant) {
      const open: { status: unknown; answer: () => void; fail: () => void }[] = [];
      hass.callService = (_domain, _service, data) =>
        new Promise((resolve, reject) => {
          open.push({
            status: data?.status,
            answer: () => resolve(undefined),
            fail: () => reject(new Error("refused")),
          });
        });
      return open;
    }

    it("crosses an item out in its place at once, and a second press brings it back", async () => {
      const { element, calls } = await listed(items("a", "b"));
      const box = boxes(element)[0]!;
      box.click();
      await element.updateComplete;
      expect(lines(element)).toEqual(["# Household", "[x] Task a", "[ ] Task b"]);
      expect(boxes(element)[0]).toBe(box);
      expect(getComputedStyle(box.querySelector(".name")!).textDecoration).toContain(
        "line-through",
      );
      await settle(element);
      await push(element, [done("a"), item("b")]);
      box.click();
      await settle(element);
      await push(element, items("a", "b"));
      expect(lines(element)).toEqual(["# Household", "[ ] Task a", "[ ] Task b"]);
      expect(calls.map(({ data }) => data)).toEqual([
        { entity_id: HOME, item: "a", status: "completed" },
        { entity_id: HOME, item: "a", status: "needs_action" },
      ]);
    });

    it("keeps it also when the list removes or reorders it, until the page is opened again", async () => {
      const { element } = await listed(items(..."abcdefg"));
      boxes(element)[1]!.click();
      await settle(element);
      const kept = [
        "# Household",
        "[ ] Task a",
        "[x] Task b",
        "[ ] Task c",
        "[ ] Task d",
        "[ ] Task e",
        "and 2 more",
      ];
      expect(lines(element)).toEqual(kept);
      await push(element, [...items(..."gfedca"), done("b")]);
      expect(lines(element)).toEqual(kept);
      await push(element, items(..."gfedca"));
      expect(lines(element)).toEqual(kept);
      await reopen(element);
      await push(element, items(..."gfedca"));
      expect(lines(element)).toEqual([
        "# Household",
        ..."gfedc".split("").map((uid) => `[ ] Task ${uid}`),
        "and 1 more",
      ]);
    });

    it("puts a new item last while there is space", async () => {
      const { element } = await listed(items("a", "b"));
      await push(element, [item("c", { due: "2026-12-29" }), ...items("a", "b")]);
      expect(lines(element).slice(1)).toEqual(["[ ] Task a", "[ ] Task b", "[ ] Task c | Today"]);
    });

    it("tells two items with the same title apart", async () => {
      const twins = ["a", "b"].map((uid) => item(uid, { summary: "Milk" }));
      const { element, calls } = await listed(twins);
      boxes(element)[1]!.click();
      await settle(element);
      expect(lines(element).slice(1)).toEqual(["[ ] Milk", "[x] Milk"]);
      expect(calls[0]!.data).toMatchObject({ item: "b" });
    });

    it("returns an item whose call fails and says so, until the next press", async () => {
      const { element, hass } = await listed(items("a", "b"));
      const open = slowCalls(hass);
      boxes(element)[0]!.click();
      await element.updateComplete;
      expect([lines(element)[1], said(element)]).toEqual(["[x] Task a", ""]);
      open[0]!.fail();
      await settle(element);
      expect(lines(element).slice(1)).toEqual(["[ ] Task a | Not saved", "[ ] Task b"]);
      expect(said(element)).toBe("Task a: Not saved");
      boxes(element)[0]!.click();
      await element.updateComplete;
      expect([lines(element)[1], said(element)]).toEqual(["[x] Task a", ""]);
      open[1]!.answer();
      await settle(element);
      expect(lines(element)[1]).toBe("[x] Task a");
    });

    it("sends one call after the other for two fast presses, so that the last one counts", async () => {
      const { element, hass } = await listed(items("a"));
      const open = slowCalls(hass);
      const box = boxes(element)[0]!;
      box.click();
      box.click();
      await element.updateComplete;
      expect(lines(element)[1]).toBe("[ ] Task a");
      expect(open.map(({ status }) => status)).toEqual(["completed"]);
      open[0]!.answer();
      await settle(element);
      // The list reports the first call late; the item does not jump back.
      await push(element, [done("a")]);
      expect(lines(element)[1]).toBe("[ ] Task a");
      expect(open.map(({ status }) => status)).toEqual(["completed", "needs_action"]);
      open[1]!.answer();
      await settle(element);
      await push(element, items("a"));
      expect(lines(element)[1]).toBe("[ ] Task a");
      expect(open).toHaveLength(2);
    });

    it("returns to what was saved last when only the second call fails", async () => {
      const { element, hass } = await listed(items("a"));
      const open = slowCalls(hass);
      const box = boxes(element)[0]!;
      box.click();
      box.click();
      open[0]!.answer();
      await settle(element);
      open[1]!.fail();
      await settle(element);
      expect(lines(element)[1]).toBe("[x] Task a | Not saved");
    });

    it("says nothing when the first call fails after the item was brought back", async () => {
      const { element, hass } = await listed(items("a"));
      const open = slowCalls(hass);
      const box = boxes(element)[0]!;
      box.click();
      box.click();
      open[0]!.fail();
      await settle(element);
      expect(lines(element)[1]).toBe("[ ] Task a");
      expect(open).toHaveLength(1);
    });

    it("follows what happens elsewhere afterwards", async () => {
      const { element } = await listed(items("a"));
      boxes(element)[0]!.click();
      await settle(element);
      await push(element, [done("a")]);
      await push(element, items("a"));
      expect(lines(element)[1]).toBe("[ ] Task a");
    });

    it("returns to what was saved before, although the list has not reported it", async () => {
      const { element, hass } = await listed(items("a"));
      const open = slowCalls(hass);
      boxes(element)[0]!.click();
      open[0]!.answer();
      await settle(element);
      boxes(element)[0]!.click();
      open[1]!.fail();
      await settle(element);
      expect(lines(element)[1]).toBe("[x] Task a | Not saved");
    });

    it("follows the list again after an undo that failed", async () => {
      const { element, hass } = await listed(items("a"));
      const open = slowCalls(hass);
      const box = boxes(element)[0]!;
      box.click();
      box.click();
      open[0]!.answer();
      await settle(element);
      open[1]!.fail();
      await settle(element);
      await push(element, [done("a")]);
      expect(lines(element)[1]).toBe("[x] Task a | Not saved");
      await push(element, items("a"));
      expect([lines(element)[1], said(element)]).toEqual(["[ ] Task a", ""]);
    });

    it("forgets that a tick failed once the item is done elsewhere", async () => {
      const { element, hass } = await listed(items("a"));
      const open = slowCalls(hass);
      boxes(element)[0]!.click();
      open[0]!.fail();
      await settle(element);
      expect(lines(element)[1]).toBe("[ ] Task a | Not saved");
      await push(element, [done("a")]);
      expect(lines(element)[1]).toBe("[x] Task a");
      await push(element, items("a"));
      expect(lines(element)[1]).toBe("[ ] Task a");
    });

    describe("when both of two fast presses are saved before the list reports", () => {
      async function pressedTwice() {
        const { element } = await listed(items("a"));
        const box = boxes(element)[0]!;
        box.click();
        box.click();
        await settle(element);
        expect(lines(element)[1]).toBe("[ ] Task a");
        return element;
      }

      it("does not tick the item for a late report of the first", async () => {
        const element = await pressedTwice();
        await push(element, [done("a")]);
        expect(lines(element)[1]).toBe("[ ] Task a");
        await push(element, items("a"));
        await push(element, [done("a")]);
        expect(lines(element)[1]).toBe("[x] Task a");
      });

      it("follows the list again after a while, also if it had nothing to report", async () => {
        const element = await pressedTwice();
        await vi.advanceTimersByTimeAsync(2 * MINUTE);
        await push(element, [done("a")]);
        expect(lines(element)[1]).toBe("[x] Task a");
      });
    });

    it("stays ticked while a slow list has reported nothing, then its report counts", async () => {
      const { element } = await listed(items("a"));
      boxes(element)[0]!.click();
      await settle(element);
      await vi.advanceTimersByTimeAsync(10 * MINUTE);
      expect(lines(element)[1]).toBe("[x] Task a");
      await push(element, items("a"));
      expect(lines(element)[1]).toBe("[ ] Task a");
    });

    it("may be answered after the page was left", async () => {
      const { element, hass } = await listed(items("a"));
      const open = slowCalls(hass);
      boxes(element)[0]!.click();
      element.remove();
      open[0]!.fail();
      await vi.advanceTimersByTimeAsync(0);
      expect(vi.getTimerCount()).toBe(0);
    });
  });

  it("subscribes anew when a calendar and a list come back, and keeps what is known", async () => {
    const element = await page(homeWith([CALENDARS[0]!, LISTS[0]!]));
    for (const { confirm } of connection.subscriptions) confirm();
    connection.last(FAMILY).push([film]);
    connection.last(HOME).pushItems(items("a"));
    await settle(element);
    const before = lines(element);
    const all = element.hass!;
    const away = withState(withState(all, FAMILY, "unavailable"), HOME, "unavailable");
    await update(element, away);
    expect(connection.subscriptions).toHaveLength(2);
    expect(lines(element).slice(0, 2)).toEqual(before.slice(0, 2));
    await update(element, all);
    await settle(element);
    expect(lines(element)).toEqual(before);
    for (const id of [FAMILY, HOME]) {
      expect(connection.of(id)).toHaveLength(2);
      expect(connection.of(id)[0]!.end).toHaveBeenCalledTimes(1);
      expect(connection.last(id).end).not.toHaveBeenCalled();
    }
    connection.last(FAMILY).push([dentist]);
    connection.last(HOME).pushItems(items("b", "a"));
    await element.updateComplete;
    expect(lines(element)).toEqual([
      "# Tomorrow",
      "15:00 – 16:00 | Dentist | Family",
      "# Household",
      "[ ] Task a",
      "[ ] Task b",
    ]);
  });

  it("drops a list that is gone while the page is open", async () => {
    const element = await page(homeWith(LISTS));
    connection.last(HOME).pushItems(items("a"));
    connection.last(GARDEN).pushItems(items("b"));
    await element.updateComplete;
    connection.last(GARDEN).confirm();
    await update(element, homeWith([LISTS[0]!]));
    await settle(element);
    expect(lines(element)).toEqual(["# Household", "[ ] Task a"]);
    expect(connection.last(GARDEN).end).toHaveBeenCalledTimes(1);
  });

  it("notices without a new state that a task is overdue, and leaves no timer", async () => {
    const { element } = await listed([item("a", { due: "2026-12-29T18:31:00" })]);
    expect(lines(element)[1]).toBe("[ ] Task a | Today · 18:31");
    await vi.advanceTimersByTimeAsync(MINUTE);
    expect(lines(element)[1]).toBe("[ ] Task a | Overdue · Today · 18:31");
    element.remove();
    expect(vi.getTimerCount()).toBe(0);
  });
});
