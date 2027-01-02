import { describe, expect, it } from "vitest";
import type { FixtureEntity } from "../../../test/fixture";
import { many } from "../../../test/homes/parts";
import { device, type Value } from "../../../test/homes/topic-pages";
import { withState } from "../../../test/mount";
import { topicHass } from "../../../test/topics";
import type { FullHouseConfig, TopicsConfig } from "../config";
import { discoveryOf } from "../discovery/discovery";
import type { EnergyItems } from "../discovery/energy-items";
import { fieldTileFor } from "../discovery/field-topics";
import { buildHome } from "../home-model";
import type { HomeAssistant } from "../types";
import type { DaySums, SumsState } from "./day-sums";
import {
  consumerLines,
  electricityLines,
  energyNow,
  energyWeek,
  powerOf,
  prefsWatched,
  weekIds,
} from "./energy";
import type { EnergyPrefs, PrefsState, Term } from "./energy-prefs";
import { fieldNeeds, fieldSummary, watchedOfField } from "./field-summary";

const NOW = new Date("2026-03-12T17:00:00Z");
const TODAY = "2026-03-12";
const YESTERDAY = "2026-03-11";
const WATT = { device_class: "power", unit_of_measurement: "W" };
const KILOWATT = { device_class: "power", unit_of_measurement: "kW" };
const KWH = { device_class: "energy", unit_of_measurement: "kWh" };
const WH = { device_class: "energy", unit_of_measurement: "Wh" };
const PRICE = { unit_of_measurement: "€/kWh" };
const CARBON = { unit_of_measurement: "gCO2eq/kWh" };
const CONFIG: FullHouseConfig = { type: "custom:full-house" };
const AREAS = { kitchen: "Kitchen", cellar: "Cellar" };

const of = (name: string, values: Value[], rest: Partial<FixtureEntity> = {}): FixtureEntity[] =>
  device(name, `mystery_${name}`, values, rest);
const plug = (name: string, power: number | string, area?: string): FixtureEntity[] =>
  of(name, [["power", power, WATT]], { area });
const METER = of("meter", [
  ["grid_power", 400, WATT],
  ["grid_import", 5000, KWH],
]);
const ROOF = of("roof", [
  ["solar_power", 1.8, KILOWATT],
  ["solar_energy", 900, KWH],
]);
/** What only the preferences know of. */
const STORE = of("store", [
  ["battery_power", 300, WATT],
  ["level", 80, { device_class: "battery", unit_of_measurement: "%" }],
]);
/** The same roof, as a second integration tells it. */
const CLOUD = of("cloud", [
  ["solar_power", 1.8, KILOWATT],
  ["solar_energy", 900, KWH],
]);
/** One roof, of which the inverter has the power and another device the counter. */
const SPLIT = [
  ...of("inverter", [["solar_power", 1.8, KILOWATT]]),
  ...of("counter", [["solar_energy", 900, KWH]]),
];
const PRICES = of(
  "prices",
  [
    ["current_price", 0.28, PRICE],
    ["next_hour_price", 0.24, PRICE],
    ["tomorrow_price", 0.4, PRICE],
  ],
  { service: true },
);
const GREEN = of("co2", [["carbon_intensity", 120.4, CARBON]], { service: true });
const SHOW: TopicsConfig = { fields: { energy: "show" } };

const homeOf = (entities: FixtureEntity[], language?: string): HomeAssistant => {
  const hass = topicHass(entities, AREAS, language);
  return { ...hass, config: { ...hass.config, currency: "EUR" } };
};
const discover = (hass: HomeAssistant, topics: TopicsConfig = SHOW) => {
  const config = { ...CONFIG, topics };
  return discoveryOf(hass, config, buildHome(hass, config));
};
const itemsIn = (hass: HomeAssistant, topics?: TopicsConfig): EnergyItems =>
  discover(hass, topics).fieldItems.energy!;

const NONE: PrefsState = { is: "none" };
const plus = (...ids: string[]): Term[] => ids.map((id) => ({ id, sign: 1 }));
const minus = (id: string): Term => ({ id, sign: -1 });
const WHOLE = { grid: true, solar: true, battery: true };
const known = (prefs: Partial<EnergyPrefs>): PrefsState => ({
  is: "known",
  prefs: {
    gridPower: [],
    solarPower: [],
    batteryPower: [],
    charge: [],
    gridEnergy: [],
    solarEnergy: [],
    batteryEnergy: [],
    cost: [],
    isPowerWhole: WHOLE,
    isEnergyWhole: true,
    roofs: 0,
    ...prefs,
  },
});
const SET_UP = {
  gridPower: plus("sensor.meter_grid_power"),
  solarPower: plus("sensor.roof_solar_power"),
  roofs: 1,
};
const WITH_BATTERY = { ...SET_UP, batteryPower: plus("sensor.store_battery_power") };

const nowOf = (hass: HomeAssistant, prefs: PrefsState = NONE) =>
  energyNow(hass, itemsIn(hass), prefs);
