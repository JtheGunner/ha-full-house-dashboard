import { describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../../test/fixture";
import { many, single } from "../../../test/homes/parts";
import { device, host, speedTest, type Value } from "../../../test/homes/topic-pages";
import type { TopicsConfig } from "../config";
import { buildHome } from "../home-model";
import { discoveryOf, type Discovery } from "./discovery";
import { hasEnergyPage, type EnergyItems } from "./energy-items";
import { placeOfField } from "../found/places";
import {
  fieldTileFor,
  fieldTilesOf,
  hasPage,
  withEnergyListed,
  type FieldTopic,
} from "./field-topics";

const WATT = { device_class: "power", unit_of_measurement: "W" };
const KILOWATT = { device_class: "power", unit_of_measurement: "kW" };
const KWH = { device_class: "energy", unit_of_measurement: "kWh" };
const PRICE = { unit_of_measurement: "€/kWh" };
const CARBON = { unit_of_measurement: "gCO2eq/kWh" };
const DUST = { device_class: "pm25", unit_of_measurement: "µg/m³" };

const of = (name: string, values: Value[], rest: Partial<FixtureEntity> = {}): FixtureEntity[] =>
  device(name, `mystery_${name}`, values, rest);
const service = (name: string, ...values: Value[]): FixtureEntity[] =>
  of(name, values, { service: true });
const METER = of("meter", [
  ["grid_power", 400, WATT],
  ["grid_import", 5000, KWH],
]);
const switched = (name: string, ...values: Value[]): FixtureEntity[] => [
  ...of(name, values),
  { ...single("switch", name), platform: `mystery_${name}` },
];
const socket = (name: string): FixtureEntity[] =>
  switched(name, ["power", 40, WATT], ["energy", 12, KWH]);
const sockets = (count: number): FixtureEntity[] => many(count, (index) => socket(`plug_${index}`));
const NOW = service("prices", ["current_price", 0.28, PRICE]);
const NEXT = service("prices", ["next_hour_price", 0.24, PRICE]);
const GREEN = service("co2", ["carbon_intensity", 120, CARBON]);
const AIR = service("air", ["pm25", 12, DUST]);
const FILMS = service("films", ["movie_requests", 9], ["tv_requests", 2], ["requests_pending", 3]);
const EXPECTED_SUN = service(
  "forecast",
  ["power_production_now", 900, WATT],
  ["energy_production_tomorrow", 9, KWH],
);
const ROOF = of("roof", [
  ["solar_power", 1.8, KILOWATT],
  ["solar_energy", 9, { ...KWH, unit_of_measurement: "MWh" }],
]);

function discover(entities: FixtureEntity[], topics?: TopicsConfig): Discovery {
  const hass = fixtureHass({}, entities);
  const config = { type: "custom:full-house", ...(topics && { topics }) };
  return discoveryOf(hass, config, buildHome(hass, config));
}
const topicsIn = (entities: FixtureEntity[], topics?: TopicsConfig): string[] =>
  discover(entities, topics).layout.fieldTiles.map(({ topic }) => topic);
const notesIn = (entities: FixtureEntity[], topics?: TopicsConfig): string[] =>
  discover(entities, topics).fieldItems.notes.map(({ thing }) => thing.id);
const itemsIn = (entities: FixtureEntity[], topics?: TopicsConfig): EnergyItems =>
  discover(entities, topics).fieldItems.energy!;
const consumersIn = (entities: FixtureEntity[], topics?: TopicsConfig) =>
  itemsIn(entities, topics).consumers.map(({ thing, ...values }) => ({ id: thing.id, ...values }));

describe("the page of energy", () => {
  it.each<[string, FixtureEntity[], string[]]>([
    ["a meter of the grid", METER, ["energy"]],
    ["two sockets", sockets(2), []],
    ["three sockets nobody decided about", sockets(3), []],
    ["a price, the next one and the carbon", [...NOW, ...NEXT, ...GREEN], ["energy"]],
    ["a price", NOW, ["good_to_know"]],
    ["a price and the carbon", [...NOW, ...GREEN], ["good_to_know"]],
    ["a price, the sun and a socket", [...NOW, ...ROOF, ...socket("kettle")], ["energy"]],
  ])("with %s", (_, entities, topics) => {
    expect(topicsIn(entities)).toEqual(topics);
  });

  it("waits for the answer where there are only sockets", () => {
    const { fields, fieldItems } = discover(sockets(3));
    expect(fields.fields).toMatchObject([{ name: "energy", status: "open" }]);
    expect(fieldItems.energy).toBeUndefined();
    expect(topicsIn(sockets(3), { fields: { energy: "show" } })).toEqual(["energy"]);
  });

  it("leaves in the list what has no place on it", () => {
    const contract: FixtureEntity = {
      id: "sensor.contract_gas",
      device: "contract",
      key: "gas",
      service: true,
      platform: "mystery_contract",
      attributes: { device_class: "gas", unit_of_measurement: "m³" },
    };
    const store = of("store", [["battery_power", 300, WATT]]);
    const all = [...METER, ...NOW, ...sockets(1), ...store, contract, ...EXPECTED_SUN];
    expect(topicsIn(all)).toEqual(["energy", "good_to_know"]);
    expect(notesIn(all)).toEqual(["store", "contract", "forecast"]);
    const discovery = discover(all);
    const placeOf = (id: string) => {
      const { sources } = discovery.fields.fields.find(({ name }) => name === "energy")!;
      return placeOfField(discovery, "energy", sources.find((source) => source.id === id)!.things);
    };
    expect(placeOf("mystery_store")).toBe("good_to_know");
    expect(placeOf("mystery_meter")).toBe("energy");
    // Sockets are not listed without the word of the user, and this is none.
    expect(placeOf("mystery_plug_1")).toBe("energy");
  });

  describe("keeps in the list what else a device on it tells", () => {
    const GAS = { device_class: "gas", unit_of_measurement: "m³" };
    const entitiesIn = (entities: FixtureEntity[], topics?: TopicsConfig): string[][] =>
      discover(entities, topics).fieldItems.notes.map((note) => note.entities);

    it("such as the gas of a contract that has the meter as well", () => {
      const contract = service("contract", ["grid_import", 5000, KWH], ["gas", 300, GAS]);
      expect(topicsIn(contract)).toEqual(["energy", "good_to_know"]);
      expect(entitiesIn(contract)).toEqual([["sensor.contract_gas"]]);
      const discovery = discover(contract);
      const { things } = discovery.fields.fields[0]!.sources[0]!;
      // The page comes first where a source is in both places.
      expect(placeOfField(discovery, "energy", things)).toBe("energy");
      expect(entitiesIn(contract, { leave_out: ["sensor.contract_gas"] })).toEqual([]);
    });

    it("such as the battery and the load of an inverter", () => {
      const inverter = of("inverter", [
        ["solar_power", 1800, WATT],
        ["grid_power", 400, WATT],
        ["battery_power", 300, WATT],
        ["load_power", 2500, WATT],
        ["grid_export", 90, KWH],
      ]);
      const [note, ...others] = entitiesIn(inverter);
      expect(others).toEqual([]);
      expect([...note!].sort()).toEqual([
        "sensor.inverter_battery_power",
        "sensor.inverter_grid_export",
        "sensor.inverter_load_power",
      ]);
    });

    it("but not single phases alone, which come with the rest", () => {
      const phases = ["l1", "l2", "l3"].map((name): Value => [`grid_power_${name}`, 100, WATT]);
      const meter: Value[] = [...phases, ["grid_power", 300, WATT]];
      expect(entitiesIn(of("meter", meter))).toEqual([]);
      const [note] = entitiesIn(of("meter", [...meter, ["grid_export", 90, KWH]]));
      expect(note).toHaveLength(4);
      expect(note).toContain("sensor.meter_grid_power_l1");
      expect(note).not.toContain("sensor.meter_grid_power");
    });

    it("but nothing of a device with a line of its own, whose popup has it all", () => {
      const supplier = service(
        "supplier",
        ["grid_import", 5000, KWH],
        ["current_price", 0.28, PRICE],
        ["gas", 300, GAS],
      );
      expect(entitiesIn(supplier)).toEqual([]);
    });
  });

  it("is not there for two sockets that the user wants, which stay two notes", () => {
    const sources = { plug_1: "energy", plug_2: "energy" } as const;
    const { layout, fieldItems } = discover(sockets(2), { sources });
    expect(layout.fieldTiles.map(({ topic }) => topic)).toEqual(["good_to_know"]);
    expect(fieldItems.notes.map(({ thing }) => thing.id)).toEqual(["plug_1", "plug_2"]);
  });

  it("takes the notes of energy from the list, and no others", () => {
    expect(notesIn([...NOW, ...AIR, ...FILMS])).toEqual(["prices", "air", "films"]);
    expect(notesIn([...NOW, ...METER, ...AIR, ...FILMS])).toEqual(["air", "films"]);
  });

  it("leaves all of energy in the list where a dashboard has no place for the page", () => {
    const discovery = discover([...NOW, ...METER, ...AIR, ...FILMS]);
    const listed = withEnergyListed(discovery);
    const before = ["prices", "meter", "air", "films"];
    expect(listed.fieldItems.notes.map(({ thing }) => thing.id).sort()).toEqual(before.sort());
    expect(listed.layout.fieldTiles.map(({ topic }) => topic)).toEqual(["good_to_know"]);
    expect(placeOfField(listed, "energy")).toBe("good_to_know");
    // A card of energy that is just being added is no empty one.
    expect(fieldTileFor(listed, "energy")?.energy).toBe(discovery.fieldItems.energy);
    // Kept, because every card asks with each new state.
    expect(withEnergyListed(discovery)).toBe(listed);
    expect(withEnergyListed(listed)).toBe(listed);
    const little = discover(NOW);
    expect(withEnergyListed(little)).toBe(little);
  });

  it("stands before what is good to know and before the machines", () => {
    const servers = [...host("main"), ...host("second"), ...speedTest()];
    expect(topicsIn([...servers, ...AIR, ...METER])).toEqual([
      "energy",
      "good_to_know",
      "technology",
    ]);
  });

  it("is hidden with its topic, which leaves no note either", () => {
    const hidden = discover([...METER, ...NOW], { hide: ["energy"] });
    expect(hidden.layout.fieldTiles).toEqual([]);
    expect(hidden.fieldItems).toMatchObject({ notes: [] });
    expect(hidden.fieldItems.energy).toBeUndefined();
  });

  it("stays reachable while there is anything, also when that is too little by now", () => {
    const little = discover(NOW);
    expect(fieldTilesOf(little.fieldItems).map(({ topic }) => topic)).toEqual(["good_to_know"]);
    const tile = fieldTileFor(little, "energy")!;
    expect(tile.energy?.price).toBe("sensor.prices_current_price");
    expect(hasPage(tile)).toBe(true);
    expect(fieldTileFor(discover(AIR), "energy")).toBeUndefined();
  });

  it("is where its sources are, also on a dashboard edited by hand", () => {
    const discovery = discover([...METER, ...AIR]);
    expect(placeOfField(discovery, "energy")).toBe("energy");
    expect(placeOfField(discovery, "environment")).toBe("good_to_know");
    const placed = (...topics: FieldTopic[]) =>
      placeOfField(
        {
          ...discovery,
          layout: {
            ...discovery.layout,
            fieldTiles: topics.flatMap((topic) => fieldTileFor(discovery, topic) ?? []),
          },
        },
        "energy",
      );
    expect(placed("good_to_know", "energy")).toBe("energy");
    expect(placed("good_to_know")).toBe("fields");
    expect(placeOfField(discover(NOW), "energy")).toBe("good_to_know");
  });

  it("needs three statements without a meter", () => {
    const items: EnergyItems = { grid: {}, solar: [], consumers: [] };
    expect(hasEnergyPage(items)).toBe(false);
    expect(hasEnergyPage({ ...items, grid: { energy: "sensor.a" } })).toBe(true);
    expect(hasEnergyPage({ ...items, price: "sensor.a", carbon: "sensor.b" })).toBe(false);
    const solar = [{ power: "sensor.c" }];
    expect(hasEnergyPage({ ...items, price: "sensor.a", carbon: "sensor.b", solar })).toBe(true);
  });
});

describe("the grid", () => {
  it("is a total once, beside its phases, and uses nothing itself", () => {
    const phases = ["l1", "l2", "l3"].map((name): Value => [`grid_power_${name}`, 100, WATT]);
    const items = itemsIn(of("meter", [...phases, ["grid_power", 300, WATT]]));
    expect(items).toMatchObject({ grid: { power: "sensor.meter_grid_power" }, consumers: [] });
  });

  it("is not one of several phases or tariffs", () => {
    const meter = of("meter", [
      ["power_l1", 100, WATT],
      ["power_l2", 100, WATT],
      ["energy_import_tariff_1", 10, KWH],
      ["energy_import_tariff_2", 20, KWH],
    ]);
    const items = itemsIn(meter);
    expect(items).toMatchObject({ grid: {}, consumers: [] });
    expect(items.grid).toEqual({});
  });

  it("has the plain power of a meter whose counter speaks of it", () => {
    const meter = of("meter", [
      ["monthly_power_peak", 4000, WATT],
      ["active_power", 300, WATT],
      ["total_energy_export", 20, KWH],
      ["total_energy_import", 50, KWH],
      ["total_energy_import_tariff_1", 20, KWH],
      ["total_energy_import_tariff_2", 30, KWH],
    ]);
    expect(itemsIn(meter).grid).toEqual({
      power: "sensor.meter_active_power",
      energy: "sensor.meter_total_energy_import",
    });
  });

  it("is no counter of what was charged from it", () => {
    const store = of("store", [
      ["grid_power", 300, WATT],
      ["battery_power", 100, WATT],
      ["grid_charging_energy", 20, KWH],
    ]);
    expect(itemsIn(store).grid).toEqual({ power: "sensor.store_grid_power" });
  });

  it("can be on two devices", () => {
    const items = itemsIn([
      ...of("clamp", [["grid_power", 300, WATT]]),
      ...of("counter", [["grid_import", 5, { ...KWH, unit_of_measurement: "Wh" }]]),
    ]);
    expect(items.grid).toEqual({
      power: "sensor.clamp_grid_power",
      energy: "sensor.counter_grid_import",
    });
  });

  it("is neither what is given nor what a tariff allows", () => {
    const items = itemsIn(
      of("meter", [
        ["grid_export", 20, KWH],
        ["grid_feed_in", 300, WATT],
        ["tariff_power", 3000, WATT],
      ]),
    );
    expect(items.grid).toEqual({});
    expect(items.consumers).toEqual([]);
  });

  it("gives what both directions are in before what is only taken", () => {
    const meter = of("meter", [
      ["grid_import_power", 0, WATT],
      ["grid_power", -1200, WATT],
    ]);
    expect(itemsIn(meter).grid.power).toBe("sensor.meter_grid_power");
  });

  it("is not a battery, nor what an inverter gives", () => {
    const hybrid = of("hybrid", [
      ["battery_power", 300, WATT],
      ["active_power", 900, WATT],
      ["solar_power", 1800, WATT],
      ["solar_to_grid", 200, WATT],
      ["grid_import", 50, KWH],
    ]);
    expect(itemsIn(hybrid)).toMatchObject({
      grid: { energy: "sensor.hybrid_grid_import" },
      solar: [{ power: "sensor.hybrid_solar_power" }],
      consumers: [],
    });
    expect(itemsIn(hybrid).grid.power).toBeUndefined();
  });

  it("is the device and not a helper that repeats it", () => {
    const helper: FixtureEntity = {
      id: "sensor.copy",
      key: "grid_import",
      platform: "mystery_helper",
      attributes: KWH,
    };
    expect(itemsIn([helper, ...METER]).grid.energy).toBe("sensor.meter_grid_import");
    expect(itemsIn([helper]).grid.energy).toBe("sensor.copy");
  });
});

describe("the sun", () => {
  it("is one source for each device and no consumer", () => {
    expect(itemsIn(ROOF)).toMatchObject({
      grid: {},
      solar: [{ power: "sensor.roof_solar_power", energy: "sensor.roof_solar_energy" }],
      consumers: [],
    });
  });

  it("has the inverters that are part of it already", () => {
    const inverter = of("inverter", [["power", 300, WATT]], { via: "roof" });
    expect(itemsIn([...ROOF, ...inverter])).toMatchObject({ solar: [{}], consumers: [] });
    expect(itemsIn([...ROOF, ...inverter]).solar).toHaveLength(1);
  });

  it("is not what a service expects of it", () => {
    expect(itemsIn(EXPECTED_SUN)).toMatchObject({ solar: [], consumers: [] });
  });

  it("does not take what a smart meter calls production for it", () => {
    const meter = of("meter", [
      ["power_production", 300, WATT],
      ["energy_import_tariff", 50, KWH],
    ]);
    const items = itemsIn(meter);
    expect(items.solar).toEqual([]);
    expect(items.grid).toEqual({ energy: "sensor.meter_energy_import_tariff" });
  });
});

describe("prices and carbon", () => {
  it("are told apart by their time, and one for selling is none", () => {
    const prices = service(
      "prices",
      ["feed_in_price", 0.08, PRICE],
      ["next_hour_price", 0.24, PRICE],
      ["highest_price", 0.5, PRICE],
      ["current_price", 0.28, PRICE],
    );
    expect(itemsIn(prices)).toMatchObject({
      price: "sensor.prices_current_price",
      nextPrice: "sensor.prices_next_hour_price",
    });
    const selling = itemsIn(service("prices", ["next_export_price", 0.08, PRICE]));
    expect([selling.price, selling.nextPrice]).toEqual([undefined, undefined]);
  });

  it("does not take the price on a socket for that of the home", () => {
    const plug = switched("plug", ["price", 0.3, PRICE], ["power", 5, WATT]);
    expect(itemsIn([...GREEN, ...plug]).price).toBeUndefined();
  });

  it.each([true, false])("keep the carbon in energy, from a service: %s", (isService) => {
    const carbon = of("co2", [["carbon_intensity", 120, CARBON]], { service: isService });
    expect(discover(carbon).fields.fields).toMatchObject([{ name: "energy", status: "clear" }]);
    expect(itemsIn(carbon).carbon).toBe("sensor.co2_carbon_intensity");
    expect(notesIn(carbon)).toEqual(["co2"]);
  });
});

describe("what measures its own use", () => {
  const SHOW: TopicsConfig = { fields: { energy: "show" } };

  it("is one consumer with its power and its counter", () => {
    expect(consumersIn([...METER, ...socket("kettle")])).toEqual([
      { id: "kettle", power: "sensor.kettle_power", energy: "sensor.kettle_energy" },
    ]);
  });

  it("can call what it gives an import, if it switches", () => {
    const plug = switched("plug", ["active_power", 5, WATT], ["total_energy_import", 9, KWH]);
    const items = itemsIn([...NOW, ...plug]);
    expect(items.grid).toEqual({});
    expect(items.consumers).toMatchObject([
      { power: "sensor.plug_active_power", energy: "sensor.plug_total_energy_import" },
    ]);
  });

  it("is no battery and no service", () => {
    const others = [
      ...of("store", [
        ["battery_power", 300, WATT],
        ["charge_power", 300, WATT],
      ]),
      ...service("contract", ["usage", 300, KWH]),
    ];
    expect(consumersIn([...METER, ...others])).toEqual([]);
  });

  it("counts a helper without a device only where the user put it there", () => {
    const helper: FixtureEntity = {
      id: "sensor.boiler",
      platform: "mystery_helper",
      attributes: WATT,
    };
    expect(consumersIn([...METER, helper])).toEqual([]);
    const sources = { "sensor.boiler": "energy" } as const;
    expect(consumersIn([...METER, helper], { sources })).toMatchObject([{ id: "sensor.boiler" }]);
  });

  it("leaves out what the user left out", () => {
    const all = sockets(4);
    const leave_out = ["sensor.plug_1_power", "sensor.plug_1_energy", "sensor.plug_2_energy"];
    expect(consumersIn(all, { ...SHOW, leave_out })).toEqual([
      { id: "plug_2", power: "sensor.plug_2_power" },
      { id: "plug_3", power: "sensor.plug_3_power", energy: "sensor.plug_3_energy" },
      { id: "plug_4", power: "sensor.plug_4_power", energy: "sensor.plug_4_energy" },
    ]);
    expect(consumersIn(METER.concat(all), { sources: { plug_3: "leave_out" } })).toHaveLength(3);
  });

  it("leaves no phase behind when the total of a meter is left out", () => {
    const meter = of("meter", [
      ["grid_power", 300, WATT],
      ["grid_power_l1", 100, WATT],
      ["grid_power_l2", 100, WATT],
    ]);
    const leave_out = ["sensor.meter_grid_power"];
    expect(itemsIn([...NOW, ...meter], { leave_out })).toMatchObject({ grid: {}, consumers: [] });
    expect(itemsIn([...NOW, ...meter], { leave_out }).grid).toEqual({});
  });

  it("has the next best value where the best one is left out", () => {
    const meter = of("meter", [
      ["grid_power", 300, WATT],
      ["grid_import_power", 300, WATT],
      ["grid_energy_today", 3, KWH],
      ["grid_energy_total", 900, KWH],
    ]);
    expect(itemsIn(meter).grid.energy).toBe("sensor.meter_grid_energy_total");
    const leave_out = ["sensor.meter_grid_power", "sensor.meter_grid_energy_total"];
    expect(itemsIn(meter, { leave_out }).grid).toEqual({
      power: "sensor.meter_grid_import_power",
      energy: "sensor.meter_grid_energy_today",
    });
  });

  it("is told apart by the id where there is no key", () => {
    const named = (name: string): FixtureEntity => ({
      id: `sensor.pump_${name}`,
      device: "pump",
      platform: "mystery_pump",
      attributes: WATT,
    });
    const pump = ["power_l1", "power_l2", "power_l3", "power"].map(named);
    expect(consumersIn([...METER, ...pump])).toEqual([{ id: "pump", power: "sensor.pump_power" }]);
  });

  it("is nothing that tells about a person", () => {
    const scale = of("scale", [
      ["steps", 9, { unit_of_measurement: "steps" }],
      ["heart_rate", 60, { unit_of_measurement: "bpm" }],
      ["heart_power", 200, WATT],
    ]);
    expect(JSON.stringify(itemsIn([...METER, ...scale]))).not.toContain("heart");
  });
});

/** What the page has of a home, without "sensor." in the ids. What is missing here is missing there. */
interface Expected {
  grid?: EnergyItems["grid"];
  solar?: EnergyItems["solar"];
  price?: string;
  nextPrice?: string;
  /** By the id of the device. */
  consumers?: Record<string, EnergyItems["grid"]>;
  /** The devices that "Good to know" keeps. */
  notes?: string[];
  /** The tiles, where the home is about them. */
  topics?: string[];
}

const TARIFFS = of("main", [
  ["total_energy_import", 900, KWH],
  ["energy_import_tariff_1", 400, KWH],
  ["energy_import_tariff_2", 500, KWH],
]);
const SUB = of("pump", [
  ["active_power", 700, WATT],
  ["total_energy_import", 90, KWH],
]);
const GATEWAY = of("gateway", [
  ["current_power_consumption", 500, WATT],
  ["current_power_production", 900, WATT],
]);
const CHARGED: Value[] = [
  ["added_grid_energy", 4, KWH],
  ["charging_power", 7000, WATT],
];
const CHARGER = switched("charger", ...CHARGED);
/** Without a switch, or with one that the user hid. */
const PLAIN_CHARGER = of("charger", CHARGED);
const SUN_CHARGER = of("charger", [...CHARGED, ["added_solar_energy", 3, KWH]]);
const ONLY_POWER = of("house", [["grid_power", 400, WATT]]);
const asDiagnostics = (entities: FixtureEntity[]): FixtureEntity[] =>
  entities.map((entity) => ({ ...entity, category: "diagnostic" }));
const GRID = { power: "meter_grid_power", energy: "meter_grid_import" };
const NO_PAGE = { topics: ["good_to_know"] };
const behind = (via: string, ...names: string[]): FixtureEntity[] =>
  names.flatMap((name) => of(name, [["power", 100, WATT]], { via }));
const phasesOf = (key: string, via?: string): FixtureEntity[] =>
  ["l1", "l2", "l3"].flatMap((name) =>
    of(`part_${name.slice(1)}`, [[`${key}_${name}`, 100, WATT]], via ? { via } : {}),
  );
/** Several values of one device whose integration has one key for all of them. */
const alike = (name: string, key: string, ids: string[]): FixtureEntity[] =>
  of(
    name,
    ids.map((id): Value => [id, 100, WATT]),
  ).map((entity) => ({ ...entity, key }));
const keyless = (name: string, values: [id: string, attributes: object][]): FixtureEntity[] =>
  values.map(([id, attributes]) => ({
    id: `sensor.${id}`,
    device: name,
    platform: `mystery_${name}`,
    attributes: { ...attributes },
  }));

const HOMES: [name: string, entities: FixtureEntity[], expected: Expected][] = [
  [
    "a meter with tariffs and a pump that says import",
    [...TARIFFS, ...SUB],
    {
      grid: { energy: "main_total_energy_import" },
      consumers: { pump: { power: "pump_active_power", energy: "pump_total_energy_import" } },
      notes: ["main"],
    },
  ],
  ["only a meter that says import", SUB, { notes: ["pump"], ...NO_PAGE }],
  [
    "a meter that counts high and low on both sides",
    of("meter", [
      ["electricity_consumption_high", 10, KWH],
      ["electricity_consumption_low", 20, KWH],
      ["electricity_production_high", 1, KWH],
      ["electricity_production_low", 2, KWH],
      ["power_consumption", 300, WATT],
      ["power_production", 0, WATT],
    ]),
    { grid: { power: "meter_power_consumption" }, notes: ["meter"] },
  ],
  ["production beside consumption", GATEWAY, { notes: ["gateway"], ...NO_PAGE }],
  [
    "production beside consumption and a meter",
    [...METER, ...GATEWAY],
    { grid: GRID, notes: ["gateway"] },
  ],
  [
    "a storage system that switches something",
    switched("store", ["grid_power", 300, WATT], ["battery_power", 200, WATT]),
    { grid: { power: "store_grid_power" }, topics: ["energy"] },
  ],
  [
    "a storage system that switches and only counts the grid",
    switched("store", ["grid_import", 300, KWH], ["battery_power", 200, WATT]),
    { grid: { energy: "store_grid_import" }, topics: ["energy"] },
  ],
  [
    "a system that knows the grid and what the house uses",
    of("hybrid", [
      ["load_import", 70, KWH],
      ["house_consumption", 70, KWH],
      ["grid_import", 50, KWH],
      ["grid_power", 300, WATT],
      ["load_power", 500, WATT],
    ]),
    { grid: { power: "hybrid_grid_power", energy: "hybrid_grid_import" }, notes: ["hybrid"] },
  ],
  [
    "a system that counts only what the house uses",
    of("hybrid", [
      ["load_import", 70, KWH],
      ["grid_power", 300, WATT],
    ]),
    { grid: { power: "hybrid_grid_power" }, notes: ["hybrid"] },
  ],
  [
    "prices of all times",
    service(
      "prices",
      ["last_price", 0.2, PRICE],
      ["forecast_price", 0.3, PRICE],
      ["price", 0.27, PRICE],
      ["current_price", 0.28, PRICE],
      ["next_hour_price", 0.24, PRICE],
    ),
    { price: "prices_current_price", nextPrice: "prices_next_hour_price", notes: ["prices"] },
  ],
  [
    "only prices of other times",
    service("prices", ["last_price", 0.2, PRICE], ["forecast_price", 0.3, PRICE]),
    { notes: ["prices"] },
  ],
  [
    "a meter without keys that gives energy back",
    [
      ...NOW,
      ...keyless("house", [
        ["house_power", WATT],
        ["house_import_total", KWH],
        ["house_export_total", KWH],
      ]),
    ],
    { price: "prices_current_price", notes: ["house", "prices"] },
  ],
  [
    "a device without keys whose id begins with what it gives",
    [
      ...NOW,
      ...keyless("supply", [
        ["export_power", WATT],
        ["power", WATT],
      ]),
    ],
    { price: "prices_current_price", notes: ["prices", "supply"] },
  ],
  [
    "a heat pump",
    [
      ...METER,
      ...of("pump", [
        ["output_power", 4000, WATT],
        ["heat_production", 90, KWH],
        ["input_power", 1000, WATT],
        ["energy_consumption", 30, KWH],
        ["thermal_energy", 90, KWH],
      ]),
    ],
    {
      grid: GRID,
      consumers: { pump: { power: "pump_input_power", energy: "pump_energy_consumption" } },
    },
  ],
  [
    "a roof of two strings",
    of("roof", [
      ["pv_power_1", 300, WATT],
      ["pv_power_2", 400, WATT],
    ]),
    { notes: ["roof"] },
  ],
  [
    "a roof of two strings with their total",
    of("roof", [
      ["pv_power_1", 300, WATT],
      ["pv_power_2", 400, WATT],
      ["pv_power", 700, WATT],
    ]),
    { solar: [{ power: "roof_pv_power" }], notes: ["roof"] },
  ],
  [
    "a roof whose strings have their number in the word",
    [
      ...METER,
      ...of("roof", [
        ["pv1_power", 300, WATT],
        ["pv2_power", 400, WATT],
      ]),
    ],
    { grid: GRID, notes: ["roof"] },
  ],
  [
    "a roof whose strings have the same key",
    alike("roof", "pv_power", ["string_a", "string_b"]),
    { notes: ["roof"] },
  ],
  [
    "a roof whose strings have the same key, with its total",
    [
      ...alike("roof", "pv_power", ["string_a", "string_b"]),
      ...of("roof", [["solar_power", 700, WATT]]),
    ],
    { solar: [{ power: "roof_solar_power" }], notes: ["roof"] },
  ],
  [
    "a strip whose outlets have the same key",
    [
      ...METER,
      ...alike("strip", "power", ["outlet_a", "outlet_b"]),
      { ...single("switch", "strip"), platform: "mystery_strip" },
    ],
    { grid: GRID },
  ],
  [
    "a circuit and the phases of a meter as devices",
    [...METER, ...behind("meter", "oven", "phase_a", "phase_b", "phase_c")],
    { grid: GRID, consumers: { oven: { power: "oven_power" } } },
  ],
  [
    "a charger that counts its session, and an oven with a boost",
    [
      ...METER,
      ...of("charger", [
        ["session_energy", 4, KWH],
        ["energy", 400, KWH],
        ["energy_last_hour", 1, KWH],
      ]),
      ...of("oven", [
        ["boost_energy", 4, KWH],
        ["energy_total", 400, KWH],
      ]),
    ],
    {
      grid: GRID,
      consumers: {
        charger: { energy: "charger_energy" },
        oven: { energy: "oven_energy_total" },
      },
    },
  ],
  [
    "a charger that switches and says what it took from the grid",
    [...NOW, ...CHARGER],
    {
      price: "prices_current_price",
      consumers: {
        charger: { power: "charger_charging_power", energy: "charger_added_grid_energy" },
      },
      notes: ["prices"],
      ...NO_PAGE,
    },
  ],
  [
    "such a charger beside a meter",
    [...TARIFFS, ...CHARGER],
    {
      grid: { energy: "main_total_energy_import" },
      consumers: {
        charger: { power: "charger_charging_power", energy: "charger_added_grid_energy" },
      },
      notes: ["main"],
    },
  ],
  [
    "a charger without a switch beside a meter with two tariffs",
    [...TARIFFS, ...PLAIN_CHARGER],
    {
      grid: { energy: "main_total_energy_import" },
      consumers: {
        charger: { power: "charger_charging_power", energy: "charger_added_grid_energy" },
      },
      notes: ["main"],
    },
  ],
  [
    "a charger without a switch beside two tariffs without their total",
    [...TARIFFS.slice(1), ...PLAIN_CHARGER],
    {
      consumers: {
        charger: { power: "charger_charging_power", energy: "charger_added_grid_energy" },
      },
      notes: ["charger", "main"],
      ...NO_PAGE,
    },
  ],
  [
    "a charger without a switch beside a meter that only has the power",
    [...ONLY_POWER, ...PLAIN_CHARGER],
    {
      grid: { power: "house_grid_power" },
      consumers: {
        charger: { power: "charger_charging_power", energy: "charger_added_grid_energy" },
      },
    },
  ],
  // What came from the grid and from the sun is only a share each of what it charged.
  [
    "a charger that counts the sun as well, and a price",
    [...NOW, ...SUN_CHARGER],
    {
      price: "prices_current_price",
      consumers: { charger: { power: "charger_charging_power" } },
      notes: ["charger", "prices"],
      ...NO_PAGE,
    },
  ],
  [
    "a charger that counts the sun as well beside a meter with two tariffs",
    [...TARIFFS, ...SUN_CHARGER],
    {
      grid: { energy: "main_total_energy_import" },
      consumers: { charger: { power: "charger_charging_power" } },
      notes: ["main"],
    },
  ],
  [
    "a charger that counts the sun as well beside two tariffs without their total",
    [...TARIFFS.slice(1), ...SUN_CHARGER],
    {
      consumers: { charger: { power: "charger_charging_power" } },
      notes: ["charger", "main"],
      ...NO_PAGE,
    },
  ],
  [
    "a charger that counts the sun as well beside a meter that only has the power",
    [...ONLY_POWER, ...SUN_CHARGER],
    {
      grid: { power: "house_grid_power" },
      consumers: { charger: { power: "charger_charging_power" } },
    },
  ],
  [
    "a storage system that charges from the grid",
    of("store", [
      ["grid_import", 300, KWH],
      ["charging_power", 200, WATT],
      ["battery_power", 200, WATT],
    ]),
    { grid: { energy: "store_grid_import" }, notes: ["store"] },
  ],
  [
    "a charger whose phases are devices",
    [...METER, ...PLAIN_CHARGER, ...phasesOf("charging_power", "charger")],
    {
      grid: GRID,
      consumers: {
        charger: { power: "charger_charging_power", energy: "charger_added_grid_energy" },
      },
    },
  ],
  [
    "an inverter that tells everything as diagnostics",
    asDiagnostics(
      of("inverter", [
        ["solar_power", 900, WATT],
        ["grid_power", 300, WATT],
      ]),
    ),
    { grid: { power: "inverter_grid_power" }, solar: [{ power: "inverter_solar_power" }] },
  ],
  [
    "a meter with tariffs whose phases are devices that name the grid",
    [...TARIFFS, ...phasesOf("grid_power", "main")],
    {
      grid: { energy: "main_total_energy_import" },
      topics: ["energy", "good_to_know"],
      notes: ["main"],
    },
  ],
  [
    "a meter with tariffs and only one phase that is a device",
    [...TARIFFS, ...of("part_1", [["grid_power_l1", 100, WATT]], { via: "main" })],
    { grid: { energy: "main_total_energy_import" }, notes: ["main"] },
  ],
  [
    "phases that are devices without a meter above them",
    phasesOf("grid_power"),
    { notes: ["part_1", "part_2", "part_3"], ...NO_PAGE },
  ],
  [
    "a meter that knows a single phase",
    of("meter", [["grid_power_l1", 100, WATT]]),
    { grid: { power: "meter_grid_power_l1" } },
  ],
  [
    "a gateway whose inverters are devices",
    [...GATEWAY, ...behind("gateway", "roof_1", "roof_2", "roof_3")],
    { notes: ["gateway", "roof_1", "roof_2", "roof_3"], ...NO_PAGE },
  ],
  [
    "a meter that only says import, with its phases as devices",
    [...SUB, ...phasesOf("power", "pump")],
    { notes: ["part_1", "part_2", "part_3", "pump"], ...NO_PAGE },
  ],
  [
    "a charger behind a hub that knows its phases and their total",
    [
      ...METER,
      ...of(
        "charger",
        [
          ["power", 300, WATT],
          ["power_l1", 100, WATT],
          ["power_l2", 100, WATT],
          ["power_l3", 100, WATT],
        ],
        { via: "hub" },
      ),
    ],
    { grid: GRID, consumers: { charger: { power: "charger_power" } } },
  ],
];

/** The order of the registry says nothing about a home. */
describe.each([
  ["as they come", (entities: FixtureEntity[]) => entities],
  ["in the reverse order", (entities: FixtureEntity[]) => [...entities].reverse()],
])("a home with its devices %s", (_, ordered) => {
  const short = ({ power, energy }: EnergyItems["grid"]): EnergyItems["grid"] => ({
    ...(power && { power: power.replace("sensor.", "") }),
    ...(energy && { energy: energy.replace("sensor.", "") }),
  });

  it.each(HOMES)("has the right values with %s", (_name, entities, expected) => {
    const { fieldItems, layout } = discover(ordered(entities));
    const { grid, solar, price, nextPrice, consumers } = fieldItems.energy!;
    const { topics, ...values } = expected;
    expect({
      grid: short(grid),
      solar: solar.map(short),
      price: price?.replace("sensor.", ""),
      nextPrice: nextPrice?.replace("sensor.", ""),
      consumers: Object.fromEntries(consumers.map((item) => [item.thing.id, short(item)])),
      notes: fieldItems.notes.map(({ thing }) => thing.id).sort(),
    }).toEqual({ grid: {}, solar: [], consumers: {}, notes: [], ...values });
    if (topics) expect(layout.fieldTiles.map(({ topic }) => topic)).toEqual(topics);
  });

  it.each([
    ["switches", CHARGER],
    ["has no switch", PLAIN_CHARGER],
    ["counts the sun as well", SUN_CHARGER],
    ["tells everything as diagnostics", asDiagnostics(SUN_CHARGER)],
  ])("is no question because of a charger alone that %s", (_name, charger) => {
    const { layout, fieldItems } = discover(ordered(charger));
    expect(layout.fieldTiles).toEqual([]);
    expect(fieldItems.energy).toBeUndefined();
  });

  it("has the same meter and the same price where several could be it", () => {
    const meters = ["east", "west"].flatMap((name) => of(name, [["grid_power", 300, WATT]]));
    const prices = ["alpha", "beta"].flatMap((name) =>
      service(name, ["current_price", 0.3, PRICE], ["next_hour_price", 0.2, PRICE]),
    );
    expect(itemsIn(ordered([...meters, ...prices]))).toMatchObject({
      grid: { power: "sensor.east_grid_power" },
      price: "sensor.alpha_current_price",
      nextPrice: "sensor.alpha_next_hour_price",
    });
  });
});
