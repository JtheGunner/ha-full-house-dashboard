import { describe, expect, it } from "vitest";
import type { FixtureEntity } from "../../../test/fixture";
import { light, many, single } from "../../../test/homes/parts";
import { device, type Value } from "../../../test/homes/topic-pages";
import { withState } from "../../../test/mount";
import { topicHass } from "../../../test/topics";
import { fixtureHass } from "../../../test/fixture";
import { buildHome } from "../home-model";
import type { FullHouseConfig, TopicsConfig } from "../config";
import { discoveryOf } from "../discovery/discovery";
import { hasPage } from "../discovery/field-topics";
import type { HomeAssistant } from "../types";
import { fieldNeeds, fieldSummary, watchedOfField } from "./field-summary";
import { noteLines } from "./notes";

const NOW = new Date("2026-03-12T17:00:00Z");
const KWH = { device_class: "energy", unit_of_measurement: "kWh" };
const WATT = { device_class: "power", unit_of_measurement: "W" };
const DUST = { device_class: "pm25", unit_of_measurement: "µg/m³" };
const WARNS = { device_class: "safety" };
const PRICE = { unit_of_measurement: "€/kWh" };

const service = (name: string, values: Value[], rest: Partial<FixtureEntity> = {}) =>
  device(name, `mystery_${name}`, values, { service: true, ...rest });
const PRICES = service("prices", [
  ["tomorrow_price", 0.4, PRICE],
  ["current_price", 0.28, PRICE],
]);
const AIR = service("air", [["pm25", 12, DUST]]);
const WARNING = service("storms", [["storm", "off", WARNS, "binary_sensor"]]);
const FILMS = service("films", [
  ["movie_requests", 900],
  ["tv_requests", 90],
  ["total_requests", 990],
  ["requests_pending", 3],
]);

const configOf = (topics?: TopicsConfig): FullHouseConfig => ({
  type: "custom:full-house",
  ...(topics && { topics }),
});
const discover = (hass: HomeAssistant, topics?: TopicsConfig) =>
  discoveryOf(hass, configOf(topics), buildHome(hass, configOf(topics)));
const lines = (entities: FixtureEntity[], topics?: TopicsConfig): string[] => {
  const hass = topicHass(entities);
  const { notes } = discover(hass, topics).fieldItems;
  return noteLines(hass, notes).map(({ name, text }) => `${name}: ${text}`);
};