const figuresIn = (hass: HomeAssistant, prefs?: PrefsState): Record<string, string> =>
  Object.fromEntries((nowOf(hass, prefs)?.others ?? []).map(({ label, value }) => [label, value]));

describe("the power of a sensor", () => {
  it.each([
    [400, "W", 400],
    [1.8, "kW", 1800],
    [0.002, "MW", 2000],
    [-3, "W", -3],
    [5, "BTU/h", undefined],
    [5, "constructor", undefined],
    [5, undefined, undefined],
    ["unavailable", "W", undefined],
    ["unknown", "W", undefined],
  ])("of %s %s is %s W", (state, unit, watts) => {
    const hass = homeOf(of("meter", [["grid_power", state, { unit_of_measurement: unit }]]));
    expect(powerOf(hass, "sensor.meter_grid_power")).toBe(watts);
  });

  it("is not there without the sensor", () => {
    expect(powerOf(homeOf([]), "sensor.gone")).toBeUndefined();
  });
});

describe("energy now", () => {
  const home = homeOf([...METER, ...ROOF, ...STORE]);
  const withGrid = (watts: number | string) =>
    withState(home, "sensor.meter_grid_power", String(watts));
  const withStore = (watts: number | string) =>
    withState(home, "sensor.store_battery_power", String(watts));

  it("says what comes from the grid, what is used and what the sun gives", () => {
    expect(nowOf(home, known(SET_UP))).toEqual({
      main: { value: "400 W", label: "from the grid" },
      others: [
        { value: "2.2 kW", label: "Use" },
        { value: "1.8 kW", label: "Solar" },
      ],
      isMeasured: false,
    });
  });

  it.each([
    [-1200, "1.2 kW", "into the grid"],
    [0, "0 W", "from the grid"],
    [-0.4, "0 W", "from the grid"],
    [999.7, "1 kW", "from the grid"],
    [-3.2, "3 W", "into the grid"],
    [12_345, "12.3 kW", "from the grid"],
  ])("writes %s W of the grid as %s %s", (watts, value, label) => {
    expect(nowOf(withGrid(watts))?.main).toEqual({ value, label });
  });

  it("writes numbers for the language of the user", () => {
    const german = homeOf([...METER, ...ROOF], "de");
    expect(nowOf(german, known(SET_UP))).toMatchObject({
      main: { value: "400 W", label: "aus dem Netz" },
      others: [
        { value: "2,2 kW", label: "Verbrauch" },
        { value: "1,8 kW", label: "Solar" },
      ],
    });
  });

  it("counts a battery that gives, and one that is charged, in the use", () => {
    expect(figuresIn(home, known(WITH_BATTERY))).toEqual({
      Use: "2.5 kW",
      Solar: "1.8 kW",
      "from the battery": "300 W",
    });
    expect(figuresIn(withStore(-300), known(WITH_BATTERY))).toEqual({
      Use: "1.9 kW",
      Solar: "1.8 kW",
      "into the battery": "300 W",
    });
  });

  it("says how full a single battery is, and of several only what they give", () => {
    const charge = ["sensor.store_level"];
    expect(figuresIn(home, known({ ...WITH_BATTERY, charge }))).toMatchObject({ Battery: "80 %" });
    expect(figuresIn(home, known({ ...SET_UP, charge }))).toMatchObject({ Battery: "80 %" });
    const two = known({ ...WITH_BATTERY, charge: [...charge, "sensor.other_level"] });
    expect(figuresIn(home, two)).toMatchObject({ "from the battery": "300 W" });
    const silent = withState(home, "sensor.store_level", "unavailable");
    expect(figuresIn(silent, known({ ...SET_UP, charge }))).toMatchObject({ Battery: "–" });
  });

  describe("has no use", () => {
    it("while one of its powers is silent, which says so", () => {
      const silent = withStore("unavailable");
      expect(figuresIn(silent, known(WITH_BATTERY))).toEqual({ Solar: "1.8 kW", Battery: "–" });
      const dark = withState(home, "sensor.roof_solar_power", "unknown");
      expect(figuresIn(dark, known(SET_UP))).toEqual({ Solar: "–" });
    });

    it("without preferences, which alone know of every source", () => {
      const states: PrefsState[] = [NONE, { is: "loading" }, { is: "failed" }];
      for (const prefs of states) expect(figuresIn(home, prefs)).toEqual({ Solar: "1.8 kW" });
    });

    it("where a source of the preferences has no power", () => {
      // Two tariffs can be two entries of one meter, so what is there is still that of the grid.
      const prefs = known({ ...SET_UP, isPowerWhole: { ...WHOLE, grid: false } });
      expect(nowOf(home, prefs)?.main).toEqual({ value: "400 W", label: "from the grid" });
      expect(figuresIn(home, prefs)).toEqual({ Solar: "1.8 kW" });
    });

    it("where the preferences leave out the grid or a roof that the home has", () => {
      const { gridPower, solarPower } = SET_UP;
      expect(figuresIn(home, known({ solarPower }))).toEqual({ Solar: "1.8 kW" });
      expect(figuresIn(home, known({ gridPower }))).toEqual({ Solar: "1.8 kW" });
    });

    it("where the sensors contradict each other", () => {
      expect(figuresIn(withGrid(-2000), known(SET_UP))).toEqual({ Solar: "1.8 kW" });
    });
  });

  describe("never shows a part as the whole", () => {
    const counting = of("barn", [["solar_energy", 90, KWH]]);

    it("where a roof or a battery of the preferences has no power", () => {
      const charge = ["sensor.store_level", "sensor.other_level"];
      for (const extra of [{}, { charge }]) {
        const isPowerWhole = { grid: true, solar: false, battery: false };
        const prefs = known({ ...WITH_BATTERY, ...extra, isPowerWhole, roofs: 2 });
        expect(figuresIn(home, prefs)).toEqual({});
      }
    });

    it("where a recognised roof only counts", () => {
      const hass = homeOf([...METER, ...ROOF, ...counting]);
      expect(itemsIn(hass).solar).toHaveLength(2);
      expect(figuresIn(hass)).toEqual({});
    });

    it("where fewer roofs are recognised than the preferences have", () => {
      const isPowerWhole = { ...WHOLE, solar: false };
      const { gridPower } = SET_UP;
      expect(figuresIn(home, known({ gridPower, isPowerWhole, roofs: 2 }))).toEqual({});
      expect(figuresIn(home, known({ gridPower, isPowerWhole, roofs: 1 }))).toEqual({
        Solar: "1.8 kW",
      });
    });
  });

  describe("with several recognised roofs", () => {
    const { gridPower } = SET_UP;
    const two = homeOf([...METER, ...ROOF, ...CLOUD]);

    it("has the sun only where the preferences have as many", () => {
      expect(itemsIn(two).solar).toHaveLength(2);
      expect(figuresIn(two, known({ gridPower, roofs: 1 }))).toEqual({});
      expect(figuresIn(two, known({ gridPower, roofs: 2 }))).toMatchObject({ Solar: "3.6 kW" });
      expect(figuresIn(two, known({ gridPower, roofs: 3 }))).toEqual({});
      expect(figuresIn(two, known({ gridPower }))).toEqual({});
      expect(figuresIn(two, known(SET_UP))).toMatchObject({ Solar: "1.8 kW" });
    });

    it("has no sun without preferences, because it could be one roof told twice", () => {
      const states: PrefsState[] = [NONE, { is: "loading" }, { is: "failed" }];
      for (const prefs of states) expect(figuresIn(two, prefs)).toEqual({});
      expect(nowOf(homeOf([...ROOF, ...CLOUD]))).toBeUndefined();
    });

    it("takes a power and a counter of two devices for one roof", () => {
      const split = homeOf([...METER, ...SPLIT]);
      expect(itemsIn(split).solar).toHaveLength(2);
      for (const prefs of [NONE, known({ gridPower, roofs: 1 })])
        expect(figuresIn(split, prefs)).toMatchObject({ Solar: "1.8 kW" });
      expect(figuresIn(split, known({ gridPower, roofs: 2 }))).toEqual({});
      const beside = homeOf([...METER, ...ROOF, ...SPLIT]);
      expect(figuresIn(beside, known({ gridPower, roofs: 2 }))).toMatchObject({ Solar: "3.6 kW" });
      expect(figuresIn(beside)).toEqual({});
    });

    it("does not guess which of several counters belongs to a power", () => {
      const counting = of("barn", [["solar_energy", 90, KWH]]);
      const unclear = homeOf([...METER, ...SPLIT, ...counting]);
      expect(figuresIn(unclear, known({ gridPower, roofs: 2 }))).toEqual({});
    });
  });

  it("counts a sensor once that several sources of a kind name", () => {
    const twice = (...ids: string[]) => plus(...ids, ...ids);
    const prefs = known({
      gridPower: twice("sensor.meter_grid_power"),
      solarPower: twice("sensor.roof_solar_power"),
      batteryPower: twice("sensor.store_battery_power"),
      roofs: 2,
    });
    expect(nowOf(home, prefs)).toMatchObject({
      main: { value: "400 W" },
      others: [{ value: "2.5 kW" }, { value: "1.8 kW" }, { value: "300 W" }],
    });
  });

  it("takes a power of the preferences that is gone as not set up", () => {
    const gone = known({
      gridPower: plus("sensor.old_meter"),
      solarPower: plus("sensor.old_roof"),
      batteryPower: plus("sensor.old_store"),
      charge: ["sensor.old_level"],
      roofs: 1,
    });
    expect(nowOf(home, gone)).toEqual({
      main: { value: "400 W", label: "from the grid" },
      others: [{ value: "1.8 kW", label: "Solar" }],
      isMeasured: false,
    });
  });

  it.each([
    [-1850, "0 W"],
    [-1851, undefined],
  ])("with %s W of the grid beside 1.8 kW of the sun uses %s", (watts, use) => {
    // Sensors report in turn, so that a little less than nothing is nothing.
    expect(figuresIn(withGrid(watts), known(SET_UP)).Use).toBe(use);
  });

  it("takes what a solar system needs at night for nothing", () => {
    const night = withState(home, "sensor.roof_solar_power", "-3", WATT);
    expect(figuresIn(night, known(SET_UP))).toEqual({ Use: "400 W", Solar: "0 W" });
  });

  it("has no sum for a grid of which one part is silent, and says so", () => {
    const two = known({ gridPower: plus("sensor.meter_grid_power", "sensor.second_power") });
    expect(nowOf(home, two)?.main).toEqual({ value: "Not available", label: "from the grid" });
    expect(nowOf(withGrid("unavailable"))?.main.value).toBe("Not available");
  });

  it("takes the preferences once they are known, and else what was recognised", () => {
    const entities = [...METER, ...of("other", [["power", 700, WATT]])];
    const hass = homeOf(entities);
    const states: PrefsState[] = [NONE, { is: "loading" }, { is: "failed" }, known({})];
    for (const prefs of states) expect(nowOf(hass, prefs)?.main.value).toBe("400 W");
    const prefs = known({ gridPower: plus("sensor.other_power") });
    expect(nowOf(hass, prefs)?.main).toEqual({ value: "700 W", label: "from the grid" });
  });

  it("subtracts what a second sensor says of the other direction", () => {
    const hass = homeOf([...METER, ...of("out", [["power", 1, KILOWATT]])]);
    const gridPower = [...plus("sensor.meter_grid_power"), minus("sensor.out_power")];
    expect(nowOf(hass, known({ gridPower }))?.main).toEqual({
      value: "600 W",
      label: "into the grid",
    });
  });

  describe("without a meter of the home", () => {
    const plugs = [
      ...of("oven", [["power", 1.1, KILOWATT]]),
      ...plug("lamp", 120),
      ...plug("fan", "unavailable"),
    ];

    it("adds what devices measure, and counts only those that answer", () => {
      expect(nowOf(homeOf(plugs))).toEqual({
        main: { value: "1.2 kW", label: "measured at 2 devices" },
        others: [],
        isMeasured: true,
      });
    });

    it("says so while none of them answers", () => {
      const silent = many(3, (index) => plug(`plug_${index}`, "unavailable"));
      expect(nowOf(homeOf(silent))?.main).toEqual({
        value: "Not available",
        label: "measured at 0 devices",
      });
    });

    it("begins with the sun where nothing else measures", () => {
      expect(nowOf(homeOf([...ROOF, ...PRICES]))).toEqual({
        main: { value: "1.8 kW", label: "Solar" },
        others: [],
        isMeasured: false,
      });
    });

    it("has nothing to say without any power", () => {
      expect(nowOf(homeOf([...PRICES, ...GREEN]))).toBeUndefined();
    });
  });
});

