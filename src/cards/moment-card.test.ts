import type { LitElement } from "lit";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FakeConnection } from "../../test/connection";
import { lampWithSwitch, LIGHT_PAIRS, PAIR, type FixtureEntity } from "../../test/fixture";
import { calendar, single } from "../../test/homes/parts";
import { find, findAll, mount, recordCalls, textOf, withState } from "../../test/mount";
import { topicHass } from "../../test/topics";
import type { MomentContentView } from "../components/moment-content";
import type { FullHouseConfig, MomentConfig, MomentRule } from "../core/config";
import { watchInput } from "../core/last-input";
import { markGenerated } from "../core/saved-dashboard";
import { forgetDashboards, noteDashboard } from "../core/shown-dashboard";
import type { HomeAssistant, LovelaceCard, LovelaceCardConfig } from "../core/types";
import type { FullHousePopup } from "../popup/popup";
import { openPopup } from "../popup/controller";
import type { MomentCard } from "./moment-card";

const SPORTS = "calendar.sports";
const LAMP = "light.lamp";
const COFFEE = "switch.coffee";
const DAY = "2026-12-30";
const SECOND = 1000;
const MINUTE = 60_000;

/** A time in Zurich on the day of these tests. */
const at = (clock: string): Date => new Date(`${DAY}T${clock.padEnd(8, ":00")}+01:00`);

const time = (name: string, start: string, end: string, extra: object = {}): MomentRule => ({
  name,
  when: { type: "time", start, end },
  tiles: [LAMP],
  ...extra,
});
const MORNING = time("Morning", "05:00", "10:00");
const NOON = time("Noon", "10:00", "18:00", { tiles: [COFFEE] });
const EVENING = time("Evening", "18:00", "05:00");
const RULES = [MORNING, NOON, EVENING];
/** A few minutes apart, for two changes in a row: every minute that passes is drawn. */
const SOON = [
  time("Morning", "05:00", "09:03"),
  time("Noon", "09:03", "09:06"),
  time("Evening", "09:06", "05:00"),
];
const match: MomentRule = {
  name: "Match",
  when: { type: "calendar", calendar: SPORTS },
  tiles: [COFFEE],
};
const withCard = ({ name, when }: MomentRule, type: string): MomentRule => ({
  name,
  when,
  cards: [{ type }],
});

const ENTITIES: FixtureEntity[] = [
  single("light", "lamp", "hall", { state: "on", attributes: { friendly_name: "Lamp" } }),
  single("switch", "coffee", "hall", { attributes: { friendly_name: "Coffee" } }),
  calendar("sports"),
];
const home = (connection?: FakeConnection, language = "en"): HomeAssistant => ({
  ...topicHass(ENTITIES, { hall: "Hall" }, language),
  connection,
});

const settings = (moment?: MomentConfig): FullHouseConfig => {
  const dashboard: FullHouseConfig = { type: "custom:full-house", ...(moment && { moment }) };
  markGenerated(dashboard);
  return dashboard;
};
const on = (rules: MomentRule[], extra: MomentConfig = {}): MomentConfig => ({
  enabled: true,
  rules,
  ...extra,
});
const show = (moment?: MomentConfig, props: object = {}): Promise<MomentCard> =>
  mount<MomentCard>("fh-moment-card", {
    hass: home(),
    config: { type: "", dashboard: settings(moment) },
    ...props,
  });

/** Lets timers run and everything that follows from them be drawn. */
const pass = async (element: MomentCard, ms = 0): Promise<void> => {
  await vi.advanceTimersByTimeAsync(ms);
  await element.updateComplete;
};
const until = (element: MomentCard, clock: string): Promise<void> =>
  pass(element, at(clock).getTime() - Date.now());
const touch = (): void => void window.dispatchEvent(new Event("keydown"));

const layers = (element: Element): MomentContentView[] =>
  findAll<MomentContentView>(element, ".layer");
const looks = (element: Element): string[] =>
  layers(element).map(
    ({ classList }) =>
      ["waiting", "leaving", "entering"].find((name) => classList.contains(name)) ?? "still",
  );
const titles = (element: Element): string[] => findAll(element, ".title h2").map(textOf);
const reasons = (element: Element): string[] => findAll(element, ".title .reason").map(textOf);
const tiles = (layer: Element): HTMLElement[] => findAll(layer, ".tile");
const dots = (element: Element): HTMLElement | undefined => findAll(element, "button.dots")[0];
const marks = (element: Element): string[] =>
  findAll(element, ".dot").map(({ classList }) =>
    [classList.contains("shown") && "shown", classList.contains("now") && "now"]
      .filter(Boolean)
      .join(" "),
  );
const showAll = (element: Element): HTMLElement | undefined => findAll(element, "button.all")[0];
const popup = (): FullHousePopup => document.querySelector<FullHousePopup>("fh-popup")!;

/** Cards of others, each a plain element. They come once `isReady` says so. */
function cardsOfOthers(isReady: Promise<void> = Promise.resolve()): string[] {
  const made: string[] = [];
  window.loadCardHelpers = async () => {
    await isReady;
    return {
      createCardElement: ({ type }) => {
        made.push(type);
        return document.createElement("div") as unknown as LovelaceCard;
      },
    };
  };
  return made;
}

/** How high the contents are, by the number of their tiles or cards; tests have no layout. */
function heightsAre(heightOf: (content: MomentContentView) => number): void {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(private readonly tell: (entries: unknown[]) => void) {}
      observe(target: Element): void {
        const { host } = target.getRootNode() as ShadowRoot;
        this.tell([{ contentRect: { height: heightOf(host as MomentContentView) } }]);
      }
      disconnect(): void {}
    },
  );
}

/** Whether the user wants less motion; the returned function changes it. */
function reduceMotion(matches = true): (matches: boolean) => void {
  const query = Object.assign(new EventTarget(), { matches });
  vi.spyOn(window, "matchMedia").mockReturnValue(query as unknown as MediaQueryList);
  return (next) => {
    query.matches = next;
    query.dispatchEvent(new Event("change"));
  };
}

/** Watches of what is in view; the returned function tells whether the card is. */
function sight(): (isIntersecting: boolean) => void {
  let see: (isIntersecting: boolean) => void = () => undefined;
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe(): void {}
      disconnect(): void {}
      constructor(tell: (entries: { isIntersecting: boolean }[]) => void) {
        see = (isIntersecting) => tell([{ isIntersecting }]);
      }
    },
  );
  return (isIntersecting) => see(isIntersecting);
}

function hidePage(isHidden: boolean): void {
  vi.spyOn(document, "hidden", "get").mockReturnValue(isHidden);
  document.dispatchEvent(new Event("visibilitychange"));
}

const event = (summary: string, start: string, end: string): object => ({
  summary,
  start: at(start).toISOString(),
  end: at(end).toISOString(),
});

/** With the focus in another shadow tree a browser answers null, while happy-dom fails. */
function answerFocusElsewhere(): void {
  const { get } = Object.getOwnPropertyDescriptor(ShadowRoot.prototype, "activeElement")!;
  vi.spyOn(ShadowRoot.prototype, "activeElement", "get").mockImplementation(function (
    this: ShadowRoot,
  ) {
    const isInside = this.host.contains(document.activeElement);
    return isInside ? (get!.call(this) as Element | null) : null;
  });
}

