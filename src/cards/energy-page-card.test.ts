import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { FixtureEntity } from "../../test/fixture";
import { device, type Value } from "../../test/homes/topic-pages";
import { find, findAll, mount, textOf, withState } from "../../test/mount";
import { topicHass } from "../../test/topics";
import type { FullHouseConfig } from "../core/config";
import { markGenerated } from "../core/saved-dashboard";
import { forgetDashboards } from "../core/shown-dashboard";
import { forgetDaySums } from "../core/topics/day-sums";
import { forgetEnergyPrefs, onEnergyPrefs } from "../core/topics/energy-prefs";
import type { HomeAssistant } from "../core/types";
import type { FullHousePopup } from "../popup/popup";
import type { EnergyPageCard } from "./energy-page-card";
import type { FieldCard } from "./field-card";

const PAGE = "fh-energy-page-card";
const TILE = "fh-field-card";
const PREFS = "energy/get_prefs";
const SUMS = "recorder/statistics_during_period";
const MINUTE = 60_000;
/** 18:00 in Zurich. */
const NOW = new Date("2026-03-12T17:00:00Z");
const TODAY = "2026-03-12";
const YESTERDAY = "2026-03-11";
const AREAS = { kitchen: "Kitchen", cellar: "Cellar" };
const WATT = { device_class: "power", unit_of_measurement: "W" };
const KWH = { device_class: "energy", unit_of_measurement: "kWh" };
const PRICE = { unit_of_measurement: "€/kWh" };
const CARBON = { unit_of_measurement: "gCO2eq/kWh" };

const of = (name: string, values: Value[], rest: Partial<FixtureEntity> = {}): FixtureEntity[] =>
  device(name, `mystery_${name}`, values, rest);
const METER_POWER = of("meter", [["grid_power", 400, WATT]]);
const METER = [...METER_POWER, ...of("meter", [["grid_import", 5000, KWH]])];
const ROOF = of("roof", [
  ["solar_power", 1800, WATT],
  ["solar_energy", 900, KWH],
]);
/** Nothing but the preferences knows what this is. */
const STORE = of("store", [
  ["battery_power", 0, WATT],
  ["level", 64, { device_class: "battery", unit_of_measurement: "%" }],
]);
const PRICES = of(
  "prices",
  [
    ["current_price", 0.28, PRICE],
    ["next_hour_price", 0.24, PRICE],
  ],
  { service: true },
);
const GREEN = of("co2", [["carbon_intensity", 120, CARBON]], { service: true });
const plug = (name: string, power: number): FixtureEntity[] =>
  of(
    name,
    [
      ["power", power, WATT],
      ["energy", 9, KWH],
    ],
    { area: "kitchen" },
  );
const PLUGS = [
  ...plug("washer", 1100),
  ...plug("television", 120),
  ...plug("fridge", 90),
  ...plug("server", 85),
  ...plug("fan", 20),
  ...plug("charger", 1),
];
const FULL = [...METER, ...ROOF, ...STORE, ...PRICES, ...GREEN, ...PLUGS];

const SET_UP = {
  energy_sources: [
    {
      type: "grid",
      stat_energy_from: "sensor.meter_grid_import",
      stat_rate: "sensor.meter_grid_power",
      stat_cost: "shop:cost",
    },
    {
      type: "solar",
      stat_energy_from: "sensor.roof_solar_energy",
      stat_rate: "sensor.roof_solar_power",
    },
    { type: "battery", stat_soc: "sensor.store_level", stat_rate: "sensor.store_battery_power" },
  ],
};
const midnight = (day: string): number => Date.parse(`${day}T00:00:00+01:00`);
const rows = (yesterday: number, today: number): object[] => [
  { start: midnight(YESTERDAY), change: yesterday },
  { start: midnight(TODAY), change: today },
];
const PAST = {
  "sensor.meter_grid_import": rows(5, 3),
  "sensor.roof_solar_energy": rows(7, 4),
  "sensor.washer_energy": rows(2, 1),
  "sensor.fridge_energy": rows(1, 0.5),
  "shop:cost": rows(2, 1.5),
};

/** What Home Assistant answers by the type of the question; an error is a refusal. */
let answers: Record<string, unknown>;
const callWS = vi.fn(async ({ type }: { type: string }): Promise<unknown> => {
  const answer = await answers[type];
  if (answer instanceof Error) throw answer;
  return answer;
});
const askedFor = (type: string) => callWS.mock.calls.filter(([message]) => message.type === type);
/** Lets the test say when the answer comes. */
function later(type: string): (answer: unknown) => void {
  let answer: (value: unknown) => void = () => undefined;
  answers[type] = new Promise((resolve) => (answer = resolve));
  return (value) => answer(value);
}