describe("electricity", () => {
  const lines = (hass: HomeAssistant) => electricityLines(hass, itemsIn(hass));

  it("has the price of now with that of the next hour, then the carbon", () => {
    expect(lines(homeOf([...PRICES, ...GREEN]))).toMatchObject([
      { name: "Price now", text: "0.28 €/kWh · Next hour 0.24 €/kWh" },
      { name: "CO₂ of the grid", text: "120 g per kilowatt-hour" },
    ]);
  });

  it("opens everything that the service tells", () => {
    const hass = homeOf([...PRICES, ...GREEN]);
    // A list of values of one device is opened with the rest of it.
    expect(lines(hass).map(({ opens }) => opens)).toEqual([
      ["sensor.prices_current_price", "sensor.prices_next_hour_price"],
      ["sensor.co2_carbon_intensity"],
    ]);
  });

  it("does not mix the devices of two prices, of which each would show one value", () => {
    const [current] = PRICES;
    const next = of("market", [["next_hour_price", 0.24, PRICE]], { service: true });
    const [line] = lines(homeOf([current!, ...next, ...METER]));
    expect(line).toMatchObject({
      text: "0.28 €/kWh · Next hour 0.24 €/kWh",
      opens: ["sensor.prices_current_price"],
    });
  });

  it("says what is silent, and leaves out a next hour that nobody knows", () => {
    const silent = (id: string) => withState(homeOf([...PRICES, ...GREEN]), id, "unavailable");
    expect(lines(silent("sensor.prices_next_hour_price"))[0]!.text).toBe("0.28 €/kWh");
    expect(lines(silent("sensor.prices_current_price"))[0]!.text).toBe(
      "Not available · Next hour 0.24 €/kWh",
    );
    expect(lines(silent("sensor.co2_carbon_intensity"))[1]!.text).toBe("Not available");
  });

  it("says so where only the next hour has a price", () => {
    const next = of("market", [["next_hour_price", 0.24, PRICE]], { service: true });
    expect(lines(homeOf([...next, ...METER]))).toMatchObject([
      { name: "Price in the next hour", text: "0.24 €/kWh" },
    ]);
  });

  it("leaves another unit of the carbon as it is", () => {
    const share = of("co2", [["carbon_intensity", 0.1, { unit_of_measurement: "kg/kWh" }]], {
      service: true,
    });
    expect(lines(homeOf([...share, ...METER]))[0]!.text).toBe("0.1 kg/kWh");
  });

  it("is empty without any of it", () => {
    expect(lines(homeOf(METER))).toEqual([]);
  });
});