beforeEach(() => {
  answerFocusElsewhere();
  // What was noted of the page in an earlier test lies before all of this one.
  vi.useFakeTimers({ now: at("00:00") });
  const stop = watchInput(() => undefined);
  touch();
  stop();
  vi.setSystemTime(at("09:00"));
});
afterEach(() => {
  popup()?.remove();
  document.body.replaceChildren();
  delete window.loadCardHelpers;
  forgetDashboards();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

describe("the place of the moment area", () => {
  it.each([
    ["without settings", undefined],
    ["while it is off", { enabled: false, rules: RULES }],
    ["while nobody has switched it on", { rules: RULES }],
  ])("takes no space %s", async (_, moment) => {
    const element = await show(moment);
    expect(element.hidden).toBe(true);
    expect(getComputedStyle(element).display).toBe("none");
    expect(layers(element)).toHaveLength(0);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("stays on the page while it is hidden, so that it can come back", async () => {
    const element = await show(on(RULES, { enabled: false }));
    expect(element.connectedWhileHidden).toBe(true);
    element.setConfig({ type: "", dashboard: settings(on(RULES)) });
    await pass(element);
    expect(element.hidden).toBe(false);
    expect(titles(element)).toEqual(["Morning"]);
    element.setConfig({ type: "", dashboard: settings() });
    await pass(element);
    expect(element.hidden).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });

  const pending = { callWS: () => new Promise<never>(() => undefined) };

  it("is that of the copy while the settings are pending", async () => {
    const dashboard = { type: "x", moment: on(RULES, { height: "small" }) } as const;
    const hass = { ...home(), ...pending };
    const element = await show(undefined, { hass, config: { type: "", dashboard } });
    expect(getComputedStyle(element).height).toBe("104px");
    expect(titles(element)).toEqual(["Morning"]);
    const off = await show(undefined, { hass, config: { type: "", dashboard: { type: "x" } } });
    expect(off.hidden).toBe(true);
  });

  it("is kept in medium height without a copy, until the settings say otherwise", async () => {
    const element = await show(undefined, {
      hass: { ...home(), ...pending },
      config: { type: "" },
    });
    expect(element.hidden).toBe(false);
    expect(getComputedStyle(element).height).toBe("172px");
    expect(titles(element)).toEqual([]);
    const strategy = { type: "custom:full-house", moment: on(RULES, { height: "large" }) };
    noteDashboard(null, { strategy });
    await pass(element);
    expect(getComputedStyle(element).height).toBe("240px");
    expect(titles(element)).toEqual(["Morning"]);
    noteDashboard(null, { strategy: { type: "custom:full-house" } });
    await pass(element);
    expect(element.hidden).toBe(true);
  });

  describe.each([
    ["small", "104px", "60px"],
    ["medium", "172px", "128px"],
    ["large", "240px", "196px"],
  ] as const)("in %s", (height, whole, stage) => {
    const heights = (element: Element): string[] => [
      getComputedStyle(element).height,
      getComputedStyle(find(element, ".head")).height,
      getComputedStyle(find(element, ".stage")).height,
    ];

    it("has always the same height", async () => {
      cardsOfOthers();
      heightsAre(({ cards }) => (cards ? 900 : 60));
      const expected = [whole, "44px", stage];
      expect(heights(await show(on(RULES, { height })))).toEqual(expected);
      expect(heights(await show(on([withCard(MORNING, "map")], { height })))).toEqual(expected);
      const empty = on([], { height, otherwise: { tiles: ["light.gone"] } });
      expect(heights(await show(empty))).toEqual(expected);
      const loading = await show(on([match], { height }), { hass: home(new FakeConnection()) });
      expect(layers(loading)).toHaveLength(0);
      expect(heights(loading)).toEqual(expected);
    });

    it("cuts no shadow at its sides and still has the width of the card", async () => {
      const stage = getComputedStyle(find(await show(on(RULES, { height })), ".stage"));
      const [margin, padding] = [parseFloat(stage.marginLeft), parseFloat(stage.paddingLeft)];
      expect(padding).toBeGreaterThanOrEqual(8);
      expect(margin).toBe(-padding);
    });

    it("tells Home Assistant how much space it needs", async () => {
      const element = await show(on(RULES, { height }));
      expect(element.getCardSize()).toBe(Math.ceil(parseInt(whole) / 50));
      expect(element.getGridOptions()).toEqual({ columns: "full", rows: "auto" });
    });
  });
});

describe("the head", () => {
  it("names the rule and why it applies", async () => {
    const element = await show(on(RULES));
    expect(titles(element)).toEqual(["Morning"]);
    expect(reasons(element)).toEqual(["until 10:00"]);
  });

  it("names the event of a calendar", async () => {
    vi.setSystemTime(at("13:45"));
    const connection = new FakeConnection();
    const element = await show(on([match, ...RULES]), { hass: home(connection) });
    connection.last(SPORTS).push([event("Final", "14:00", "16:00")]);
    await pass(element);
    expect([titles(element), reasons(element)]).toEqual([["Match"], ["14:00 in the calendar"]]);
  });

  it.each([
    ["en", "At home"],
    ["de", "Zuhause"],
  ])("says where nothing applies, in %s", async (language, expected) => {
    const element = await show(on([NOON]), { hass: home(undefined, language) });
    expect(titles(element)).toEqual([expected]);
    expect(reasons(element)).toEqual([]);
  });

  it.each<[string, MomentRule[], string]>([
    ["a time", [MORNING], "mdi:clock-outline"],
    [
      "a date",
      [{ ...MORNING, when: { type: "date", from: "12-01", to: "12-31" } }],
      "mdi:calendar-star",
    ],
    ["a calendar", [match], "mdi:calendar-search"],
    ["no rule", [], "mdi:home-outline"],
    ["an icon of its own", [{ ...MORNING, icon: "mdi:coffee" }], "mdi:coffee"],
  ])("has an icon for %s", async (_, rules, expected) => {
    const connection = new FakeConnection();
    const element = await show(on(rules), { hass: home(connection) });
    connection.of(SPORTS).forEach(({ push }) => push([event("Final", "09:10", "10:00")]));
    await pass(element);
    expect(find<HTMLElement & { icon: string }>(element, ".title ha-icon").icon).toBe(expected);
  });

  it("is no live region", async () => {
    expect(findAll(await show(on(RULES)), "[aria-live], [role=status]")).toHaveLength(0);
  });
});

describe("the change", () => {
  it("fades at the full minute when nobody uses the page", async () => {
    vi.setSystemTime(at("09:00:20"));
    const element = await show(on(RULES));
    await until(element, "09:59:59");
    expect([titles(element), looks(element)]).toEqual([["Morning"], ["still"]]);
    await until(element, "10:00");
    expect(looks(element)).toEqual(["leaving", "entering"]);
    expect(titles(element)).toEqual(["Morning", "Noon"]);
    expect(find(element, ".moment").classList.contains("slow")).toBe(true);
    const [old, next] = layers(element);
    expect([old!.inert, old!.getAttribute("aria-hidden")]).toEqual([true, "true"]);
    expect(next!.hasAttribute("aria-hidden")).toBe(false);
    expect(getComputedStyle(old!).gridArea).toBe(getComputedStyle(next!).gridArea);
    await pass(element, 1099);
    expect(layers(element)).toHaveLength(2);
    await pass(element, 1);
    expect(looks(element)).toEqual(["still"]);
    expect(layers(element)[0]).toBe(next);
    expect(textOf(tiles(next!)[0]!)).toBe("Coffee Closed");
  });

  it("waits until 60 s have passed without an input", async () => {
    const element = await show(on(RULES));
    await until(element, "09:59:30");
    touch();
    await until(element, "10:00:29");
    // It is still the morning that is shown, so it does not say when that begins.
    expect([titles(element), reasons(element)]).toEqual([["Morning"], ["until 10:00"]]);
    await until(element, "10:00:30");
    expect(titles(element)).toEqual(["Morning", "Noon"]);
  });

  it("waits longer after a further input", async () => {
    const element = await show(on(RULES));
    await until(element, "09:59:30");
    touch();
    await until(element, "10:00:20");
    touch();
    await until(element, "10:01:19");
    expect(titles(element)).toEqual(["Morning"]);
    await until(element, "10:01:20");
    expect(titles(element)).toEqual(["Morning", "Noon"]);
  });

  it("waits for an open popup and comes 60 s after it is closed", async () => {
    const element = await show(on(RULES));
    openPopup(element.hass!, { type: "x" }, { entityId: LAMP });
    await until(element, "10:30");
    expect(titles(element)).toEqual(["Morning"]);
    // As with the gesture for going back, of which the page hears no input.
    popup().remove();
    await pass(element, 59 * SECOND);
    expect(titles(element)).toEqual(["Morning"]);
    await pass(element, SECOND);
    expect(titles(element)).toEqual(["Morning", "Noon"]);
  });

  it("counts from the opening of a popup, too", async () => {
    const element = await show(on(RULES));
    await until(element, "09:59:50");
    openPopup(element.hass!, { type: "x" }, { entityId: LAMP });
    await pass(element, 5 * SECOND);
    popup().remove();
    await until(element, "10:00:54");
    expect(titles(element)).toEqual(["Morning"]);
    await until(element, "10:00:55");
    expect(titles(element)).toEqual(["Morning", "Noon"]);
  });

  it("comes after one that is running", async () => {
    const connection = new FakeConnection();
    const element = await show(on([match, ...RULES]), { hass: home(connection) });
    connection.last(SPORTS).push([]);
    await until(element, "10:00");
    await pass(element, 300);
    connection.last(SPORTS).push([event("Final", "10:00", "11:00")]);
    await pass(element);
    expect(titles(element)).toEqual(["Morning", "Noon"]);
    await pass(element, 800);
    expect(titles(element)).toEqual(["Noon", "Match"]);
    await pass(element, 1100);
    expect(titles(element)).toEqual(["Match"]);
  });

  it("does not come when somebody touches the page while a new card is made", async () => {
    cardsOfOthers(new Promise(() => undefined));
    const element = await show(on([MORNING, withCard(NOON, "map")]));
    await until(element, "10:00");
    expect(looks(element)).toEqual(["still", "waiting"]);
    expect(layers(element)[1]!.inert).toBe(true);
    expect(titles(element)).toEqual(["Morning"]);
    await pass(element, SECOND);
    touch();
    await pass(element, SECOND);
    expect([titles(element), looks(element)]).toEqual([["Morning"], ["still"]]);
    await pass(element, 59 * SECOND);
    expect(looks(element)).toEqual(["still", "waiting"]);
  });

  it("waits for a new card, but no longer than 2 s", async () => {
    cardsOfOthers(new Promise(() => undefined));
    const element = await show(on([MORNING, withCard(NOON, "map")]));
    await until(element, "10:00");
    await pass(element, 1999);
    expect(looks(element)).toEqual(["still", "waiting"]);
    await pass(element, 1);
    expect(looks(element)).toEqual(["leaving", "entering"]);
  });

  it("comes as soon as the new card is there", async () => {
    let load: () => void = () => undefined;
    const made = cardsOfOthers(new Promise((resolve) => (load = resolve)));
    const element = await show(on([MORNING, withCard(NOON, "map")]));
    await until(element, "10:00");
    await pass(element, 500);
    load();
    await pass(element);
    expect(looks(element)).toEqual(["leaving", "entering"]);
    await pass(element, 1100);
    expect(looks(element)).toEqual(["still"]);
    expect(made).toEqual(["map"]);
  });

  it("does not happen when only a state changes, which shows in place", async () => {
    const element = await show(on(RULES));
    const [layer] = layers(element);
    element.hass = withState(element.hass!, LAMP, "off");
    await pass(element);
    expect(layers(element)).toEqual([layer]);
    expect(textOf(tiles(layer!)[0]!)).toBe("Lamp Closed");
  });

  it("does not happen when the event of the same rule becomes another", async () => {
    const connection = new FakeConnection();
    const element = await show(on([match]), { hass: home(connection) });
    connection.last(SPORTS).push([event("Final", "09:10", "10:00")]);
    await pass(element);
    const [layer] = layers(element);
    connection.last(SPORTS).push([event("Final", "09:20", "10:00")]);
    await pass(element);
    expect(layers(element)).toEqual([layer]);
    expect(reasons(element)).toEqual(["09:20 in the calendar"]);
  });
});

describe("a change that nobody sees", () => {
  it("is there when the page is shown again, without a fade", async () => {
    const element = await show(on(RULES));
    hidePage(true);
    // A browser stops the timers of a page in the background.
    vi.setSystemTime(at("11:00"));
    hidePage(false);
    await element.updateComplete;
    expect([titles(element), looks(element)]).toEqual([["Noon"], ["still"]]);
  });

  it("comes at once while the page is hidden, also right after an input", async () => {
    const element = await show(on(RULES));
    await until(element, "09:59:50");
    touch();
    hidePage(true);
    await until(element, "10:00");
    expect([titles(element), looks(element)]).toEqual([["Noon"], ["still"]]);
  });

  it("ends a fade when the page is hidden", async () => {
    const element = await show(on(RULES));
    await until(element, "10:00");
    expect(looks(element)).toEqual(["leaving", "entering"]);
    hidePage(true);
    await element.updateComplete;
    expect([titles(element), looks(element)]).toEqual([["Noon"], ["still"]]);
  });

  it("ends browsing, too", async () => {
    const element = await show(on(RULES));
    touch();
    dots(element)!.click();
    await pass(element, 180);
    hidePage(true);
    hidePage(false);
    await element.updateComplete;
    expect([titles(element), looks(element)]).toEqual([["Morning"], ["still"]]);
  });

  it("comes without a fade out of view", async () => {
    const see = sight();
    const element = await show(on(SOON));
    see(false);
    await until(element, "09:03");
    expect([titles(element), looks(element)]).toEqual([["Noon"], ["still"]]);
    see(true);
    await until(element, "09:06");
    expect(looks(element)).toEqual(["leaving", "entering"]);
  });

  it("counts as seen where the browser cannot tell", async () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    vi.stubGlobal("ResizeObserver", undefined);
    const element = await show(on(RULES));
    expect(showAll(element)).toBeUndefined();
    await until(element, "10:00");
    expect(looks(element)).toEqual(["leaving", "entering"]);
  });

  it("is there when the view comes back", async () => {
    const element = await show(on(RULES));
    element.remove();
    vi.setSystemTime(at("11:00"));
    document.body.append(element);
    await element.updateComplete;
    expect([titles(element), looks(element)]).toEqual([["Noon"], ["still"]]);
  });
});

describe("a card that comes back in the same moment as a new state of the home", () => {
  const back = [
    [
      "after",
      (element: MomentCard, hass: HomeAssistant) => {
        document.body.append(element);
        element.hass = hass;
      },
    ],
    [
      "before",
      (element: MomentCard, hass: HomeAssistant) => {
        element.hass = hass;
        document.body.append(element);
      },
    ],
  ] as const;

  it.each(back)("shows what applies, with the state %s it", async (_, putBack) => {
    const element = await show(on(RULES));
    element.remove();
    vi.setSystemTime(at("11:00"));
    putBack(element, withState(element.hass!, SPORTS, "on"));
    await element.updateComplete;
    expect(titles(element)).toEqual(["Noon"]);
  });

  it.each(back)("goes on looking at the clock, with the state %s it", async (_, putBack) => {
    const element = await show(on(RULES));
    element.remove();
    await vi.advanceTimersByTimeAsync(SECOND);
    putBack(element, withState(element.hass!, SPORTS, "on"));
    await until(element, "10:30");
    expect(titles(element)).toEqual(["Noon"]);
  });

  it("does not miss the answer of a calendar either", async () => {
    const connection = new FakeConnection();
    const element = await show(on([match, ...RULES]), { hass: home(connection) });
    connection.last(SPORTS).push([event("Final", "09:00", "10:00")]);
    element.hass = withState(element.hass!, "switch.coffee", "off");
    await element.updateComplete;
    expect(titles(element)).toEqual(["Match"]);
  });
});

describe("a card that has just appeared", () => {
  it("waits as after an input, because somebody has opened the page", async () => {
    vi.setSystemTime(at("09:59:55"));
    // On another page, where nobody listens.
    touch();
    vi.setSystemTime(at("09:59:56"));
    const element = await show(on(RULES));
    expect(titles(element)).toEqual(["Morning"]);
    await until(element, "10:00:55");
    expect(titles(element)).toEqual(["Morning"]);
    await until(element, "10:00:56");
    expect(titles(element)).toEqual(["Morning", "Noon"]);
  });
});

describe("a device that wakes up", () => {
  const sleepUntil = (clock: string): void => void vi.setSystemTime(at(clock));

  it("shows the right content at the first input, without a fade", async () => {
    const element = await show(on(RULES));
    await until(element, "09:00:30");
    sleepUntil("11:00");
    touch();
    await element.updateComplete;
    expect([titles(element), looks(element)]).toEqual([["Noon"], ["still"]]);
  });

  it("shows it with the next look at the clock, also when it was just touched", async () => {
    const element = await show(on(RULES));
    await until(element, "09:00:30");
    sleepUntil("11:00");
    await pass(element, 30 * SECOND);
    expect([titles(element), looks(element)]).toEqual([["Noon"], ["still"]]);
  });

  it("does so in the middle of a fade", async () => {
    const element = await show(on(RULES));
    await until(element, "10:00");
    await pass(element, 100);
    sleepUntil("19:00");
    touch();
    await element.updateComplete;
    expect([titles(element), looks(element)]).toEqual([["Evening"], ["still"]]);
  });

  it("waits as usual when it was only a little late", async () => {
    const element = await show(on(RULES));
    await until(element, "09:59:58");
    sleepUntil("10:00:01");
    touch();
    await pass(element, 2 * SECOND);
    expect(titles(element)).toEqual(["Morning"]);
  });

  it("does not let the tap that woke it reach the new content", async () => {
    const hass = home();
    const calls = recordCalls(hass);
    const element = await show(on([{ ...NOON, tiles: [LAMP] }]), { hass });
    await until(element, "09:00:30");
    sleepUntil("11:00");
    const press = { pointerId: 1, isPrimary: true, bubbles: true, composed: true };
    tiles(layers(element)[0]!)[0]?.dispatchEvent(new PointerEvent("pointerdown", press));
    await pass(element);
    expect(titles(element)).toEqual(["Noon"]);
    await pass(element, 150);
    const [tile] = tiles(layers(element)[0]!);
    tile!.dispatchEvent(new PointerEvent("pointerup", press));
    tile!.click();
    expect(calls).toEqual([]);
    tile!.dispatchEvent(new PointerEvent("pointerdown", press));
    tile!.dispatchEvent(new PointerEvent("pointerup", press));
    tile!.click();
    expect(calls).toHaveLength(1);
  });

  it("does not let it through either when the new content is drawn before the card hears of it", async () => {
    const hass = home();
    const calls = recordCalls(hass);
    const element = await show(on([MORNING, { ...NOON, tiles: [LAMP] }]), { hass });
    await until(element, "09:00:30");
    sleepUntil("11:00");
    // Between two listeners a browser runs what waits, which `dispatchEvent` does not.
    const draw = (): void => {
      vi.advanceTimersByTime(50);
      (element as unknown as { performUpdate(): void }).performUpdate();
      vi.advanceTimersByTime(50);
    };
    window.addEventListener("pointerdown", draw, { capture: true, once: true });
    const press = { pointerId: 1, isPrimary: true, bubbles: true, composed: true };
    const tap = (type: string): void =>
      void tiles(layers(element)[0]!)[0]!.dispatchEvent(new PointerEvent(type, press));
    tap("pointerdown");
    expect(titles(element)).toEqual(["Noon"]);
    await pass(element, 50);
    tap("pointerup");
    tiles(layers(element)[0]!)[0]!.click();
    expect(calls).toEqual([]);
    tap("pointerdown");
    tap("pointerup");
    tiles(layers(element)[0]!)[0]!.click();
    expect(calls).toHaveLength(1);
  });

  it("takes that tap when the content is still the same", async () => {
    const hass = home();
    const calls = recordCalls(hass);
    const element = await show(on(RULES), { hass });
    await until(element, "09:00:30");
    sleepUntil("09:45");
    const press = { pointerId: 1, isPrimary: true, bubbles: true, composed: true };
    const [tile] = tiles(layers(element)[0]!);
    tile!.dispatchEvent(new PointerEvent("pointerdown", press));
    await pass(element, 50);
    tile!.dispatchEvent(new PointerEvent("pointerup", press));
    tile!.click();
    expect(calls).toHaveLength(1);
  });
});

describe("a clock that is set back", () => {
  it("does not freeze the area", async () => {
    vi.setSystemTime(at("12:00"));
    const element = await show(on(RULES));
    touch();
    vi.setSystemTime(at("09:00"));
    await pass(element, MINUTE);
    await pass(element, 1100);
    expect(titles(element)).toEqual(["Morning"]);
  });

  it("still waits for an input after that", async () => {
    vi.setSystemTime(at("12:00"));
    const element = await show(on(RULES));
    vi.setSystemTime(at("09:30"));
    touch();
    await pass(element, 59 * SECOND);
    expect(titles(element)).toEqual(["Noon"]);
    vi.setSystemTime(at("09:00"));
    touch();
    await pass(element, 59 * SECOND);
    expect(titles(element)).toEqual(["Noon"]);
  });

  it("does not leave the area empty while a calendar is loading", async () => {
    const hass = home(new FakeConnection());
    const element = await show(on([match, MORNING]), { hass });
    vi.setSystemTime(at("08:00"));
    await pass(element, 2 * SECOND);
    expect(titles(element)).toEqual(["Morning"]);
  });
});

describe("a tap during a fade", () => {
  const press = (target: Element, type: string): void =>
    void target.dispatchEvent(
      new PointerEvent(type, { pointerId: 1, isPrimary: true, bubbles: true, composed: true }),
    );
  const LIGHTS = [MORNING, { ...NOON, tiles: [LAMP] }];

  it("reaches no content during the first half of a slow one", async () => {
    const element = await show(on(RULES));
    await until(element, "10:00");
    const inert = (): boolean[] => layers(element).map((layer) => layer.inert);
    expect(inert()).toEqual([true, true]);
    await pass(element, 749);
    expect(inert()).toEqual([true, true]);
    await pass(element, 1);
    expect([looks(element), inert()]).toEqual([
      ["leaving", "entering"],
      [true, false],
    ]);
    await pass(element, 350);
    expect(inert()).toEqual([false]);
  });

  it("reaches no content during a quick one", async () => {
    const element = await show(on(RULES));
    dots(element)!.click();
    await pass(element, 179);
    expect(layers(element).map((layer) => layer.inert)).toEqual([true, true]);
    await pass(element, 1);
    expect(layers(element).map((layer) => layer.inert)).toEqual([false]);
  });

  it("that began on the old content does nothing to the new one", async () => {
    const hass = home();
    const calls = recordCalls(hass);
    const element = await show(on(LIGHTS), { hass });
    await until(element, "09:59:59");
    press(tiles(layers(element)[0]!)[0]!, "pointerdown");
    dots(element)!.click();
    await pass(element, 400);
    const [tile] = tiles(layers(element)[0]!);
    press(tile!, "pointerup");
    tile!.click();
    expect(calls).toEqual([]);
    // The keyboard has nothing to do with that.
    await pass(element, SECOND);
    tile!.click();
    expect(calls).toHaveLength(1);
  });

  it("still reaches the dots", async () => {
    const element = await show(on(RULES));
    press(dots(element)!, "pointerdown");
    dots(element)!.click();
    await pass(element, 50);
    press(dots(element)!, "pointerup");
    dots(element)!.click();
    await pass(element, 180);
    expect(titles(element)).toEqual(["Evening"]);
  });
});

describe("with less motion", () => {
  it("changes without a fade, but waits all the same", async () => {
    reduceMotion();
    const element = await show(on(RULES));
    await until(element, "09:59:30");
    touch();
    await until(element, "10:00:29");
    expect(titles(element)).toEqual(["Morning"]);
    await until(element, "10:00:30");
    expect([titles(element), looks(element)]).toEqual([["Noon"], ["still"]]);
  });

  it("follows the setting while the page is open", async () => {
    const reduce = reduceMotion(false);
    const element = await show(on(SOON));
    await until(element, "09:03");
    expect(looks(element)).toEqual(["leaving", "entering"]);
    reduce(true);
    await element.updateComplete;
    expect(looks(element)).toEqual(["still"]);
    await until(element, "09:06");
    expect([titles(element), looks(element)]).toEqual([["Evening"], ["still"]]);
  });
});

describe("other settings", () => {
  const change = async (element: MomentCard, moment: MomentConfig): Promise<void> => {
    element.setConfig({ type: "", dashboard: settings(moment) });
    await element.updateComplete;
  };

  it("show the right content at once, also right after an input", async () => {
    const element = await show(on(RULES));
    touch();
    await change(element, on([time("Early", "05:00", "11:00", { tiles: [COFFEE] })]));
    expect([titles(element), looks(element)]).toEqual([["Early"], ["still"]]);
    expect(tiles(layers(element)[0]!).map(textOf)).toEqual(["Coffee Closed"]);
  });

  it("end what somebody browses, unless they are the same", async () => {
    const element = await show(on(RULES));
    touch();
    dots(element)!.click();
    await pass(element, 180);
    await change(element, on(RULES));
    expect(titles(element)).toEqual(["Noon"]);
    await change(element, on([...RULES].reverse()));
    expect([titles(element), looks(element)]).toEqual([["Morning"], ["still"]]);
  });
});

describe("a calendar that has not answered", () => {
  const start = async (rules = [match, ...RULES]) => {
    const connection = new FakeConnection();
    const element = await show(on(rules), { hass: home(connection) });
    return { element, push: (events: object[]) => connection.last(SPORTS).push(events) };
  };

  it("keeps the area empty for 2 s, then the best that is known shows", async () => {
    const { element } = await start();
    await pass(element, 1999);
    expect([titles(element), layers(element), dots(element)]).toEqual([[], [], undefined]);
    await pass(element, 1);
    expect([titles(element), looks(element)]).toEqual([["Morning"], ["still"]]);
  });

  it("shows the right content as soon as it answers", async () => {
    const { element, push } = await start();
    await pass(element, SECOND);
    push([event("Final", "09:00", "10:00")]);
    await element.updateComplete;
    expect([titles(element), looks(element)]).toEqual([["Match"], ["still"]]);
  });

  it("changes in the ordinary way when it answers later", async () => {
    const { element, push } = await start();
    await pass(element, 3 * SECOND);
    touch();
    push([event("Final", "09:00", "10:00")]);
    await pass(element, 59 * SECOND);
    expect(titles(element)).toEqual(["Morning"]);
    await pass(element, SECOND);
    expect(titles(element)).toEqual(["Morning", "Match"]);
  });

  it("does not hold up a rule above it", async () => {
    const { element } = await start([...RULES, match]);
    expect(titles(element)).toEqual(["Morning"]);
  });

  it("never empties what is shown, such as when the view comes back", async () => {
    const { element, push } = await start();
    push([event("Final", "09:00", "10:00")]);
    await pass(element);
    element.remove();
    document.body.append(element);
    await pass(element, SECOND);
    expect(titles(element)).toEqual(["Match"]);
  });

  it("does not stop the day for ever", async () => {
    const { element } = await start();
    await until(element, "10:00");
    expect(titles(element)).toEqual(["Morning", "Noon"]);
  });

  it("is passed over once it has failed", async () => {
    const connection = new FakeConnection();
    const element = await show(on([match, ...RULES]), { hass: home(connection) });
    connection.last(SPORTS).refuse();
    await pass(element);
    expect(titles(element)).toEqual(["Morning"]);
  });
});

describe("the dots", () => {
  const hourly = (count: number): MomentRule[] =>
    Array.from({ length: count }, (_, index) =>
      time(`Hour ${index}`, `${7 + index}:00`.padStart(5, "0"), `${8 + index}:00`.padStart(5, "0")),
    );

  it("are missing where there is only one choice", async () => {
    expect(dots(await show(on([MORNING])))).toBeUndefined();
  });

  it("are one button that says what it does and where one is", async () => {
    const element = await show(on(RULES));
    expect(findAll(element, "button.dots")).toHaveLength(1);
    expect(marks(element)).toEqual(["shown now", "", ""]);
    expect(dots(element)!.getAttribute("aria-label")).toBe("Show what comes next (1 of 3)");
    const { minWidth, height } = getComputedStyle(dots(element)!);
    expect([minWidth, height]).toEqual(["44px", "44px"]);
  });

  it("keep clear of the ring around the current one", async () => {
    const button = dots(await show(on(RULES)))!;
    const current = getComputedStyle(button.querySelector(".shown.now")!);
    const { width, outlineWidth, outlineOffset, scale } = current;
    const [size, line, offset] = [width, outlineWidth, outlineOffset].map(parseFloat);
    const ring = (size! / 2 + line! + offset!) * Number(scale);
    const free = size! / 2 + parseFloat(getComputedStyle(button).gap) - ring;
    expect(free).toBeGreaterThan(2);
  });

  it("are as many as 8, then a text", async () => {
    expect(marks(await show(on(hourly(8))))).toHaveLength(8);
    const element = await show(on(hourly(12)));
    expect(marks(element)).toEqual([]);
    expect(textOf(dots(element)!)).toBe("3/12");
    expect(dots(element)!.getAttribute("aria-label")).toBe("Show what comes next (3 of 12)");
  });

  it("have one at the end for what is shown without a rule", async () => {
    expect(marks(await show(on([NOON, EVENING])))).toEqual(["", "", "shown now"]);
  });

  it("show the next one within 180 ms, whatever the last input was", async () => {
    const element = await show(on(RULES));
    touch();
    dots(element)!.click();
    await pass(element);
    expect(looks(element)).toEqual(["leaving", "entering"]);
    expect(find(element, ".moment").classList.contains("quick")).toBe(true);
    await pass(element, 180);
    expect([titles(element), looks(element)]).toEqual([["Noon"], ["still"]]);
    expect(reasons(element)).toEqual(["from 10:00"]);
    expect(marks(element)).toEqual(["now", "shown", ""]);
  });

  it("go on from the one that is coming when they are tapped quickly, with two layers", async () => {
    const element = await show(on(RULES));
    touch();
    dots(element)!.click();
    await pass(element, 50);
    dots(element)!.click();
    expect(layers(element).length).toBeLessThanOrEqual(2);
    await pass(element);
    expect(titles(element)).toEqual(["Noon", "Evening"]);
    dots(element)!.click();
    dots(element)!.click();
    await pass(element, 180);
    expect(titles(element)).toEqual(["Noon"]);
  });

  it("do not wait long for a card that is slow", async () => {
    cardsOfOthers(new Promise(() => undefined));
    const element = await show(on([MORNING, withCard(NOON, "map")]));
    touch();
    dots(element)!.click();
    await pass(element, 300);
    expect(looks(element)).toEqual(["leaving", "entering"]);
  });

  it("leave what they say of content whose time is over", async () => {
    const element = await show(on(RULES));
    await until(element, "09:59:59");
    touch();
    await until(element, "10:00:05");
    dots(element)!.click();
    await pass(element);
    expect(titles(element)).toEqual(["Morning", "Noon"]);
    expect(reasons(element)).toEqual(["until 10:00", "until 18:00"]);
  });

  it("lead back after 20 s, slowly", async () => {
    const element = await show(on(RULES));
    touch();
    dots(element)!.click();
    await pass(element, 20 * SECOND - 1);
    expect(titles(element)).toEqual(["Noon"]);
    await pass(element, 1);
    expect(titles(element)).toEqual(["Noon", "Morning"]);
    expect(find(element, ".moment").classList.contains("slow")).toBe(true);
    await pass(element, 1100);
    expect([titles(element), reasons(element)]).toEqual([["Morning"], ["until 10:00"]]);
  });

  it("lead back to what applies by then", async () => {
    const element = await show(on(RULES));
    await until(element, "09:59:50");
    touch();
    dots(element)!.click();
    await pass(element, 180);
    dots(element)!.click();
    await pass(element, 180);
    expect(titles(element)).toEqual(["Evening"]);
    await until(element, "10:00:09");
    expect([titles(element), marks(element)]).toEqual([["Evening"], ["", "now", "shown"]]);
    await until(element, "10:00:12");
    expect(titles(element)).toEqual(["Noon"]);
  });

  it("count as an input themselves, for a screen reader that sends no other", async () => {
    const element = await show(on(RULES));
    dots(element)!.click();
    await pass(element, 19 * SECOND);
    expect(titles(element)).toEqual(["Noon"]);
  });

  it("do not lead back while a popup is open", async () => {
    const element = await show(on(RULES));
    dots(element)!.click();
    await pass(element, SECOND);
    openPopup(element.hass!, { type: "x" }, { entityId: LAMP });
    await pass(element, MINUTE);
    expect(titles(element)).toEqual(["Noon"]);
    popup().remove();
    await pass(element, 19 * SECOND);
    expect(titles(element)).toEqual(["Noon"]);
    await pass(element, SECOND);
    expect(titles(element)).toEqual(["Noon", "Morning"]);
  });

  it("end browsing where somebody comes back by hand", async () => {
    const element = await show(on(RULES));
    await until(element, "09:59:30");
    touch();
    for (let taps = 0; taps < RULES.length; taps += 1) {
      dots(element)!.click();
      await pass(element, 180);
    }
    expect(titles(element)).toEqual(["Morning"]);
    // Now the long wait counts again, not that of 20 s.
    await until(element, "10:00:20");
    expect(titles(element)).toEqual(["Morning"]);
    await until(element, "10:00:32");
    expect(titles(element)).toEqual(["Noon"]);
  });

  it("keep the one that is shown, also when its event is gone", async () => {
    const connection = new FakeConnection();
    const element = await show(on([match, MORNING]), { hass: home(connection) });
    connection.last(SPORTS).push([event("Final", "15:00", "16:00")]);
    await pass(element);
    touch();
    dots(element)!.click();
    await pass(element, 180);
    expect(titles(element)).toEqual(["Match"]);
    connection.last(SPORTS).push([]);
    await pass(element, 10 * SECOND);
    expect([titles(element), marks(element)]).toEqual([["Match"], ["now", "shown"]]);
    await pass(element, 12 * SECOND);
    expect([titles(element), dots(element)]).toEqual([["Morning"], undefined]);
  });
});

describe("a swipe", () => {
  const point = (target: Element, type: string, x: number, y = 0): PointerEvent => {
    const pointer = new PointerEvent(type, {
      pointerId: 1,
      isPrimary: true,
      clientX: 200 + x,
      clientY: 100 + y,
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    target.dispatchEvent(pointer);
    return pointer;
  };
  const swipe = (target: Element, x: number, y = 0): PointerEvent[] => [
    point(target, "pointerdown", 0),
    point(target, "pointermove", x, y),
    point(target, "pointerup", x, y),
  ];

  it("to the left over tiles shows the next, to the right the previous", async () => {
    const element = await show(on(RULES));
    swipe(tiles(layers(element)[0]!)[0]!, -40);
    await pass(element, 180);
    expect(titles(element)).toEqual(["Noon"]);
    swipe(tiles(layers(element)[0]!)[0]!, 40);
    await pass(element, 180);
    expect(titles(element)).toEqual(["Morning"]);
    swipe(find(element, ".head"), 80);
    await pass(element, 180);
    expect(titles(element)).toEqual(["Evening"]);
  });

  it("follows the direction of writing", async () => {
    const element = await show(on(RULES));
    element.style.direction = "rtl";
    swipe(find(element, ".head"), 40);
    await pass(element, 180);
    expect(titles(element)).toEqual(["Noon"]);
    swipe(find(element, ".head"), -40);
    await pass(element, 180);
    expect(titles(element)).toEqual(["Morning"]);
  });

  it("does nothing when it is short or steep", async () => {
    const element = await show(on(RULES));
    swipe(find(element, ".head"), -39);
    swipe(find(element, ".head"), -60, 50);
    await pass(element, 180);
    expect(titles(element)).toEqual(["Morning"]);
  });

  it("does not tap the tile, but the next tap does", async () => {
    const hass = home();
    const calls = recordCalls(hass);
    const element = await show(on([MORNING]), { hass });
    const [tile] = tiles(layers(element)[0]!);
    swipe(tile!, -60);
    tile!.click();
    expect(calls).toEqual([]);
    swipe(tile!, 0);
    tile!.click();
    expect(calls).toHaveLength(1);
  });

  it("does not hold up a click of the keyboard later on", async () => {
    const hass = home();
    const calls = recordCalls(hass);
    const element = await show(on([MORNING]), { hass });
    const [tile] = tiles(layers(element)[0]!);
    // After a finger has moved, no click follows.
    swipe(tile!, -60);
    await pass(element, SECOND);
    tile!.click();
    expect(calls).toHaveLength(1);
  });

  it("on a card of others belongs to that card", async () => {
    cardsOfOthers();
    const element = await show(on([withCard(MORNING, "map"), NOON]));
    await pass(element);
    const foreign = find(find(layers(element)[0]!, "fh-embedded-card"), "div");
    const pointers = swipe(foreign, -200);
    await pass(element, 180);
    expect(titles(element)).toEqual(["Morning"]);
    expect(pointers.some(({ defaultPrevented }) => defaultPrevented)).toBe(false);
    expect(getComputedStyle(layers(element)[0]!).touchAction).not.toBe("pan-y");
    swipe(find(element, ".head"), -200);
    await pass(element, 180);
    expect(titles(element)).toEqual(["Noon"]);
  });

  it("never prevents scrolling up and down", async () => {
    const element = await show(on(RULES));
    const [layer] = layers(element);
    const pointers = [...swipe(tiles(layer!)[0]!, -5, 90), ...swipe(find(element, ".head"), -80)];
    expect(pointers.some(({ defaultPrevented }) => defaultPrevented)).toBe(false);
    for (const part of [layer!, find(element, ".head")])
      expect(getComputedStyle(part).touchAction).toBe("pan-y");
  });

  it("that the browser takes over for scrolling does nothing", async () => {
    const element = await show(on(RULES));
    const head = find(element, ".head");
    point(head, "pointerdown", 0);
    point(head, "pointercancel", -10);
    point(head, "pointerup", -90);
    await pass(element, 180);
    expect(titles(element)).toEqual(["Morning"]);
  });
});

describe("Show all", () => {
  const all = [LAMP, COFFEE, "sun.sun", "sensor.a", "sensor.b", "sensor.c"];

  it("is there only when the content is higher than the stage", async () => {
    heightsAre(({ tiles: shown = [] }) => Math.ceil(shown.length / 2) * 68 - 8);
    const three = { ...MORNING, tiles: [LAMP, COFFEE, SPORTS] };
    expect(showAll(await show(on([three])))).toBeUndefined();
    const element = await show(on([three], { height: "small" }));
    expect(textOf(showAll(element)!)).toBe("Show all");
    expect(getComputedStyle(showAll(element)!).height).toBe("44px");
  });

  it("stands before the dots, so that they keep their place", async () => {
    heightsAre(() => 900);
    const element = await show(on(RULES));
    const buttons = findAll(element, ".head > button").map(
      ({ className }) => className.split(" ")[0],
    );
    expect(buttons).toEqual(["all", "dots"]);
  });

  it("goes with the content that needed it and keeps its space until then", async () => {
    heightsAre(({ tiles: shown = [] }) => (shown[0]?.id === LAMP ? 900 : 60));
    const element = await show(on(RULES));
    const button = showAll(element)!;
    expect(button.inert).toBe(false);
    button.focus();
    await until(element, "10:00");
    expect(showAll(element)).toBe(button);
    expect(button.classList.contains("leaving")).toBe(true);
    expect([button.inert, button.getAttribute("aria-hidden")]).toEqual([true, "true"]);
    expect(element.shadowRoot!.activeElement).toBe(dots(element));
    await pass(element, 1100);
    expect(showAll(element)).toBeUndefined();
  });

  it("opens a popup with all of the content", async () => {
    heightsAre(() => 900);
    const rule = { ...MORNING, icon: "mdi:coffee", tiles: all };
    const element = await show(on([rule]));
    showAll(element)!.click();
    await popup().updateComplete;
    expect(popup().stack).toEqual([
      { title: "Morning", icon: "mdi:coffee", moment: expect.objectContaining({ tiles: all }) },
    ]);
  });
});

describe("the content", () => {
  it("switches a light and opens the popup of anything else", async () => {
    const hass = home();
    const calls = recordCalls(hass);
    const element = await show(on([{ ...MORNING, tiles: [LAMP, COFFEE] }]), { hass });
    const [lamp, coffee] = tiles(layers(element)[0]!);
    lamp!.click();
    expect(calls.map(({ service }) => service)).toEqual(["toggle"]);
    coffee!.click();
    expect(popup().stack).toEqual([{ entityId: COFFEE }]);
  });

  it("is chosen by the area itself once nothing of otherwise is left", async () => {
    const element = await show(on([], { otherwise: { tiles: ["light.gone"] } }));
    expect(tiles(layers(element)[0]!).map(textOf)).toEqual(["Lights 1 light on"]);
    element.hass = { ...element.hass!, states: {} };
    await pass(element);
    expect(textOf(find(layers(element)[0]!, ".nothing"))).toBe("Nothing right now");
  });

  it("hands every new state of the home to cards of others", async () => {
    cardsOfOthers();
    const element = await show(on([withCard(MORNING, "map")]));
    await pass(element);
    const embedded = find(layers(element)[0]!, "fh-embedded-card") as unknown as {
      card: LovelaceCard;
    };
    // Nothing on the card itself shows the switch.
    element.hass = withState(element.hass!, COFFEE, "on");
    await pass(element);
    expect(embedded.card.hass).toBe(element.hass);
  });

  it("asks for the next event only where a tile can show it", async () => {
    const connection = new FakeConnection();
    await show(on(RULES), { hass: home(connection) });
    expect(connection.subscriptions).toHaveLength(0);
    const element = await show(on([{ ...MORNING, tiles: ["events"] }]), { hass: home(connection) });
    expect(connection.of(SPORTS)).toHaveLength(1);
    connection.last(SPORTS).push([event("Final", "14:00", "16:00")]);
    await pass(element);
    expect(textOf(tiles(layers(element)[0]!)[0]!)).toBe("Final 14:00");
  });

  it("shows the next event also with the topic Today hidden", async () => {
    const connection = new FakeConnection();
    const dashboard = settings(on([{ ...MORNING, tiles: ["events"] }]));
    dashboard.topics = { hide: ["today"] };
    await show(undefined, { hass: home(connection), config: { type: "", dashboard } });
    expect(connection.of(SPORTS)).toHaveLength(1);
  });
});

describe("the keyboard focus", () => {
  const focusTile = (element: Element): void => {
    tiles(layers(element)[0]!)[0]!.focus();
    expect(element.shadowRoot!.activeElement).toBe(layers(element)[0]);
  };

  it("moves from leaving content to the dots", async () => {
    const element = await show(on(RULES));
    focusTile(element);
    await until(element, "10:00");
    expect(element.shadowRoot!.activeElement).toBe(dots(element));
  });

  it("moves to the head where there are no dots", async () => {
    reduceMotion();
    const connection = new FakeConnection();
    const element = await show(on([match]), { hass: home(connection) });
    connection.last(SPORTS).push([event("Final", "09:00", "09:20")]);
    await pass(element);
    focusTile(element);
    connection.last(SPORTS).push([]);
    await until(element, "09:05");
    expect(titles(element)).toEqual(["At home"]);
    expect(element.shadowRoot!.activeElement).toBe(find(element, ".head"));
  });

  it("moves from the dots to the head when they disappear", async () => {
    const connection = new FakeConnection();
    const element = await show(on([match, MORNING]), { hass: home(connection) });
    connection.last(SPORTS).push([event("Final", "15:00", "16:00")]);
    await pass(element);
    dots(element)!.focus();
    connection.last(SPORTS).push([]);
    await pass(element);
    expect(dots(element)).toBeUndefined();
    expect(element.shadowRoot!.activeElement).toBe(find(element, ".head"));
  });

  it("stays where it is outside of the content", async () => {
    const element = await show(on(RULES));
    const other = document.body.appendChild(document.createElement("button"));
    other.focus();
    await until(element, "10:00");
    expect(document.activeElement).toBe(other);
  });
});

describe("while cards are edited", () => {
  it("shows the current rule without a fade and without timers", async () => {
    const element = await show(on(RULES), { preview: true });
    expect(titles(element)).toEqual(["Morning"]);
    expect(vi.getTimerCount()).toBe(0);
    vi.setSystemTime(at("11:00"));
    element.hass = withState(element.hass!, LAMP, "off");
    await pass(element);
    expect([titles(element), looks(element)]).toEqual([["Noon"], ["still"]]);
    dots(element)!.click();
    await pass(element);
    expect(titles(element)).toEqual(["Noon"]);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("shows the automatic tiles where nothing is set up", async () => {
    const element = await show(undefined, { preview: true, config: { type: "" } });
    expect(element.hidden).toBe(false);
    expect(titles(element)).toEqual(["At home"]);
    expect(tiles(layers(element)[0]!).map(textOf)).toEqual(["Lights 1 light on"]);
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("a moment card within the moment area", () => {
  const NOTE = "This area cannot contain itself.";
  /** So many that nesting without end shows, and few enough that the test ends. */
  const MOST = 5;
  const MOMENT = { type: "custom:fh-moment-card" };
  const STACK = { type: "vertical-stack", cards: [MOMENT] };

  /** Home Assistant's way of making cards; the stack keeps its cards in its shadow root. */
  function cardsAreMade(): MomentCard[] {
    const made: MomentCard[] = [];
    const create = (config: LovelaceCardConfig): LovelaceCard => {
      if (config.type === MOMENT.type && made.length < MOST) {
        const card = document.createElement("fh-moment-card") as MomentCard;
        card.setConfig(config);
        card.hass = home();
        made.push(card);
        return card as unknown as LovelaceCard;
      }
      const stack = document.createElement("div");
      const root = stack.attachShadow({ mode: "open" });
      for (const card of (config.cards ?? []) as LovelaceCardConfig[])
        root.appendChild(document.createElement("div")).append(create(card));
      return stack as unknown as LovelaceCard;
    };
    window.loadCardHelpers = async () => ({ createCardElement: create });
    return made;
  }
  const rule = (card: object): MomentRule => ({
    name: "Self",
    when: { type: "time", start: "00:00", end: "00:00" },
    cards: [card as LovelaceCardConfig],
  });
  /** Saves the rule, so that every moment card without settings of its own finds it. */
  const save = (moment: MomentConfig): void => {
    const strategy = { type: "custom:full-house", moment };
    noteDashboard(null, { strategy });
  };
  const expectQuiet = (card: MomentCard): void => {
    expect(textOf(find(card, ".notice"))).toBe(NOTE);
    expect(card.hidden).toBe(false);
    expect(getComputedStyle(card).height).not.toBe("172px");
    expect(findAll(card, ".moment, fh-moment-content")).toHaveLength(0);
  };

  describe.each([
    ["directly", MOMENT],
    ["through a stack", STACK],
  ])("%s", (_, card) => {
    it("says so and makes no further one", async () => {
      const made = cardsAreMade();
      save(on([rule(card)]));
      const element = await show(undefined, { config: { type: "" } });
      await pass(element, 5 * SECOND);
      expect(made).toHaveLength(1);
      expectQuiet(made[0]!);
      expect(titles(element)).toEqual(["Self"]);
    });

    it("does so in the popup with all of the content", async () => {
      const made = cardsAreMade();
      const moment = on([rule(card)]);
      save(moment);
      openPopup(home(), settings(moment), { title: "Self", icon: "", moment: rule(card) });
      await popup().updateComplete;
      await vi.advanceTimersByTimeAsync(SECOND);
      expect(made).toHaveLength(1);
      expectQuiet(made[0]!);
    });

    it("does so in the settings of the area", async () => {
      const made = cardsAreMade();
      save(on([rule(card)]));
      const element = await mount<LitElement>("fh-moment-settings", {
        hass: home(),
        config: { type: "x", moment: on([rule(card)]) },
      });
      find(element, `button[aria-label="Edit: Self"]`).click();
      // So long the settings wait for the editor of Home Assistant, which tests do not have.
      await vi.advanceTimersByTimeAsync(6 * SECOND);
      expect(made).toHaveLength(1);
      expectQuiet(made[0]!);
    });
  });

  it("starts no timer, no listener and no subscription", async () => {
    const connection = new FakeConnection();
    save(on([match, { ...MORNING, tiles: ["events"] }]));
    const outside = document.body.appendChild(document.createElement("fh-moment-content"));
    const inner = document.createElement("fh-moment-card") as MomentCard;
    inner.hass = home(connection);
    inner.setConfig({ type: "" });
    const listen = [window, document].map((target) => vi.spyOn(target, "addEventListener"));
    outside.append(inner);
    await pass(inner);
    expectQuiet(inner);
    expect(vi.getTimerCount()).toBe(0);
    expect(connection.subscriptions).toHaveLength(0);
    listen.forEach((added) => expect(added).not.toHaveBeenCalled());
  });

  it("works again once it is moved out, and stops when it is moved in", async () => {
    const made = cardsAreMade();
    save(on([rule(STACK)]));
    const element = await show(undefined, { config: { type: "" } });
    await pass(element, SECOND);
    const [inner] = made;
    save(on(RULES));
    document.body.append(inner!);
    await pass(inner!);
    expect(findAll(inner!, ".notice")).toHaveLength(0);
    expect(titles(inner!)).toEqual(["Morning"]);
    expect(getComputedStyle(inner!).height).toBe("172px");
    const other = document.body.appendChild(document.createElement("fh-moment-content"));
    other.append(inner!);
    await pass(inner!);
    expectQuiet(inner!);
  });
});

describe("several cards", () => {
  it("show their own rules and leave nothing behind", async () => {
    const connection = new FakeConnection();
    const listeners = new Map<string, number>();
    for (const target of [window, document] as EventTarget[]) {
      const [add, remove] = [target.addEventListener, target.removeEventListener];
      const count = (type: string, by: number): void =>
        void listeners.set(type, (listeners.get(type) ?? 0) + by);
      vi.spyOn(target, "addEventListener").mockImplementation(function (
        this: EventTarget,
        ...args
      ) {
        count(args[0], 1);
        return add.apply(target, args);
      });
      vi.spyOn(target, "removeEventListener").mockImplementation(function (...args) {
        count(args[0], -1);
        return remove.apply(target, args);
      });
    }
    const hass = home(connection);
    const first = await show(on([match, ...RULES]), { hass });
    const second = await show(on([time("Second", "00:00", "00:00")]), { hass });
    connection.last(SPORTS).confirm();
    connection.last(SPORTS).push([event("Final", "09:00", "10:00")]);
    await pass(first);
    expect([titles(first), titles(second)]).toEqual([["Match"], ["Second"]]);
    dots(first)!.click();
    await pass(first, 50);
    // A last change of the home arrives just when the cards leave the page.
    first.hass = withState(hass, LAMP, "off");
    first.remove();
    second.remove();
    await pass(first);
    expect(vi.getTimerCount()).toBe(0);
    expect(connection.last(SPORTS).end).toHaveBeenCalledOnce();
    expect(connection.of(SPORTS)).toHaveLength(1);
    expect([...listeners.values()].every((count) => count === 0)).toBe(true);
    expect(listeners.size).toBeGreaterThan(3);
  });
});

describe("a lamp and its switch in the moment area", () => {
  it.each([PAIR.switchId, PAIR.lampId])("follow both parts under %s", async (id) => {
    const dashboard = { ...settings(on([time("All day", "00:00", "00:00", { tiles: [id] })])) };
    dashboard.light_pairs = LIGHT_PAIRS;
    markGenerated(dashboard);
    const hass = topicHass(lampWithSwitch("hall", { on: true }), { hall: "Hall" });
    const element = await show(undefined, { hass, config: { type: "", dashboard } });
    const text = async (): Promise<string> => {
      await pass(element);
      return tiles(layers(element)[0]!).map(textOf).join();
    };
    expect(await text()).toBe("Arc lamp 50 %");
    const dark = withState(hass, PAIR.lampId, "off");
    element.hass = dark;
    expect(await text()).not.toContain("%");
    element.hass = withState(dark, PAIR.lampId, "on");
    expect(await text()).toContain("%");
    element.hass = withState(hass, PAIR.switchId, "off");
    expect(await text()).not.toContain("%");
  });
});