const homeOf = (entities: FixtureEntity[], language = "en"): HomeAssistant => {
  const hass = topicHass(entities, AREAS, language);
  return {
    ...hass,
    config: { ...hass.config, currency: "EUR" },
    user: { is_admin: false },
    callWS: callWS as HomeAssistant["callWS"],
  };
};
const SHOW = { energy: "show" } as const;
const dashboard = (own: Partial<FullHouseConfig> = {}): FullHouseConfig => {
  const config: FullHouseConfig = {
    type: "custom:full-house",
    ...own,
    topics: { fields: SHOW, ...own.topics },
  };
  markGenerated(config);
  return config;
};
const settled = async (element: { updateComplete: Promise<unknown> }): Promise<void> => {
  await vi.advanceTimersByTimeAsync(0);
  await element.updateComplete;
};
const show = async <T extends EnergyPageCard | FieldCard>(
  tag: string,
  hass: HomeAssistant,
  own?: Partial<FullHouseConfig>,
): Promise<T> => {
  const element = await mount<T>(tag, {
    hass,
    config: { type: "", topic: "energy", dashboard: dashboard(own) },
  });
  await settled(element);
  return element;
};
const page = (entities: FixtureEntity[]): Promise<EnergyPageCard> => show(PAGE, homeOf(entities));
const update = async (element: EnergyPageCard | FieldCard, hass: HomeAssistant): Promise<void> => {
  element.hass = hass;
  await settled(element);
};
/** Leaves the page and opens it again, without a new state. */
const reopen = async (element: EnergyPageCard): Promise<void> => {
  element.remove();
  document.body.append(element);
  await settled(element);
};
/** Without the longer one that only keeps its space. */
const titleOf = (heading: Element): string => textOf(heading.querySelector("span span") ?? heading);
const headings = (element: Element): string[] => findAll(element, "h2").map(titleOf);
/** The figures of a part, by its heading. */
const partOf = (element: Element, heading: string): Element =>
  findAll(element, "h2").find((item) => titleOf(item) === heading)!.nextElementSibling!;
const mainOf = (element: Element): string =>
  [".large", ".large + .label"].map((part) => textOf(find(element, part))).join(" ");
const figuresIn = (part: Element): Record<string, string> =>
  Object.fromEntries(
    [...part.querySelectorAll(":not(.reserved) > dl > div")].map((item) => [
      textOf(item.querySelector("dt")!),
      textOf(item.querySelector("dd")!),
    ]),
  );
const barsIn = (element: Element): string[] =>
  findAll(element, ".bars li span:first-child").map(textOf);