describe("what uses most", () => {
  const linesIn = (entities: FixtureEntity[], config = CONFIG) => {
    const hass = homeOf(entities);
    return consumerLines(hass, itemsIn(hass), config);
  };
  const short = (lines: { name: string; text: string }[]): string[] =>
    lines.map(({ name, text }) => `${name}: ${text}`);

  it("is sorted by power over all units, with the room of each", () => {
    const entities = [
      ...plug("lamp", 900, "kitchen"),
      ...of("boiler", [["power", 1.1, KILOWATT]], { area: "cellar" }),
      ...plug("clock", 4, "kitchen"),
      ...plug("radio", 5),
    ];
    const { top, all } = linesIn(entities);
    const first = ["Boiler: 1.1 kW · Cellar", "Lamp: 900 W · Kitchen", "radio: 5 W"];
    expect(short(top)).toEqual(first);
    expect(short(all)).toEqual([...first, "Clock: 4 W · Kitchen"]);
  });

  it("is at most four devices, and equal ones keep their order", () => {
    const { top, all } = linesIn(many(6, (index) => plug(`plug_${index}`, 50)));
    expect(top.map(({ name }) => name)).toEqual(["plug_1", "plug_2", "plug_3", "plug_4"]);
    expect(all).toHaveLength(6);
  });

  it("names rooms as the user does, and no room twice", () => {
    const [lamp] = plug("lamp", 900, "kitchen");
    const entities = [{ ...lamp!, deviceName: "Lamp Kitchen" }, ...METER];
    expect(short(linesIn(entities).all)).toEqual(["Lamp: 900 W · Kitchen"]);
    const config = { ...CONFIG, rooms: { kitchen: { name: "Galley" } } };
    expect(short(linesIn(entities, config).all)).toEqual(["Lamp Kitchen: 900 W · Galley"]);
  });

  it("has what is silent and what only counts at the end, never as zero", () => {
    const counter = of("pump", [["energy", 12_500, WH]], { area: "cellar" });
    const { top, all } = linesIn([
      ...plug("fan", "unavailable", "kitchen"),
      ...counter,
      ...plug("clock", 0),
    ]);
    expect(top).toEqual([]);
    expect(short(all)).toEqual([
      "clock: 0 W",
      "Fan: Not available · Kitchen",
      "Pump: 12.5 kWh · Meter reading · Cellar",
    ]);
  });

  it("opens the device", () => {
    const values: Value[] = [
      ["power", 40, WATT],
      ["energy", 12, KWH],
    ];
    const [line] = linesIn([...of("kettle", values), ...METER]).all;
    expect(line).toMatchObject({
      entity: "sensor.kettle_power",
      opens: ["sensor.kettle_power", "sensor.kettle_energy"],
    });
  });
});