describe("what is good to know", () => {
  it("needs somebody only for its warnings, while the tile says all of it", () => {
    const hass = topicHass([...WARNING, ...PRICES, ...AIR]);
    const { fieldItems } = discover(hass);
    const { needs, tile } = watchedOfField({ topic: "good_to_know", notes: fieldItems.notes });
    expect(needs).toEqual(["binary_sensor.storms_storm"]);
    expect(tile).toEqual(
      expect.arrayContaining([...needs, "sensor.prices_current_price", "sensor.air_pm25"]),
    );
  });

  it("lists energy, then the environment, then media, what counts first", () => {
    expect(lines([...FILMS, ...AIR, ...PRICES])).toEqual([
      "prices: 0.28 €/kWh",
      "air: 12 µg/m³",
      "films: 3",
    ]);
  });

  it("has no more than what the user left", () => {
    const all = [...PRICES, ...AIR, ...FILMS];
    expect(lines(all, { hide: ["energy"] })).toHaveLength(2);
    expect(lines(all, { fields: { environment: "leave_out" } })).toHaveLength(2);
    expect(lines(all, { sources: { mystery_films: "leave_out" } })).toHaveLength(2);
    expect(lines(AIR, { leave_out: [AIR[0]!.id] })).toEqual([]);
  });

  it("has what the user put there", () => {
    const tank = device("tank", "mystery_tank", [
      ["level", 70, { device_class: "volume_storage", unit_of_measurement: "L" }],
    ]);
    expect(lines(tank)).toEqual([]);
    expect(lines(tank, { sources: { tank: "energy" } })).toEqual(["tank: 70 L"]);
  });

  describe("of energy", () => {
    const meter = (name: string, key: string) => device(name, `mystery_${name}`, [[key, 5, KWH]]);
    const socket = (name: string): FixtureEntity[] => [
      ...device(name, "mystery_plugs", [["power", 4, WATT]]),
      { ...single("switch", name), device: name, platform: "mystery_plugs" },
    ];

    it("has the meters that stand in a room, which keeps them, but no sockets", () => {
      const all = [...meter("roof", "solar_energy"), ...socket("kettle")].map((entity) => ({
        ...entity,
        area: "kitchen",
      }));
      const hass = fixtureHass({ kitchen: "Kitchen" }, [light("lamp", "kitchen"), ...all]);
      const home = buildHome(hass, configOf());
      expect(home.rooms[0]!.readings).toContain("sensor.roof_solar_energy");
      expect(lines([light("lamp", "kitchen"), ...all])).toEqual(["roof: 5 kWh"]);
    });

    it("has what the sun gives, also where something of it can be switched", () => {
      const roof = [
        ...device("roof", "mystery_roof", [["solar_power", 900, WATT]]),
        { ...single("switch", "roof"), device: "roof", platform: "mystery_roof" },
      ];
      expect(lines(roof)).toEqual([expect.stringContaining("900 W")]);
    });

    it("stays a question where there are only sockets, which then have a page", () => {
      const sockets = many(3, (index) => socket(`plug_${index}`)).flat();
      const hass = topicHass(sockets);
      expect(discover(hass).fields.fields).toMatchObject([{ name: "energy", status: "open" }]);
      expect(lines(sockets)).toEqual([]);
      const shown = discover(hass, { fields: { energy: "show" } }).fieldItems;
      expect(shown.energy!.consumers).toHaveLength(3);
      expect(shown.notes).toEqual([]);
    });
  });

  it("asks about a sensor that may stand in a room, beside a service that cannot", () => {
    const sensor = device("box", "mystery_box", [["pm25", 9, DUST]]);
    const { fields, candidates } = discover(topicHass([...AIR, ...sensor])).fields;
    expect(fields).toMatchObject([{ status: "clear", sources: [{ id: "mystery_air" }] }]);
    expect(candidates).toMatchObject([{ id: "mystery_box" }]);
    expect(lines([...AIR, ...sensor])).toEqual(["air: 12 µg/m³"]);
  });

  it("leaves a speaker in its room, and lists music without one", () => {
    const music = { ...single("media_player", "music"), platform: "mystery_music", service: true };
    expect(lines([music])).toHaveLength(1);
    expect(lines([light("lamp", "kitchen"), { ...music, area: "kitchen" }])).toEqual([]);
  });
});

describe("a warning", () => {
  const needsOf = (hass: HomeAssistant): string[] =>
    fieldNeeds(hass, discover(hass).layout.fieldTiles[0]!).map(
      ({ name, text }) => `${name}: ${text}`,
    );

  it("needs the user only while it is active, and is no line then", () => {
    const hass = topicHass([...WARNING, ...AIR]);
    expect(needsOf(hass)).toEqual([]);
    const active = withState(hass, WARNING[0]!.id, "on");
    expect(needsOf(active)).toHaveLength(1);
    const { notes } = discover(active).fieldItems;
    expect(noteLines(active, notes).map(({ name }) => name)).toEqual(["air"]);
  });

  it("can be a number", () => {
    const levels = (level: number) => service("floods", [["warning_level", level]]);
    expect(needsOf(topicHass(levels(0)))).toEqual([]);
    expect(needsOf(topicHass(levels(2)))).toEqual(["floods: 2"]);
  });
});

describe("the tile", () => {
  const tileOf = (hass: HomeAssistant) => discover(hass).layout.fieldTiles[0]!;

  it("is there for a single service, which is not enough for a page", () => {
    const hass = topicHass(PRICES);
    expect(tileOf(hass).topic).toBe("good_to_know");
    expect(hasPage(tileOf(hass))).toBe(false);
    expect(hasPage(tileOf(topicHass([...PRICES, ...AIR, ...FILMS])))).toBe(true);
  });

  it("leads with the first value", () => {
    const hass = topicHass([...AIR, ...PRICES]);
    expect(fieldSummary(hass, tileOf(hass), NOW)).toEqual({
      figure: "0.28 €/kWh",
      line: "prices · air: 12 µg/m³",
      isQuiet: true,
    });
  });
});
