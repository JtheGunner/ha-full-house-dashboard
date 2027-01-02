import { describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../../test/fixture";
import { many, single } from "../../../test/homes/parts";
import { device, host, speedTest, type Value } from "../../../test/homes/topic-pages";
import type { TopicsConfig } from "../config";
import { buildHome } from "../home-model";
import { discoveryOf, type Discovery } from "./discovery";
import { hasEnergyPage, type EnergyItems } from "./energy-items";
import { placeOfField } from "../found/places";
import { fieldTileFor, fieldTilesOf, hasPage, type FieldTopic } from "./field-topics";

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

  it("takes the notes of energy from the list, and no others", () => {
    expect(notesIn([...NOW, ...AIR, ...FILMS])).toEqual(["prices", "air", "films"]);
    expect(notesIn([...NOW, ...METER, ...AIR, ...FILMS])).toEqual(["air", "films"]);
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
    ]);
    expect(itemsIn(meter).grid).toEqual({
      power: "sensor.meter_active_power",
      energy: "sensor.meter_total_energy_import",
    });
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
    const forecast = service(
      "forecast",
      ["power_production_now", 900, WATT],
      ["energy_production_tomorrow", 9, KWH],
    );
    expect(itemsIn(forecast)).toMatchObject({ solar: [], consumers: [] });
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

  it("is no battery, no service and no part of a meter", () => {
    const others = [
      ...of("store", [
        ["battery_power", 300, WATT],
        ["charge_power", 300, WATT],
      ]),
      ...service("contract", ["usage", 300, KWH]),
      ...of("branch", [["power", 100, WATT]], { via: "meter" }),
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