describe("the last seven days", () => {
  const GRID_IN = "sensor.meter_grid_import";
  const SUN = "sensor.roof_solar_energy";
  const COUNTED = {
    gridEnergy: [...plus(GRID_IN), minus("shop:returned")],
    solarEnergy: plus(SUN),
    batteryEnergy: [...plus("sensor.store_out"), minus("sensor.store_in")],
    cost: ["shop:cost"],
    roofs: 1,
  };
  const sums = (byId: Record<string, Record<string, number>>): SumsState => ({
    is: "known",
    sums: new Map(
      Object.entries(byId).map(([id, days]): [string, DaySums] => [
        id,
        new Map(Object.entries(days)),
      ]),
    ),
  });
  const PAST = sums({
    [GRID_IN]: { [YESTERDAY]: 5, [TODAY]: 3 },
    "shop:returned": { [YESTERDAY]: 2, [TODAY]: 1 },
    [SUN]: { [YESTERDAY]: 7, [TODAY]: 4.25 },
    "sensor.store_out": { [TODAY]: 2 },
    "sensor.store_in": { [YESTERDAY]: 1, [TODAY]: 1.5 },
    "shop:cost": { [TODAY]: 1.5 },
  });
  const home = homeOf([...METER, ...ROOF]);
  const weekOf = (hass: HomeAssistant, prefs: PrefsState, past: SumsState) =>
    energyWeek(hass, itemsIn(hass), prefs, past, NOW);
  const valuesIn = (week: ReturnType<typeof weekOf>) => week?.days.map(({ value }) => value);

  it("is the use of each day, which has none where a part is missing", () => {
    const week = weekOf(home, known(COUNTED), PAST)!;
    expect(week.days.map(({ day }) => day)).toEqual([
      ...["2026-03-06", "2026-03-07", "2026-03-08", "2026-03-09", "2026-03-10"],
      ...[YESTERDAY, TODAY],
    ]);
    expect(valuesIn(week)!.slice(0, 6)).toEqual(Array(6).fill(undefined));
    expect(valuesIn(week)![6]).toBeCloseTo(6.75);
    expect(week).toMatchObject({
      caption: "Use in kilowatt-hours",
      isMeasured: false,
      figures: [
        { value: "6.8 kWh", label: "Today" },
        { value: "4.3 kWh", label: "Solar today" },
        { value: "€1.50", label: "Cost today" },
      ],
    });
  });

  it("writes the cost in the currency of the home and the language of the user", () => {
    const hass = homeOf([...METER, ...ROOF], "de");
    const cost = (config: HomeAssistant["config"]) =>
      weekOf({ ...hass, config: { ...hass.config, ...config } }, known(COUNTED), PAST)!
        .figures.map(({ value }) => value.replace(/\s/gu, " "))
        .slice(2);
    expect(cost({ currency: "CHF" })).toEqual(["1,50 CHF"]);
    expect(cost({ currency: undefined })).toEqual([]);
  });

  it("is only what came from the grid while nobody knows of all sources", () => {
    const states: PrefsState[] = [NONE, { is: "loading" }, { is: "failed" }, known({})];
    for (const prefs of states) {
      const week = weekOf(home, prefs, PAST)!;
      expect(valuesIn(week)!.slice(5)).toEqual([5, 3]);
      expect(week).toMatchObject({
        caption: "From the grid, in kilowatt-hours",
        isMeasured: false,
        figures: [
          { value: "3 kWh", label: "Today" },
          { value: "4.3 kWh", label: "Solar today" },
        ],
      });
    }
  });

  it("is no use where the preferences only count what is given back", () => {
    const week = weekOf(home, known({ ...COUNTED, gridEnergy: [minus("shop:returned")] }), PAST)!;
    expect(valuesIn(week)!.slice(5)).toEqual([5, 3]);
    expect(week.caption).toBe("From the grid, in kilowatt-hours");
  });

  it("is neither use nor the sun where a roof has no counter", () => {
    const labels = (week: ReturnType<typeof weekOf>) => week!.figures.map(({ label }) => label);
    const two = weekOf(home, known({ ...COUNTED, roofs: 2 }), PAST)!;
    expect(two.caption).toBe("From the grid, in kilowatt-hours");
    expect(labels(two)).toEqual(["Today", "Cost today"]);
    const barn = of("barn", [["solar_power", 90, WATT]]);
    const roofs = homeOf([...METER, ...ROOF, ...barn]);
    expect(labels(weekOf(roofs, NONE, PAST))).toEqual(["Today"]);
  });

  describe("with several recognised roofs", () => {
    const sunOf = (hass: HomeAssistant, prefs: PrefsState, past: SumsState) =>
      weekOf(hass, prefs, past)!.figures.find(({ label }) => label === "Solar today")?.value;
    const two = homeOf([...METER, ...ROOF, ...CLOUD]);
    const both = sums({
      [GRID_IN]: { [TODAY]: 3 },
      [SUN]: { [TODAY]: 4.25 },
      "sensor.cloud_solar_energy": { [TODAY]: 4.25 },
    });

    it("has the sun only where the preferences have as many", () => {
      expect(sunOf(two, known({ roofs: 1 }), both)).toBeUndefined();
      expect(sunOf(two, known({}), both)).toBeUndefined();
      expect(sunOf(two, known({ roofs: 2 }), both)).toBe("8.5 kWh");
      expect(sunOf(two, known({ solarEnergy: plus(SUN), roofs: 1 }), both)).toBe("4.3 kWh");
    });

    it("neither has nor asks for the sun without preferences", () => {
      const states: PrefsState[] = [NONE, { is: "loading" }, { is: "failed" }];
      for (const prefs of states) {
        expect(sunOf(two, prefs, both)).toBeUndefined();
        expect(sunOf(two, prefs, { is: "loading" })).toBeUndefined();
        expect(weekIds(itemsIn(two), prefs)).toEqual([GRID_IN]);
      }
    });

    it("takes a power and a counter of two devices for one roof", () => {
      const past = sums({
        [GRID_IN]: { [TODAY]: 3 },
        "sensor.counter_solar_energy": { [TODAY]: 4.25 },
      });
      const split = homeOf([...METER, ...SPLIT]);
      expect(sunOf(split, NONE, past)).toBe("4.3 kWh");
      expect(sunOf(split, known({ roofs: 1 }), past)).toBe("4.3 kWh");
    });
  });

  it("counts a counter once that several sources name", () => {
    const prefs = known({
      gridEnergy: plus(GRID_IN, GRID_IN),
      solarEnergy: plus(SUN, SUN),
      roofs: 2,
    });
    const week = weekOf(home, prefs, PAST)!;
    expect(valuesIn(week)!.slice(5)).toEqual([12, 7.25]);
    expect(week.figures[1]).toEqual({ value: "4.3 kWh", label: "Solar today" });
  });

  it("does not call it use where the preferences leave out a roof that the home has", () => {
    const week = weekOf(home, known({ gridEnergy: COUNTED.gridEnergy }), PAST)!;
    expect(valuesIn(week)!.slice(5)).toEqual([5, 3]);
    expect(week.caption).toBe("From the grid, in kilowatt-hours");
  });

  it("has seven empty days and the place of its figures while the past is being read", () => {
    const week = weekOf(home, NONE, { is: "loading" })!;
    expect(valuesIn(week)).toEqual(Array(7).fill(undefined));
    expect(week).toMatchObject({
      figures: [
        { value: "–", label: "Today" },
        { value: "–", label: "Solar today" },
      ],
      caption: "From the grid, in kilowatt-hours",
    });
    const labels = weekOf(home, known(COUNTED), { is: "loading" })!.figures.map(
      ({ label }) => label,
    );
    expect(labels).toEqual(["Today", "Solar today", "Cost today"]);
  });

  it("keeps the figures of a day that has no sums yet, such as shortly after midnight", () => {
    const early = new Date("2026-03-12T23:20:00Z");
    const figuresOf = (prefs: PrefsState) =>
      energyWeek(home, itemsIn(home), prefs, PAST, early)!.figures;
    expect(figuresOf(known(COUNTED))).toEqual([
      { value: "–", label: "Today" },
      { value: "–", label: "Solar today" },
      { value: "–", label: "Cost today" },
    ]);
    // What is not whole is left out, also then.
    expect(figuresOf(known({ ...COUNTED, roofs: 2, cost: [] }))).toEqual([
      { value: "–", label: "Today" },
    ]);
  });

  it("has its place while the preferences could still name the counter of a meter", () => {
    const powerOnly = homeOf([...of("meter", [["grid_power", 400, WATT]]), ...plug("lamp", 9)]);
    const week = weekOf(powerOnly, { is: "loading" }, { is: "loading" })!;
    expect(valuesIn(week)).toEqual(Array(7).fill(undefined));
    expect(week).toMatchObject({
      figures: [{ value: "–", label: "Today" }],
      caption: "From the grid, in kilowatt-hours",
      isMeasured: false,
    });
    expect(weekOf(powerOnly, NONE, { is: "loading" })).toBeUndefined();
  });

  it("is not there without an answer, a value or a counter", () => {
    expect(weekOf(home, NONE, { is: "failed" })).toBeUndefined();
    expect(weekOf(home, NONE, sums({ [GRID_IN]: {} }))).toBeUndefined();
    expect(weekOf(home, NONE, sums({ [SUN]: { [TODAY]: 4 } }))).toBeUndefined();
    const plain = homeOf([...plug("lamp", 9), ...PRICES]);
    expect(weekIds(itemsIn(plain), NONE)).toEqual([]);
    expect(weekOf(plain, NONE, { is: "loading" })).toBeUndefined();
  });

  it("asks only for what it shows", () => {
    const items = itemsIn(home);
    expect(weekIds(items, NONE)).toEqual([GRID_IN, SUN]);
    expect(weekIds(items, known(COUNTED))).toEqual([
      ...[GRID_IN, "shop:returned", SUN, "sensor.store_out", "sensor.store_in", "shop:cost"],
    ]);
  });

  describe("measured at devices", () => {
    const counters = homeOf(
      ["oven", "lamp", "fan"].flatMap((name) =>
        of(name, [
          ["power", 50, WATT],
          ["energy", 9, KWH],
        ]),
      ),
    );
    const [OVEN, LAMP, FAN] = ["oven", "lamp", "fan"].map((name) => `sensor.${name}_energy`) as [
      string,
      string,
      string,
    ];
    // Of the fan, nothing is known.
    const past = sums({ [OVEN]: { [YESTERDAY]: 2, [TODAY]: 1 }, [LAMP]: { [TODAY]: 0.5 } });
    const figures = (state: SumsState) =>
      energyNow(counters, itemsIn(counters), NONE, { sums: state, now: NOW })?.others;

    it("adds the devices that have a value on a day", () => {
      expect(weekIds(itemsIn(counters), NONE)).toEqual([OVEN, LAMP, FAN]);
      const week = weekOf(counters, NONE, past)!;
      expect(valuesIn(week)!.slice(4)).toEqual([undefined, 2, 1.5]);
      expect(week).toMatchObject({
        caption: "Measured at devices, in kilowatt-hours",
        isMeasured: true,
        // Today stands beside the power.
        figures: [],
      });
    });

    it("has today and yesterday beside the power", () => {
      expect(figures(past)).toEqual([
        { value: "1.5 kWh", label: "Today" },
        { value: "2 kWh", label: "Yesterday" },
      ]);
    });

    it("keeps their place while they are read, and not without them", () => {
      expect(figures({ is: "loading" })).toEqual([
        { value: "–", label: "Today" },
        { value: "–", label: "Yesterday" },
      ]);
      expect(figures(sums({ [OVEN]: { [TODAY]: 1 } }))![1]!.value).toBe("–");
      expect(figures({ is: "failed" })).toEqual([]);
      expect(figures(sums({}))).toEqual([]);
    });

    it("has neither beside a meter of the home", () => {
      const both = { sums: PAST, now: NOW };
      const labels = energyNow(home, itemsIn(home), NONE, both)!.others.map(({ label }) => label);
      expect(labels).toEqual(["Solar"]);
    });
  });
});