const FLAT = Array<string>(7).fill("–");
const linesIn = (part: Element): string[] => [...part.querySelectorAll(".line .name")].map(textOf);
const opener = (element: Element): HTMLElement => find(element, "button[aria-expanded]");
const WEEK = "The last seven days";
const MOST = "Uses most right now";

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
  window.history.replaceState(null, "", "/full-house/topic-energy");
  answers = { [PREFS]: SET_UP, "energy/info": { cost_sensors: {} }, [SUMS]: PAST };
  callWS.mockClear();
  forgetEnergyPrefs();
  forgetDaySums();
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
});
afterEach(() => {
  document.querySelector("fh-popup")?.remove();
  document.body.replaceChildren();
  forgetDashboards();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("the page of energy", () => {
  it("says what flows now, what it costs, what the week was and what uses most", async () => {
    const element = await page(FULL);
    expect(headings(element)).toEqual(["Now", "Electricity", WEEK, MOST]);
    expect(mainOf(element)).toBe("400 W from the grid");
    expect(figuresIn(partOf(element, "Now"))).toEqual({
      Use: "2.2 kW",
      Solar: "1.8 kW",
      Battery: "64 %",
    });
    expect(linesIn(partOf(element, "Electricity"))).toEqual(["Price now", "CO₂ of the grid"]);
    expect(barsIn(element)).toEqual([...Array<string>(5).fill("–"), "12", "7"]);
    expect(figuresIn(partOf(element, WEEK))).toEqual({
      Today: "7 kWh",
      "Solar today": "4 kWh",
      "Cost today": "€1.50",
    });
    expect(linesIn(partOf(element, MOST))).toEqual([
      ...["Washer", "Television", "Fridge", "Server"],
      "All 6 devices",
    ]);
  });

  it.each([
    ["a meter alone", METER_POWER, ["Now"]],
    ["prices alone", [...PRICES, ...GREEN], ["Electricity"]],
    ["devices alone", PLUGS, ["Now", "Measured in the last seven days", MOST]],
  ])("leaves out what there is nothing for, with %s", async (_, entities, titles) => {
    answers[PREFS] = { energy_sources: [] };
    const element = await page(entities);
    await reopen(element);
    expect(headings(element)).toEqual(titles);
  });

  it("measures at devices where there is no meter, with today and yesterday", async () => {
    answers[PREFS] = { energy_sources: [] };
    const element = await page(PLUGS);
    expect(mainOf(element)).toBe("1.4 kW measured at 6 devices");
    expect(figuresIn(partOf(element, "Now"))).toEqual({ Today: "1.5 kWh", Yesterday: "3 kWh" });
    expect(barsIn(element).slice(-2)).toEqual(["3", "1.5"]);
  });

  it("says so in the usual words where nothing is left", async () => {
    expect(textOf(find(await page([]), ".empty"))).toBe("Nothing so far");
    // Which of two roofs is told twice is unknown, so none is shown.
    const roofs = ["roof", "barn"].flatMap((name) => of(name, [["solar_power", 900, WATT]]));
    answers[PREFS] = { energy_sources: [] };
    expect(textOf(find(await page(roofs), ".empty"))).toBe("No values at the moment");
  });

  it.each([
    ["the grid", of("meter", [["grid_import", 5000, KWH]]), "5,000 kWh Meter reading · meter"],
    ["the sun", of("roof", [["solar_energy", 900, KWH]]), "900 kWh Meter reading · roof"],
  ])("has the reading of a counter of %s that has no past, as the tile", async (_, home, text) => {
    answers[PREFS] = { energy_sources: [] };
    answers[SUMS] = {};
    const element = await page(home);
    expect(mainOf(element)).toBe(text);
    await reopen(element);
    expect(headings(element)).toEqual(["Now"]);
    expect(mainOf(element)).toBe(text);
    const tile = await show<FieldCard>(TILE, homeOf(home));
    expect([".figure", ".label"].map((part) => textOf(find(tile, part))).join(" ")).toBe(text);
  });

  it("still works with less than a page needs", async () => {
    answers[PREFS] = { energy_sources: [] };
    expect(headings(await page(PRICES))).toEqual(["Electricity"]);
  });

  it("waits for the saved settings on a dashboard that is edited by hand", async () => {
    const answer = later("lovelace/config");
    const element = await mount<EnergyPageCard>(PAGE, { hass: homeOf(FULL), config: { type: "" } });
    await settled(element);
    expect(findAll(element, "h2")).toHaveLength(0);
    expect(askedFor(PREFS)).toHaveLength(0);
    answer({ views: [] });
    await settled(element);
    await settled(element);
    expect(headings(element)[0]).toBe("Now");
  });
});

describe("what the page of energy asks for", () => {
  it("is asked for only after the first drawing, the sums only once the preferences are known", async () => {
    const answer = later(PREFS);
    const seen: string[] = [];
    callWS.mockImplementationOnce(async () => {
      seen.push(...headings(document.querySelector(PAGE)!));
      return answers[PREFS];
    });
    const element = await page(FULL);
    expect(seen).toEqual(["Now", "Electricity", WEEK, MOST]);
    expect(askedFor(PREFS)).toHaveLength(1);
    expect(askedFor(SUMS)).toHaveLength(0);
    answer(SET_UP);
    await settled(element);
    expect(askedFor(SUMS).map(([message]) => message)).toMatchObject([
      {
        statistic_ids: ["sensor.meter_grid_import", "sensor.roof_solar_energy", "shop:cost"],
      },
    ]);
  });

  it("moves nothing when it arrives", async () => {
    const [answerPrefs, answerSums] = [later(PREFS), later(SUMS)];
    const element = await page(FULL);
    const shape = (): unknown => [
      headings(element),
      findAll(element, "dl").length,
      findAll(element, ".bars li").length,
      findAll(element, ".line").length,
    ];
    const before = shape();
    expect(barsIn(element)).toEqual(FLAT);
    expect(figuresIn(partOf(element, "Now"))).toEqual({ Solar: "1.8 kW" });
    expect(figuresIn(partOf(element, WEEK))).toEqual({ Today: "–", "Solar today": "–" });
    answerPrefs(SET_UP);
    await settled(element);
    expect(shape()).toEqual(before);
    expect(barsIn(element)).toEqual(FLAT);
    expect(figuresIn(partOf(element, "Now"))).toMatchObject({ Battery: "64 %" });
    answerSums(PAST);
    await settled(element);
    expect(shape()).toEqual(before);
    expect(barsIn(element).slice(-2)).toEqual(["12", "7"]);
  });

  it("keeps the place of figures that only the preferences may bring, unseen", async () => {
    const answer = later(PREFS);
    const element = await page(METER);
    const row = (): Element => find(element, ".surface .stack");
    expect(row().querySelectorAll("dl")).toHaveLength(1);
    expect(row().querySelector("dl")!.parentElement!.getAttribute("aria-hidden")).toBe("true");
    expect(figuresIn(partOf(element, "Now"))).toEqual({});
    answer({ energy_sources: [SET_UP.energy_sources[0]] });
    await settled(element);
    expect(figuresIn(partOf(element, "Now"))).toEqual({ Use: "400 W" });
  });

  describe("keeps every place until the page is left", () => {
    /** What gives the page its height, in its order. */
    const shape = (element: Element): string[] =>
      findAll(element, "h2, .large, div.stack, .bars, .line").map(
        ({ tagName, className }) => `${tagName} ${className}`,
      );
    /** The rows whose place is there without a figure. */
    const reserved = (element: Element): number =>
      findAll(element, "div.stack").filter(({ firstElementChild }) =>
        firstElementChild!.classList.contains("reserved"),
      ).length;
    const COUNTERS = [{ type: "grid", stat_energy_from: "sensor.meter_grid_import" }];
    const METER_AND_PLUGS = [...METER_POWER, ...PLUGS];

    it.each([
      ["have only counters", METER, { energy_sources: COUNTERS }, 1],
      ["do not exist", METER, { energy_sources: [] }, 1],
      ["cannot be read", METER, new Error("down"), 1],
      ["name no counter of a meter", METER_AND_PLUGS, { energy_sources: [] }, 2],
      ["do not exist for devices alone", PLUGS, { energy_sources: [] }, 1],
    ])("where the preferences %s", async (_, entities, prefs, count) => {
      const answer = later(PREFS);
      const element = await page(entities);
      const before = shape(element);
      answer(prefs);
      await settled(element);
      await settled(element);
      expect(shape(element)).toEqual(before);
      expect(reserved(element)).toBe(count);
      await reopen(element);
      expect(reserved(element)).toBe(0);
      expect(shape(element).length).toBe(before.length - count);
    });

    it("with the space of names that need two lines, until the page is left", async () => {
      const element = await page(FULL);
      const unseen = (): string[] => findAll(element, ".reserved").map(textOf);
      expect(unseen()).toEqual([
        "Use – Solar – from the battery –",
        WEEK,
        ...["Use", "From the grid,"].map((what) => `${what} in kilowatt-hours`),
        "Today – Solar today – Cost today –",
      ]);
      await reopen(element);
      expect(unseen()).toEqual([]);
      forgetEnergyPrefs();
      const ofDevices = await page(PLUGS);
      expect(findAll(ofDevices, ".reserved").map(textOf)).toContain(
        "Measured in the last seven days",
      );
    });

    it("where the sums cannot be read, as a week without values", async () => {
      const answer = later(SUMS);
      const element = await page(FULL);
      const before = shape(element);
      answer(new Error("down"));
      await settled(element);
      expect(shape(element)).toEqual(before);
      expect(barsIn(element)).toEqual(FLAT);
      await reopen(element);
      expect(headings(element)).toEqual(["Now", "Electricity", MOST]);
    });

    /** The preferences are known, as on every later visit, and only the sums are read again. */
    const withLateSums = async (entities: FixtureEntity[]) => {
      await page(entities);
      document.body.replaceChildren();
      forgetDaySums();
      const answer = later(SUMS);
      const element = await page(entities);
      const now = (): Element => partOf(element, "Now");
      return { element, now, answer };
    };

    it("but that of the figures of now not for the sums, which bring none", async () => {
      const { now } = await withLateSums(FULL);
      expect(now().querySelectorAll(".reserved")).toHaveLength(0);
    });

    it("also that of the last days of devices, which go without sums", async () => {
      answers[PREFS] = { energy_sources: [] };
      const { element, now, answer } = await withLateSums(PLUGS);
      expect(Object.keys(figuresIn(now()))).toEqual(["Today", "Yesterday"]);
      const before = shape(element);
      answer(new Error("down"));
      await settled(element);
      expect(figuresIn(now())).toEqual({});
      expect(shape(element)).toEqual(before);
    });

    it("where no counter is known for the week", async () => {
      answers[PREFS] = { energy_sources: [] };
      const element = await page(METER_POWER);
      expect(headings(element)).toEqual(["Now", WEEK]);
      expect(barsIn(element)).toEqual(FLAT);
      await reopen(element);
      expect(headings(element)).toEqual(["Now"]);
      expect(findAll(element, "dl")).toHaveLength(0);
    });

    it("over midnight, when the new day has no sums yet", async () => {
      vi.setSystemTime(new Date("2026-03-12T22:58:00Z"));
      const element = await page(FULL);
      const before = shape(element);
      await vi.advanceTimersByTimeAsync(22 * MINUTE);
      await settled(element);
      expect(shape(element)).toEqual(before);
      expect(barsIn(element).slice(-3)).toEqual(["12", "7", "–"]);
      expect(figuresIn(partOf(element, WEEK))).toEqual({
        Today: "–",
        "Solar today": "–",
        "Cost today": "–",
      });
    });
  });

  it("is drawn also where a new state comes right after it", async () => {
    const answer = later(PREFS);
    const hass = homeOf([...FULL, ...of("garden", [["moisture", 40]])]);
    const element = await show<EnergyPageCard>(PAGE, hass);
    const stop = onEnergyPrefs(() => {
      element.hass = withState(hass, "sensor.garden_moisture", "41");
    });
    answer(SET_UP);
    await settled(element);
    stop();
    expect(figuresIn(partOf(element, "Now"))).toMatchObject({ Battery: "64 %" });
  });

  it("is what was recognised where the preferences cannot be read, and is tried again", async () => {
    answers[PREFS] = new Error("down");
    const element = await page(FULL);
    expect(figuresIn(partOf(element, "Now"))).toEqual({ Solar: "1.8 kW" });
    expect(barsIn(element).slice(-2)).toEqual(["5", "3"]);
    answers[PREFS] = SET_UP;
    await vi.advanceTimersByTimeAsync(6 * MINUTE);
    await settled(element);
    expect(figuresIn(partOf(element, "Now"))).toMatchObject({ Battery: "64 %" });
  });

  it("is not heard any more once the page is left, and not asked for", async () => {
    const answer = later(PREFS);
    const element = await page(FULL);
    element.remove();
    const draws = vi.spyOn(element, "requestUpdate");
    answer(SET_UP);
    await vi.advanceTimersByTimeAsync(0);
    expect(draws).not.toHaveBeenCalled();
    await update(element, withState(homeOf(FULL), "sensor.meter_grid_power", "500"));
    expect(askedFor(SUMS)).toHaveLength(0);
    document.body.append(element);
    await settled(element);
    expect(barsIn(element).slice(-2)).toEqual(["12", "7"]);
  });

  it("is watched, also where only the preferences know it, and nothing else is", async () => {
    const hass = homeOf([...FULL, ...of("garden", [["moisture", 40]])]);
    const element = await show<EnergyPageCard>(PAGE, hass);
    const render = vi.spyOn(element as unknown as { render(): unknown }, "render");
    await update(element, withState(hass, "sensor.garden_moisture", "41"));
    expect(render).not.toHaveBeenCalled();
    await update(element, withState(hass, "sensor.store_level", "65"));
    expect(figuresIn(partOf(element, "Now"))).toMatchObject({ Battery: "65 %" });
  });
});

describe("the devices on the page of energy", () => {
  const most = (element: Element): string[] => linesIn(partOf(element, MOST));

  it("open the values of their device", async () => {
    const element = await page(FULL);
    const popup = async (name: string): Promise<unknown> => {
      findAll(element, "button.line")
        .find((line) => textOf(line).startsWith(name))!
        .click();
      const opened = document.querySelector<FullHousePopup>("fh-popup")!;
      await opened.updateComplete;
      const { stack } = opened;
      opened.remove();
      return stack;
    };
    expect(await popup("Washer")).toMatchObject([
      { title: "Washer", readings: ["sensor.washer_power", "sensor.washer_energy"] },
    ]);
    expect(await popup("Price now")).toMatchObject([
      { readings: ["sensor.prices_current_price", "sensor.prices_next_hour_price"] },
    ]);
  });

  it("are all there after a tap, in place, and hidden after the next", async () => {
    const element = await page(FULL);
    expect(opener(element).getAttribute("aria-expanded")).toBe("false");
    opener(element).click();
    await element.updateComplete;
    expect(opener(element).getAttribute("aria-expanded")).toBe("true");
    expect(most(element).slice(4)).toEqual(["All 6 devices", "Fan", "Charger"]);
    opener(element).click();
    await element.updateComplete;
    expect(most(element)).toHaveLength(5);
  });

  it("need no such line where all of them are there", async () => {
    answers[PREFS] = { energy_sources: [] };
    const element = await page([...plug("washer", 1100), ...plug("fan", 20), ...plug("lamp", 9)]);
    expect(most(element)).toEqual(["Washer", "Fan", "Lamp"]);
    expect(findAll(element, "[aria-expanded]")).toHaveLength(0);
  });

  it("keep their place while the page is open, and are sorted anew when it is opened again", async () => {
    const hass = homeOf(FULL);
    const element = await show<EnergyPageCard>(PAGE, hass);
    opener(element).click();
    await element.updateComplete;
    const before = most(element);
    const changed = withState(
      withState(hass, "sensor.washer_power", "2"),
      "sensor.charger_power",
      "3000",
    );
    await update(element, changed);
    expect(most(element)).toEqual(before);
    expect(textOf(partOf(element, MOST))).toContain("2 W · Kitchen");
    element.remove();
    document.body.append(element);
    await settled(element);
    expect(most(element)).toEqual([
      ...["Charger", "Television", "Fridge", "Server"],
      "All 6 devices",
    ]);
  });

  it("are sorted by the first states after the page was opened again, and then keep their place", async () => {
    const hass = homeOf(FULL);
    const element = await show<EnergyPageCard>(PAGE, hass);
    await reopen(element);
    const first = withState(hass, "sensor.charger_power", "3000");
    await update(element, first);
    const sorted = ["Charger", "Washer", "Television", "Fridge", "All 6 devices"];
    expect(most(element)).toEqual(sorted);
    await update(element, withState(first, "sensor.server_power", "4000"));
    expect(most(element)).toEqual(sorted);
  });

  it("keep their place where the first states after opening change nothing", async () => {
    const hass = homeOf([...FULL, ...of("garden", [["moisture", 40]])]);
    const element = await show<EnergyPageCard>(PAGE, hass);
    await reopen(element);
    const before = most(element);
    const first = withState(hass, "sensor.garden_moisture", "41");
    await update(element, first);
    await update(element, withState(first, "sensor.charger_power", "3000"));
    expect(most(element)).toEqual(before);
  });

  describe("are sorted anew", () => {
    const OLD = ["Washer", "Television", "Fridge", "Server", "All 6 devices"];
    const NEW = ["Charger", "Television", "Fridge", "Server", "All 6 devices"];
    /** Another device uses most by now. */
    const changed = async () => {
      const hass = homeOf(FULL);
      const element = await show<EnergyPageCard>(PAGE, hass);
      const later = withState(
        withState(hass, "sensor.washer_power", "2"),
        "sensor.charger_power",
        "3000",
      );
      await update(element, later);
      expect(most(element)).toEqual(OLD);
      return { element, later };
    };
    const pass = async (element: EnergyPageCard, minutes: number): Promise<void> => {
      await vi.advanceTimersByTimeAsync(minutes * MINUTE);
      await element.updateComplete;
    };
    const turn = async (element: EnergyPageCard, isHidden: boolean): Promise<void> => {
      vi.spyOn(document, "hidden", "get").mockReturnValue(isHidden);
      document.dispatchEvent(new Event("visibilitychange"));
      await element.updateComplete;
    };

    it("once nobody has touched the page for five minutes", async () => {
      const { element } = await changed();
      await pass(element, 4);
      expect(most(element)).toEqual(OLD);
      await pass(element, 1);
      expect(most(element)).toEqual(NEW);
    });

    it.each(["pointerdown", "keydown", "wheel", "touchmove", "scroll"])(
      "but not while somebody uses it, with %s",
      async (type) => {
        const { element } = await changed();
        await pass(element, 4.5);
        document.body.dispatchEvent(new Event(type, { bubbles: type !== "scroll" }));
        await pass(element, 5);
        expect(most(element)).toEqual(OLD);
        await pass(element, 1);
        expect(most(element)).toEqual(NEW);
      },
    );

    it("but not while the list is open", async () => {
      const { element } = await changed();
      opener(element).click();
      await pass(element, 20);
      expect(most(element).slice(0, 5)).toEqual(OLD);
      opener(element).click();
      await pass(element, 1);
      expect(most(element)).toEqual(NEW);
    });

    it("when the page is seen again, and not when it is left", async () => {
      const { element } = await changed();
      await turn(element, true);
      expect(most(element)).toEqual(OLD);
      await turn(element, false);
      expect(most(element)).toEqual(NEW);
    });

    it("when it is seen again with the list open", async () => {
      const { element } = await changed();
      opener(element).click();
      await element.updateComplete;
      await turn(element, false);
      expect(most(element)).toEqual([...NEW, "Fan", "Washer"]);
    });

    it("by the first states after that, unless somebody was quicker", async () => {
      const { element, later } = await changed();
      await turn(element, false);
      const next = withState(later, "sensor.fan_power", "4000");
      await update(element, next);
      expect(most(element)[0]).toBe("Fan");
      await turn(element, false);
      document.body.dispatchEvent(new Event("touchmove", { bubbles: true }));
      await update(element, withState(next, "sensor.server_power", "5000"));
      expect(most(element)[0]).toBe("Fan");
    });

    it("never by the page after it was left", async () => {
      const { element } = await changed();
      element.remove();
      const draws = vi.spyOn(element, "requestUpdate");
      document.dispatchEvent(new Event("visibilitychange"));
      await vi.advanceTimersByTimeAsync(10 * MINUTE);
      expect(draws).not.toHaveBeenCalled();
    });
  });

  it("fill free places at the top only while the list is closed", async () => {
    answers[PREFS] = { energy_sources: [] };
    const hass = homeOf([...plug("washer", 1100), ...plug("fan", 1), ...plug("lamp", 2)]);
    const element = await show<EnergyPageCard>(PAGE, hass);
    opener(element).click();
    await element.updateComplete;
    const opened = ["Washer", "All 3 devices", "Lamp", "Fan"];
    expect(most(element)).toEqual(opened);
    await update(element, withState(hass, "sensor.fan_power", "50"));
    expect(most(element)).toEqual(opened);
    opener(element).click();
    await element.updateComplete;
    expect(most(element)).toEqual(["Washer", "Fan", "All 3 devices"]);
  });

  it("leave the list with their device", async () => {
    const element = await page(FULL);
    await update(element, homeOf(FULL.filter(({ device: name }) => name !== "television")));
    expect(most(element)).not.toContain("Television");
    expect(most(element).at(-1)).toBe("All 5 devices");
  });
});

describe("the values on the page of energy", () => {
  const isolated = (element: Element, selector: string): string[] =>
    findAll(element, `${selector} bdi`).map(textOf);

  it("are written in their own direction, each for itself", async () => {
    const element = await page(FULL);
    expect(isolated(element, ".large")).toEqual(["400 W"]);
    expect(isolated(element, ":not(.reserved) > dl dd")).toEqual([
      ...["2.2 kW", "1.8 kW", "64 %"],
      ...["7 kWh", "4 kWh", "€1.50"],
    ]);
    expect(isolated(element, ".bars").slice(-2)).toEqual(["12", "7"]);
    expect(isolated(element, ".line .label").slice(0, 2)).toEqual([
      "0.28 €/kWh",
      "Next hour 0.24 €/kWh",
    ]);
    expect(isolated(element, ".line .label").slice(3, 5)).toEqual(["1.1 kW", "Kitchen"]);
  });

  it("never lose their unit at the end of a line", async () => {
    const element = await page(FULL);
    expect(findAll(element, ".wraps .number").map(textOf)).toEqual([
      ...["0.28 €/kWh", "0.24 €/kWh", "120 g"],
    ]);
    expect(findAll(element, ".large .number").map(textOf)).toEqual(["400 W"]);
  });

  it("have no fraction above the bars where three digits leave no space for it", async () => {
    answers[PREFS] = { energy_sources: [] };
    answers[SUMS] = { "sensor.meter_grid_import": rows(112.6, 47.5) };
    expect(barsIn(await page(METER)).slice(-2)).toEqual(["113", "47.5"]);
  });
});

describe("the tile of energy", () => {
  const says = (element: Element): string[] =>
    [".figure", ".label"].map((part) => textOf(find(element, part)));

  it("shows what the page shows, and asks for the preferences only after its first drawing", async () => {
    const grid = { type: "grid", stat_energy_from: "shop:in", stat_rate: "sensor.main_flow" };
    const entities = [...FULL, ...of("main", [["flow", 700, WATT]])];
    const answer = later(PREFS);
    const hass = homeOf(entities);
    const element = await show<FieldCard>(TILE, hass);
    expect(says(element)).toEqual(["400 W", "From the grid · Solar 1.8 kW"]);
    answer({ energy_sources: [grid] });
    await settled(element);
    expect(says(element)[0]).toBe("700 W");
    expect(mainOf(await show(PAGE, hass))).toBe("700 W from the grid");
    await update(element, withState(hass, "sensor.main_flow", "800"));
    expect(says(element)[0]).toBe("800 W");
    expect(askedFor(PREFS)).toHaveLength(1);
  });

  it("is the only one that is drawn anew by the preferences", async () => {
    const answer = later(PREFS);
    await show(TILE, homeOf(FULL));
    const element = await mount<FieldCard>(TILE, {
      hass: homeOf([...STORE, ...PRICES]),
      config: { type: "", topic: "good_to_know", dashboard: dashboard() },
    });
    await settled(element);
    const draws = vi.spyOn(element, "requestUpdate");
    answer(SET_UP);
    await vi.advanceTimersByTimeAsync(0);
    expect(draws).not.toHaveBeenCalled();
  });

  it("never asks for the sums, and that of another field asks for nothing", async () => {
    await show(TILE, homeOf(FULL));
    expect(askedFor(PREFS)).toHaveLength(1);
    expect(askedFor(SUMS)).toHaveLength(0);
    forgetEnergyPrefs();
    callWS.mockClear();
    const element = await mount<FieldCard>(TILE, {
      hass: homeOf([...STORE, ...PRICES]),
      config: { type: "", topic: "good_to_know", dashboard: dashboard() },
    });
    await settled(element);
    expect(callWS).not.toHaveBeenCalled();
  });
});

describe("what the user left out", () => {
  /** Only the preferences know that this is the meter of the home. */
  const MAIN = of("main", [
    ["flow", 777, WATT],
    ["counter", 5000, KWH],
  ]);
  const HOME = [...MAIN, ...ROOF, ...STORE, ...PRICES, ...PLUGS];
  const [GRID, SUN, BATTERY] = SET_UP.energy_sources;
  const SOURCES = [
    { ...GRID, stat_energy_from: "sensor.main_counter", stat_rate: "sensor.main_flow" },
    SUN,
    BATTERY,
  ];
  const idsOf = (name: string): string[] =>
    HOME.filter(({ device: owner }) => owner === name).map(({ id }) => id);
  /** Every way to leave out a device, or what it says. */
  const waysFor = (name: string): [string, Partial<FullHouseConfig>][] => [
    ["hide", { hide: idsOf(name) }],
    ["topics.leave_out", { topics: { leave_out: idsOf(name) } }],
    ["a source by its device", { topics: { sources: { [name]: "leave_out" } } }],
    ["a source by its integration", { topics: { sources: { [`mystery_${name}`]: "leave_out" } } }],
  ];
  const askedIds = (): unknown[] =>
    askedFor(SUMS).flatMap(([message]) => (message as { statistic_ids?: string[] }).statistic_ids!);
  const drawsOf = (element: EnergyPageCard | FieldCard) =>
    vi.spyOn(element as unknown as { render(): unknown }, "render");

  beforeEach(() => {
    answers[PREFS] = { energy_sources: SOURCES };
    answers[SUMS] = { ...PAST, "sensor.main_counter": rows(5, 3) };
  });

  it("is there as long as nothing is left out", async () => {
    const element = await show<EnergyPageCard>(PAGE, homeOf(HOME));
    expect(mainOf(element)).toBe("777 W from the grid");
    expect(askedIds()).toEqual(expect.arrayContaining(["sensor.main_counter", "shop:cost"]));
  });

  it.each(waysFor("main"))("is no meter of the home, with %s", async (_, own) => {
    const hass = homeOf(HOME);
    const page = await show<EnergyPageCard>(PAGE, hass, own);
    const tile = await show<FieldCard>(TILE, hass, own);
    for (const element of [page, tile]) {
      expect(textOf(element.shadowRoot as unknown as Element)).not.toContain("777");
      expect(textOf(element.shadowRoot as unknown as Element)).toContain("easured at 6 devices");
    }
    expect(figuresIn(partOf(page, "Now"))).not.toHaveProperty("Use");
    expect(textOf(page.shadowRoot as unknown as Element)).not.toContain("€1.50");
    expect(askedIds()).not.toContain("sensor.main_counter");
    // What it cost would tell what was used.
    expect(askedIds()).not.toContain("shop:cost");
    const draws = [page, tile].map(drawsOf);
    for (const element of [page, tile])
      await update(element, withState(hass, "sensor.main_flow", "800"));
    for (const draw of draws) expect(draw).not.toHaveBeenCalled();
  });

  it.each(waysFor("roof"))("is no sun and leaves no use, with %s", async (_, own) => {
    const hass = homeOf(HOME);
    const page = await show<EnergyPageCard>(PAGE, hass, own);
    const tile = await show<FieldCard>(TILE, hass, own);
    expect(textOf(find(tile, ".label"))).toBe("From the grid");
    expect(mainOf(page)).toBe("777 W from the grid");
    expect(figuresIn(partOf(page, "Now"))).toEqual({ Battery: "64 %" });
    expect(textOf(page.shadowRoot as unknown as Element)).toContain("From the grid, in kilowatt");
    expect(figuresIn(partOf(page, WEEK))).toEqual({ Today: "3 kWh", "Cost today": "€1.50" });
    expect(askedIds()).not.toContain("sensor.roof_solar_energy");
  });

  it.each(waysFor("store"))("is no battery and leaves no use, with %s", async (_, own) => {
    const page = await show<EnergyPageCard>(PAGE, homeOf(HOME), own);
    expect(figuresIn(partOf(page, "Now"))).toEqual({ Solar: "1.8 kW" });
  });

  it("counts again where the device is wanted although its integration is left out", async () => {
    const sources = { mystery_main: "leave_out", main: "energy" } as const;
    const page = await show<EnergyPageCard>(PAGE, homeOf(HOME), { topics: { sources } });
    expect(mainOf(page)).toBe("777 W from the grid");
  });
});