describe("the tile of energy", () => {
  const tileOf = (hass: HomeAssistant) => fieldTileFor(discover(hass), "energy")!;
  const summary = (entities: FixtureEntity[], prefs?: PrefsState, language?: string) => {
    const hass = homeOf(entities, language);
    return fieldSummary(hass, tileOf(hass), NOW, prefs);
  };

  it("has the power of the grid, and the sun in its line", () => {
    expect(summary([...METER, ...ROOF])).toEqual({
      figure: "400 W",
      line: "From the grid · Solar 1.8 kW",
      isQuiet: true,
    });
    expect(summary([...METER, ...ROOF], NONE, "de").line).toBe("Aus dem Netz · Solar 1,8 kW");
  });

  it("says the same as the page once the preferences are known", () => {
    const entities = [...METER, ...of("other", [["power", -700, WATT]])];
    const prefs = known({ gridPower: plus("sensor.other_power") });
    expect(summary(entities, prefs)).toMatchObject({ figure: "700 W", line: "Into the grid" });
  });

  it("has the measured sum without a meter", () => {
    const plugs = many(3, (index) => plug(`plug_${index}`, 500));
    expect(summary(plugs)).toMatchObject({ figure: "1.5 kW", line: "Measured at 3 devices" });
  });

  it("leaves out the sun while one roof could be told twice", () => {
    expect(summary([...METER, ...ROOF, ...CLOUD]).line).toBe("From the grid");
    expect(summary([...METER, ...SPLIT]).line).toBe("From the grid · Solar 1.8 kW");
    const entities = [...ROOF, ...CLOUD, ...PRICES];
    expect(summary(entities)).toMatchObject({ figure: "0.28 €/kWh", line: "Price now" });
    const { tile } = watchedOfField(tileOf(homeOf(entities)));
    expect(tile).toContain("sensor.prices_current_price");
  });

  it("does not say the sun twice", () => {
    expect(summary([...ROOF, ...PRICES])).toMatchObject({ figure: "1.8 kW", line: "Solar" });
  });

  it("leaves a silent sun out of its line", () => {
    const dark = of("roof", [["solar_power", "unavailable", WATT]]);
    expect(summary([...METER, ...dark]).line).toBe("From the grid");
  });

  it("falls back to the price, the carbon or a counter", () => {
    expect(summary([...PRICES, ...GREEN])).toMatchObject({
      figure: "0.28 €/kWh",
      line: "Price now",
    });
    expect(summary(GREEN)).toMatchObject({
      figure: "120 g/kWh",
      line: "CO₂ of the grid",
    });
    const next = of("market", [["next_hour_price", 0.24, PRICE]], { service: true });
    expect(summary(next)).toMatchObject({
      figure: "0.24 €/kWh",
      line: "Price in the next hour",
    });
    const counter = of("meter", [["grid_import", 5000, KWH]]);
    expect(summary(counter)).toMatchObject({ figure: "5,000 kWh", line: "Meter reading · meter" });
  });

  it("never needs anybody, so that the bar has no number", () => {
    const hass = withState(homeOf(METER), "sensor.meter_grid_power", "unavailable");
    expect(fieldNeeds(hass, tileOf(hass))).toEqual([]);
    expect(fieldSummary(hass, tileOf(hass), NOW).isQuiet).toBe(true);
  });

  it("is drawn anew for what it says, and the page for everything", () => {
    const hass = homeOf([...METER, ...ROOF, ...PRICES, ...GREEN, ...plug("lamp", 9)]);
    const { needs, tile, page } = watchedOfField(tileOf(hass));
    // The header and the bar watch these, and would be drawn anew with every change of a power.
    expect(needs).toEqual([]);
    expect(tile).toEqual(["sensor.meter_grid_power", "sensor.roof_solar_power"]);
    expect(page).toEqual(
      expect.arrayContaining([
        ...tile,
        "sensor.prices_current_price",
        "sensor.prices_next_hour_price",
        "sensor.co2_carbon_intensity",
        "sensor.lamp_power",
      ]),
    );
    const plugs = homeOf([...plug("lamp", 9), ...plug("fan", 9), ...plug("oven", 9)]);
    expect(watchedOfField(tileOf(plugs)).tile).toHaveLength(3);
    const prices = homeOf([...PRICES, ...GREEN]);
    expect(watchedOfField(tileOf(prices)).tile).toContain("sensor.prices_current_price");
  });

  it("is drawn anew for the sensors of the preferences as well", () => {
    const charge = ["sensor.store_level"];
    expect(prefsWatched(known({ ...WITH_BATTERY, charge, cost: ["shop:cost"] }))).toEqual([
      "sensor.meter_grid_power",
      "sensor.roof_solar_power",
      "sensor.store_battery_power",
      "sensor.store_level",
    ]);
    expect(prefsWatched(NONE)).toEqual([]);
  });
});
