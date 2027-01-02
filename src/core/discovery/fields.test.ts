import { describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../../test/fixture";
import { detector, light, machine, many, reading, single, socket } from "../../../test/homes/parts";
import type { TopicsConfig } from "../config";
import { understand } from "./abilities";
import { findFields, type Fields, type Source } from "./fields";
import { takeInventory } from "./inventory";
import type { FieldName } from "./meanings";

function fieldsOf(entities: FixtureEntity[], shown: string[] = [], topics?: TopicsConfig): Fields {
  const inventory = takeInventory(fixtureHass({ bath: "Bath", kitchen: "Kitchen" }, entities));
  return findFields({ inventory, ...understand(inventory), shown: new Set(shown), topics });
}

const names = ({ fields }: Fields): string[] =>
  fields.map(({ name, status }) => `${name} ${status}`);

const fieldOf = (fields: Fields, name: FieldName) =>
  fields.fields.find((field) => field.name === name)!;

const meanings = ({ values }: Source): string[] => values.map(({ meaning }) => meaning);

/** A sensor of the device `device` that has only what is given. */
const sensor = (
  device: string,
  name: string,
  { deviceClass, unit, ...rest }: Partial<FixtureEntity> & { deviceClass?: string; unit?: string },
): FixtureEntity => ({
  id: `sensor.${device}_${name}`,
  device,
  attributes: { device_class: deviceClass, unit_of_measurement: unit },
  ...rest,
});

const keyed = (device: string, platform: string, ...keys: string[]): FixtureEntity[] =>
  keys.map((key) => sensor(device, key, { key, platform, service: true }));

const watch = (device = "watch"): FixtureEntity[] =>
  keyed(device, "mystery_watch", "steps", "distance", "resting_heart_rate").map((entity) =>
    entity.key === "distance"
      ? { ...entity, attributes: { device_class: "distance", unit_of_measurement: "km" } }
      : entity,
  );

const server = (device = "server"): FixtureEntity[] => [
  sensor(device, "size", { deviceClass: "data_size", unit: "GB", platform: "mystery_server" }),
  sensor(device, "cpu", { key: "cpu_load", unit: "%", platform: "mystery_server" }),
];

const meter = (device: string, platform = "mqtt"): FixtureEntity =>
  reading("power", device, undefined, { platform });

const pool = (device = "pool", platform = "mystery_pool"): FixtureEntity[] => [
  sensor(device, "ph", { deviceClass: "ph", platform }),
  sensor(device, "flow", { deviceClass: "volume_flow_rate", unit: "m³/h", platform }),
];

const air = (device: string, area?: string, platform = "mystery_air"): FixtureEntity =>
  sensor(device, "air", { deviceClass: "pm25", unit: "µg/m³", area, platform });

describe("findFields", () => {
  it("recognises an unknown watch", () => {
    const fields = fieldsOf(watch());
    expect(names(fields)).toEqual(["activity clear", "health clear"]);
    const activity = fieldOf(fields, "activity");
    const health = fieldOf(fields, "health");
    expect(activity.sources).toMatchObject([{ id: "watch", platform: "mystery_watch" }]);
    expect(meanings(activity.sources[0]!)).toEqual(["steps", "distance"]);
    expect(health.sources[0]!.values).toEqual([
      { meaning: "pulse", entities: ["sensor.watch_resting_heart_rate"] },
    ]);
    expect([activity.isPrivate, health.isPrivate]).toEqual([true, true]);
  });

  it("takes each watch for a person of its own", () => {
    const { sources } = fieldOf(fieldsOf([...watch("one"), ...watch("two")]), "activity");
    expect(sources.map(({ id }) => id)).toEqual(["one", "two"]);
  });

  it("recognises health without steps by two different values", () => {
    const scale = [
      ...keyed("scale", "mystery_scale", "body_fat"),
      sensor("scale", "weight", { deviceClass: "weight", unit: "kg", platform: "mystery_scale" }),
    ];
    expect(names(fieldsOf(scale))).toEqual(["health clear"]);
  });

  it("recognises an unknown server", () => {
    const fields = fieldsOf(server());
    expect(names(fields)).toEqual(["technology clear"]);
  });

  it("recognises a speed test without keys", () => {
    const platform = "mystery_speed";
    const fields = fieldsOf([
      sensor("speed", "down", { unit: "Mbit/s", platform }),
      sensor("speed", "ping", { unit: "ms", platform }),
    ]);
    expect(names(fields)).toEqual(["technology clear"]);
  });

  it("needs no anchor for a known integration", () => {
    const ping = (platform: string) =>
      fieldsOf([sensor("speed", "ping", { unit: "ms", platform })]);
    expect(names(ping("speedtestdotnet"))).toEqual(["technology clear"]);
    expect(names(ping("mystery_speed"))).toEqual([]);
    expect(names(fieldsOf([sensor("speed", "x", { platform: "speedtestdotnet" })]))).toEqual([]);
  });

  it("puts 45 projects into one source", () => {
    const fields = fieldsOf(
      many(45, (index) =>
        keyed(`project_${index}`, "mystery_code", "stars", "open_issues", "latest_release"),
      ),
    );
    expect(names(fields)).toEqual(["development clear"]);
    const { sources } = fieldOf(fields, "development");
    expect(sources).toHaveLength(1);
    expect(sources[0]!.id).toBe("mystery_code");
    expect(sources[0]!.things).toHaveLength(45);
  });

  it("recognises a tracker that only speaks of issues", () => {
    const fields = fieldsOf(
      many(2, (index) => [
        ...keyed(
          `board_${index}`,
          "mystery_tracker",
          "issues_open",
          "issues_total",
          "issues_resolved",
        ),
        {
          id: `todo.board_${index}`,
          device: `board_${index}`,
          platform: "mystery_tracker",
          service: true,
        },
      ]),
    );
    expect(names(fields)).toEqual(["development clear"]);
  });

  it("counts energy over the whole home", () => {
    const fields = fieldsOf([meter("one"), meter("two"), meter("three")]);
    expect(names(fields)).toEqual(["energy open"]);
    expect(fieldOf(fields, "energy").sources).toHaveLength(3);
  });

  it("counts the energy of a machine, but nothing else of it", () => {
    const router = { platform: "mystery_router", area: "bath" };
    const fields = fieldsOf([
      ...machine("washer", "miele", "bath"),
      sensor("washer", "rate", { deviceClass: "data_rate", unit: "MB/s", ...router }),
      sensor("washer", "size", { deviceClass: "data_size", unit: "GB", ...router }),
      sensor("washer", "water", { deviceClass: "water", unit: "L", area: "bath" }),
      reading("energy", "washer", "bath", { platform: "miele" }),
      meter("one"),
      meter("two"),
    ]);
    expect(names(fields)).toEqual(["energy open"]);
    expect(fieldOf(fields, "energy").sources.map(({ id }) => id)).toEqual(["miele", "one", "two"]);
    expect(fields.candidates).toEqual([]);
  });

  it("takes one meter of the house", () => {
    const grid = { key: "grid_import", deviceClass: "energy", unit: "kWh" };
    expect(names(fieldsOf([sensor("meter", "in", grid)]))).toEqual(["energy clear"]);
  });

  it("counts only devices, but lists what has none", () => {
    const helper = (name: string): FixtureEntity => ({
      ...sensor("", name, { deviceClass: "energy", unit: "kWh", platform: "utility_meter" }),
      device: undefined,
    });
    const helpers = [helper("daily"), helper("monthly")];
    expect(names(fieldsOf([meter("one"), ...helpers]))).toEqual([]);
    const fields = fieldsOf([meter("one"), meter("two"), meter("three"), ...helpers]);
    expect(fieldOf(fields, "energy").sources).toHaveLength(5);
    const grid = { ...helper("grid"), key: "grid_import" };
    expect(names(fieldsOf([grid]))).toEqual(["energy clear"]);
  });

  it("does not count what only detects power", () => {
    const detected = ["one", "two", "three"].map((name) => detector("power", name));
    expect(names(fieldsOf(detected))).toEqual([]);
    expect(names(fieldsOf([{ ...detected[0]!, key: "grid_power" }]))).toEqual([]);
  });

  it("does not take a socket for the meter of the house", () => {
    const platform = "mystery_energy";
    const counter = (device: string) =>
      sensor(device, "in", {
        key: "total_energy_import_kwh",
        deviceClass: "energy",
        unit: "kWh",
        platform,
      });
    const plug = [counter("plug"), single("switch", "plug", undefined, { platform })];
    expect(names(fieldsOf(plug))).toEqual([]);
    expect(names(fieldsOf([...plug, meter("one"), meter("two")]))).toEqual(["energy open"]);
    const setting = single("switch", "p1", undefined, { platform, category: "config" });
    expect(names(fieldsOf([counter("p1"), setting]))).toEqual(["energy clear"]);
  });

  it("recognises what a service plays", () => {
    const player = (service: boolean) =>
      fieldsOf([
        single("media_player", "music", undefined, { platform: "mystery_music", service }),
      ]);
    expect(names(player(true))).toEqual(["media clear"]);
    expect(names(player(false))).toEqual([]);
  });

  it("recognises the air outside, unless the weather already tells it", () => {
    const outside = air("station");
    const weather = single("weather", "town", undefined, { platform: "mystery_air" });
    expect(names(fieldsOf([outside]))).toEqual(["environment open"]);
    expect(names(fieldsOf([outside, weather]))).toEqual([]);
    expect(names(fieldsOf([outside, { ...weather, platform: "other" }]))).toEqual([
      "environment open",
    ]);
  });

  it("asks each device of a carrier for the weather", () => {
    const outside = air("station", undefined, "mqtt");
    const weather = (device: string) =>
      single("weather", "town", undefined, { device, platform: "mqtt" });
    expect(names(fieldsOf([outside, weather("other")]))).toEqual(["environment open"]);
    expect(names(fieldsOf([outside, weather("station")]))).toEqual([]);
  });

  it("is silent about an integration that also measures inside", () => {
    expect(names(fieldsOf([air("station"), air("sensor", "kitchen")]))).toEqual([]);
  });

  it.each(["fan", "humidifier", "climate"])("takes no air from a device with a %s", (domain) => {
    const purifier = (area?: string, platform = "mystery_air") => [
      air("purifier", area, platform),
      single(domain, "purifier", area, { platform }),
    ];
    expect(names(fieldsOf(purifier()))).toEqual([]);
    expect(names(fieldsOf([...purifier(), air("station")]))).toEqual([]);
    expect(names(fieldsOf([...purifier("kitchen"), air("monitor")]))).toEqual([]);
    const carried = fieldsOf([...purifier(undefined, "mqtt"), air("station", undefined, "mqtt")]);
    expect(fieldOf(carried, "environment").sources.map(({ id }) => id)).toEqual(["station"]);
  });

  it("gives a source that fits two fields to the one that says more", () => {
    const platform = "mystery_server";
    const power = reading("power", "server", undefined, { platform });
    const others = [meter("one"), meter("two")];
    const fields = fieldsOf([...server(), power, ...others]);
    expect(names(fields)).toEqual(["technology clear", "energy open"]);
    expect(meanings(fieldOf(fields, "technology").sources[0]!)).toEqual(["storage", "load"]);
    expect(fieldOf(fields, "energy").sources.map(({ id }) => id)).toEqual(["one", "two"]);
  });

  it("gives a source to the first of two fields that say the same amount", () => {
    const platform = "mystery_server";
    const fields = fieldsOf([
      ...server(),
      ...["power", "energy"].map((name) => reading(name, "server", undefined, { platform })),
      meter("one"),
      meter("two"),
    ]);
    expect(names(fields)).toEqual(["technology clear", "energy open"]);
    expect(fieldOf(fields, "energy").sources.map(({ id }) => id)).toEqual(["one", "two"]);
  });

  it("names the faults of a source, also the diagnostic ones", () => {
    const problem = detector("problem", "server");
    const fields = fieldsOf([
      ...server(),
      { ...problem, platform: "mystery_server", category: "diagnostic" },
    ]);
    const [source] = fieldOf(fields, "technology").sources;
    expect(source!.faults).toEqual(["binary_sensor.server"]);
    expect(meanings(source!)).toEqual(["storage", "load", "fault"]);
  });

  it("names only the faults that the source itself tells", () => {
    const fault = (name: string, platform: string): FixtureEntity => ({
      ...detector("problem", name),
      device: "server",
      platform,
    });
    const fields = fieldsOf([
      ...server(),
      fault("own", "mystery_server"),
      fault("foreign", "mystery_router"),
    ]);
    const [source] = fieldOf(fields, "technology").sources;
    expect(source!.faults).toEqual(["binary_sensor.own"]);
  });

  it("offers a pool without a field", () => {
    const { fields, candidates } = fieldsOf(pool());
    expect(fields).toEqual([]);
    expect(candidates).toMatchObject([{ id: "pool", platform: "mystery_pool" }]);
    expect(meanings(candidates[0]!)).toEqual(["ph", "volume_flow_rate"]);
  });

  it("offers a pool although one of its values sounds like health", () => {
    const oxygen = sensor("pool", "o2", { key: "dissolved_oxygen", platform: "mystery_pool" });
    const { fields, candidates } = fieldsOf([...pool(), oxygen]);
    expect(fields).toEqual([]);
    expect(candidates).toHaveLength(1);
  });

  it("offers a pool that also measures its power", () => {
    const power = meter("pool", "mystery_pool");
    const { fields, candidates } = fieldsOf([
      ...pool(),
      power,
      ...["one", "two", "three"].map((name) => meter(name)),
    ]);
    expect(fields.map(({ name }) => name)).toEqual(["energy"]);
    expect(candidates.map(({ id }) => id)).toEqual(["pool"]);
  });

  it("does not offer a plug that reports its cost", () => {
    const cost = (name: string) => sensor(name, "cost", { deviceClass: "monetary", unit: "EUR" });
    const plug = (name: string) => [...socket(name), cost(name)];
    const pressure = sensor("one", "pressure", { deviceClass: "pressure", unit: "bar" });
    expect(fieldsOf(plug("one"))).toMatchObject({ fields: [], candidates: [] });
    expect(fieldsOf([...plug("one"), pressure]).candidates).toEqual([]);
    const recognised = fieldsOf(["one", "two", "three"].flatMap(plug));
    expect(names(recognised)).toEqual(["energy open"]);
    expect(recognised.candidates).toEqual([]);
    expect(fieldsOf([cost("bill")]).candidates).toHaveLength(1);
  });

  it("does not offer a meter of the house or a heat pump", () => {
    const of = (device: string, name: string, deviceClass: string, key?: string) =>
      sensor(device, name, {
        deviceClass,
        key,
        unit: deviceClass === "energy" ? "kWh" : undefined,
        platform: "esphome",
      });
    const house = fieldsOf([
      of("meter", "power", "power"),
      of("meter", "in", "energy", "grid_import"),
      of("meter", "gas", "gas"),
      of("meter", "water", "water"),
    ]);
    expect(names(house)).toEqual(["energy clear"]);
    expect(house.candidates).toEqual([]);
    const pump = [
      of("pump", "power", "power"),
      of("pump", "in", "pressure"),
      of("pump", "out", "pressure"),
    ];
    expect(fieldsOf(pump).candidates).toEqual([]);
  });

  it("splits carriers by device", () => {
    const ph = (device: string) => sensor(device, "ph", { deviceClass: "ph", platform: "mqtt" });
    expect(fieldsOf([ph("one"), ph("two")]).candidates.map(({ id }) => id)).toEqual(["one", "two"]);
  });

  it("offers what says the most first", () => {
    const tank = sensor("tank", "level", { deviceClass: "volume_storage", unit: "L" });
    expect(fieldsOf([tank, ...pool()]).candidates.map(({ id }) => id)).toEqual(["pool", "tank"]);
  });

  it("offers a pressure only beside another value", () => {
    const pressure = (name: string) =>
      sensor("boiler", name, { deviceClass: "pressure", unit: "bar" });
    expect(fieldsOf([pressure("in")]).candidates).toEqual([]);
    const [boiler] = fieldsOf([pressure("in"), pressure("out")]).candidates;
    expect(boiler!.values).toEqual([
      { meaning: "pressure", entities: ["sensor.boiler_in", "sensor.boiler_out"] },
    ]);
  });

  it.each<[string, FixtureEntity[]]>([
    ["a service", pool().map((entity) => ({ ...entity, service: true }))],
    ["diagnostics", pool().map((entity) => ({ ...entity, category: "diagnostic" }))],
    ["a valve", [single("valve", "tap", undefined, { attributes: { device_class: "water" } })]],
  ])("does not offer %s", (_, entities) => {
    expect(fieldsOf(entities).candidates).toEqual([]);
  });

  it.each<[string, FixtureEntity[]]>([
    ["a car with a distance", [sensor("car", "range", { deviceClass: "distance", unit: "km" })]],
    ["a kitchen scale", [sensor("scale", "weight", { deviceClass: "weight", unit: "g" })]],
    ["a luggage scale", [sensor("scale", "weight", { deviceClass: "weight", unit: "kg" })]],
    [
      "the traffic of a washer",
      [
        ...machine("washer", "miele", "bath"),
        sensor("washer", "rate", { deviceClass: "data_rate", unit: "MB/s", area: "bath" }),
      ],
    ],
    ["the size of a backup", [sensor("copy", "size", { deviceClass: "data_size", unit: "GB" })]],
    ["the issues of a printer", keyed("printer", "mystery_printer", "issues")],
    ["one socket", [meter("socket")]],
    ["the energy of a fridge", [reading("energy", "fridge", "kitchen")]],
    [
      "44 nameless sensors",
      many(44, (index) => sensor("club", `${index}`, { platform: "mystery_club" })),
    ],
    [
      "a browser",
      ["media_player", "light"].map((domain) =>
        single(domain, "browser", undefined, { platform: "browser_mod" }),
      ),
    ],
    ["the air of a room", [light("lamp", "kitchen"), air("sensor", "kitchen")]],
  ])("is not fooled by %s", (_, entities) => {
    const { fields, candidates } = fieldsOf(entities);
    expect(fields).toEqual([]);
    expect(candidates).toEqual([]);
  });

  describe("of a service", () => {
    const told = (
      ...values: (Partial<FixtureEntity> & { deviceClass?: string; unit?: string })[]
    ) =>
      fieldsOf([
        light("lamp", "kitchen"),
        ...values.map((value, index) =>
          sensor("club", `${index}`, {
            platform: "mystery_club",
            service: true,
            // Whoever set it up chose some room.
            area: "kitchen",
            ...value,
          }),
        ),
      ]);

    it.each<[string, string, Parameters<typeof told>]>([
      ["a price", "energy", [{ key: "price", unit: "EUR/kWh" }]],
      ["a forecast", "energy", [{ key: "today", deviceClass: "energy", unit: "kWh" }]],
      ["the water of a contract", "energy", [{ key: "usage", deviceClass: "water", unit: "L" }]],
      [
        "a contract that tells all of it as diagnostics",
        "energy",
        [{ key: "usage", deviceClass: "water", unit: "L", category: "diagnostic" }],
      ],
      ["the air outside", "environment", [{ key: "air_quality", deviceClass: "enum" }]],
      ["the sun", "environment", [{ key: "uv_index" }]],
      [
        "the level of a river",
        "environment",
        [{ key: "water_level", deviceClass: "distance", unit: "cm" }],
      ],
      [
        "a warning",
        "environment",
        [{ id: "binary_sensor.warning", key: "warning", deviceClass: "safety" }].map(
          ({ deviceClass, ...rest }) => ({ ...rest, attributes: { device_class: deviceClass } }),
        ),
      ],
      [
        "a weather station",
        "environment",
        [
          { key: "air", deviceClass: "temperature", unit: "°C" },
          { key: "wind", deviceClass: "wind_speed", unit: "km/h" },
        ],
      ],
      [
        "wishes for films",
        "media",
        [{ key: "movie_requests" }, { key: "tv_requests" }, { key: "open_issues" }],
      ],
    ])("is %s", (_, field, values) => {
      expect(names(told(...values))).toEqual([`${field} clear`]);
    });

    it("leaves a temperature alone, and carbon is no price", () => {
      expect(names(told({ key: "flow", deviceClass: "temperature", unit: "°C" }))).toEqual([]);
      expect(names(told({ key: "intensity", unit: "gCO2eq/kWh" }))).toEqual(["environment clear"]);
    });

    it("knows software that is built by its last build", () => {
      const builds = [{ key: "latest_build_status" }, { key: "latest_build_id" }];
      expect(names(told(...builds))).toEqual(["development clear"]);
    });

    it("says the same of a device in a room only where that can mean nothing else", () => {
      const own = { service: false };
      expect(names(told({ key: "usage", deviceClass: "water", unit: "L", ...own }))).toEqual([]);
      expect(names(told({ key: "air_quality", deviceClass: "enum", ...own }))).toEqual([]);
    });
  });

  it("is new only with what is not shown elsewhere", () => {
    const player = single("media_player", "music", undefined, {
      platform: "mystery_music",
      service: true,
    });
    expect(fieldOf(fieldsOf([player]), "media").isNew).toBe(true);
    expect(fieldOf(fieldsOf([player], [player.id]), "media").isNew).toBe(false);
  });

  it("judges by value whether energy is new", () => {
    const sockets = ["one", "two", "three"].flatMap((name) => socket(name, "kitchen"));
    const isNew = (...shown: string[]) => fieldOf(fieldsOf(sockets, shown), "energy").isNew;
    expect(isNew("switch.one", "switch.two", "switch.three")).toBe(true);
    expect(isNew("sensor.one_power")).toBe(true);
    expect(isNew("sensor.one_power", "sensor.one_energy")).toBe(false);
  });

  it("finds no news in energy that only another field has", () => {
    const servers = many(3, (index) => [
      ...server(`server_${index}`),
      meter(`server_${index}`, "mystery_server"),
    ]);
    const fields = fieldsOf([...servers, meter("socket")], ["sensor.socket_power"]);
    expect(fieldOf(fields, "energy")).toMatchObject({ isNew: false, sources: [{ id: "socket" }] });
  });
});

describe("the choices of the user", () => {
  const chosen = (entities: FixtureEntity[], topics: TopicsConfig): Fields =>
    fieldsOf(entities, [], topics);
  const code = (platform: string) =>
    keyed(`${platform}_project`, platform, "stars", "open_issues", "latest_release");
  const football = many(44, (index) => sensor("club", `${index}`, { platform: "football" }));
  const ids = (sources: Source[] = []): string[] => sources.map(({ id }) => id);

  it("accept a field or leave it out", () => {
    const both = [...watch(), ...server()];
    const fields = chosen(both, { fields: { health: "show", activity: "leave_out" } });
    expect(names(fields)).toEqual(["activity left_out", "health accepted", "technology clear"]);
    expect(fieldOf(fields, "activity")).toMatchObject({
      sources: [{ id: "watch" }],
    });
    expect(names(chosen(both, { fields: { technology: "show" } }))).toContain(
      "technology accepted",
    );
  });

  it("make no field without a source", () => {
    expect(chosen([], { fields: { energy: "show", media: "leave_out" } }).fields).toEqual([]);
  });

  it("take a new integration into an accepted field", () => {
    const topics: TopicsConfig = { fields: { development: "show" } };
    const fields = chosen([...code("github"), ...code("gitlab")], topics);
    expect(names(fields)).toEqual(["development accepted"]);
    expect(ids(fieldOf(fields, "development").sources)).toEqual(["github", "gitlab"]);
  });

  it("leave one of two sources out", () => {
    const fields = chosen([...code("github"), ...code("gitlab")], {
      sources: { github: "leave_out" },
    });
    expect(names(fields)).toEqual(["development clear"]);
    expect(ids(fieldOf(fields, "development").sources)).toEqual(["gitlab"]);
    expect(fields.leftOut).toMatchObject([
      { id: "github", platform: "github", isByHand: true, things: [{ id: "github_project" }] },
    ]);
    expect(meanings(fields.leftOut[0]!)).toEqual(["popularity", "tickets", "releases"]);
  });

  it("keep the energy of the home when one of three meters is left out", () => {
    const meters = [meter("one"), meter("two"), meter("three")];
    const fields = chosen(meters, { sources: { one: "leave_out" } });
    expect(ids(fieldOf(fields, "energy").sources)).toEqual(["two", "three"]);
    expect(ids(fields.leftOut)).toEqual(["one"]);
  });

  it("leave a device out of all its fields", () => {
    const fields = chosen([...watch("one"), ...watch("two")], { sources: { one: "leave_out" } });
    expect(fields.fields.map(({ sources }) => ids(sources))).toEqual([["two"], ["two"]]);
    expect(ids(fields.leftOut)).toEqual(["one"]);
  });

  it("leave a candidate out", () => {
    const fields = chosen(pool(), { sources: { pool: "leave_out" } });
    expect(fields).toMatchObject({ fields: [], candidates: [], leftOut: [{ id: "pool" }] });
    expect(meanings(fields.leftOut[0]!)).toEqual(["ph", "volume_flow_rate"]);
  });

  it("put a candidate into a field", () => {
    const fields = chosen(pool(), { sources: { pool: "environment" } });
    expect(names(fields)).toEqual(["environment accepted"]);
    expect(fields).toMatchObject({ candidates: [], leftOut: [] });
  });

  it("make a source of what says nothing", () => {
    const fields = chosen(football, { sources: { football: "media" } });
    expect(names(fields)).toEqual(["media accepted"]);
    const [source] = fieldOf(fields, "media").sources;
    expect(source).toMatchObject({ id: "football", platform: "football", isByHand: true });
    expect(source!.values).toEqual([{ meaning: "other", entities: football.map(({ id }) => id) }]);
  });

  it("keep a field clear that is so by itself", () => {
    const sources = { football: "technology" } as const;
    const fields = chosen([...server(), ...football], { sources });
    expect(names(fields)).toEqual(["technology clear"]);
    const found = fieldOf(fields, "technology").sources;
    expect(found.map(({ id, isByHand }) => [id, isByHand])).toEqual([
      ["mystery_server", false],
      ["football", true],
    ]);
    expect(names(chosen(football, { sources, fields: { technology: "show" } }))).toEqual([
      "technology accepted",
    ]);
  });

  it("take a whole integration as one source, also what would be activity and health", () => {
    const watches = [...watch("one"), ...watch("two")];
    const fields = chosen(watches, { sources: { mystery_watch: "health" } });
    expect(names(fields)).toEqual(["health clear"]);
    const { sources } = fieldOf(fields, "health");
    expect(ids(sources)).toEqual(["mystery_watch"]);
    expect(sources[0]!.things).toHaveLength(2);
    expect(meanings(sources[0]!)).toEqual(["other", "pulse"]);
  });

  it("believe the choice for a device more than that for its integration", () => {
    const sources = { mystery_watch: "leave_out", two: "health" } as const;
    const fields = chosen([...watch("one"), ...watch("two")], { sources });
    expect(names(fields)).toEqual(["health clear"]);
    expect(ids(fieldOf(fields, "health").sources)).toEqual(["two"]);
    expect(fields.leftOut).toMatchObject([{ id: "mystery_watch", things: [{ id: "one" }] }]);
  });

  it("believe the choice for a source more than that for its field", () => {
    const fields = chosen([...code("github"), ...code("gitlab")], {
      fields: { development: "leave_out" },
      sources: { github: "development" },
    });
    expect(names(fields)).toEqual(["development accepted"]);
    expect(ids(fieldOf(fields, "development").sources)).toEqual(["github"]);
  });

  it("accept a clear field that was left out, once a source is put into it", () => {
    const topics: TopicsConfig = {
      fields: { technology: "leave_out" },
      sources: { football: "technology" },
    };
    const fields = chosen([...server(), ...football], topics);
    expect(names(fields)).toEqual(["technology accepted"]);
    expect(ids(fieldOf(fields, "technology").sources)).toEqual(["football"]);
  });

  it("name an entity without a device by its id", () => {
    const helper = {
      ...sensor("", "tank", { deviceClass: "volume", unit: "L" }),
      device: undefined,
    };
    const fields = chosen([helper], { sources: { [helper.id]: "environment" } });
    expect(ids(fieldOf(fields, "environment").sources)).toEqual([helper.id]);
  });

  it("win over what is known about an integration", () => {
    const entities = [sensor("copy", "size", { deviceClass: "data_size", platform: "backup" })];
    expect(names(chosen(entities, { sources: { backup: "technology" } }))).toEqual([
      "technology clear",
    ]);
  });

  it("take no settings, but name the faults among them", () => {
    const entities: FixtureEntity[] = [
      ...football.slice(0, 1),
      sensor("club", "setting", { platform: "football", category: "config" }),
      { ...detector("problem", "club"), platform: "football", category: "diagnostic" },
    ];
    const { fields } = chosen(entities, { sources: { football: "media" } });
    expect(fields[0]!.sources[0]).toMatchObject({
      values: [{ meaning: "other", entities: [football[0]!.id] }],
      faults: ["binary_sensor.club"],
    });
  });

  it("change nothing when what they name is gone", () => {
    const entities = [...watch(), ...pool(), ...code("github")];
    expect(chosen(entities, { sources: { gone: "energy", lost: "leave_out" } })).toEqual(
      fieldsOf(entities),
    );
  });

  it("find nothing for an integration with the name of a method", () => {
    const entities = code("constructor");
    expect(names(chosen(entities, { sources: {}, fields: {} }))).toEqual(["development clear"]);
  });
});

describe("many devices of one integration", () => {
  const tank = (name: string, platform = "mystery_tanks"): FixtureEntity =>
    sensor(name, "level", { deviceClass: "volume_storage", unit: "L", platform });
  const TWO = [tank("one"), tank("two")];
  const offered = (entities: FixtureEntity[], topics?: TopicsConfig): string[] =>
    fieldsOf(entities, [], topics).candidates.map(({ id }) => id);

  it("are one candidate, with everything they measure", () => {
    const flow = sensor("two", "flow", {
      deviceClass: "volume_flow_rate",
      platform: "mystery_tanks",
    });
    const { candidates } = fieldsOf([...TWO, flow, tank("other", "mystery_other")]);
    expect(candidates).toMatchObject([
      { id: "mystery_tanks", platform: "mystery_tanks", isByHand: false, isPrivate: false },
      { id: "other" },
    ]);
    expect(candidates[0]!.things.map(({ id }) => id)).toEqual(["one", "two"]);
    expect(candidates[0]!.values).toEqual([
      { meaning: "volume_storage", entities: ["sensor.one_level", "sensor.two_level"] },
      { meaning: "volume_flow_rate", entities: ["sensor.two_flow"] },
    ]);
  });

  it("are private as soon as one of them is", () => {
    const pressure = ["blood_pressure_systolic", "blood_pressure_diastolic"].map((key) =>
      sensor("cuff", key, { key, deviceClass: "pressure", platform: "mystery_tanks" }),
    );
    expect(fieldsOf([...TWO, ...pressure]).candidates).toMatchObject([
      { id: "mystery_tanks", isPrivate: true },
    ]);
  });

  it("stay apart when the integration only carries them", () => {
    expect(offered([tank("one", "mqtt"), tank("two", "mqtt")])).toEqual(["one", "two"]);
  });

  it("are the device itself while there is only one", () => {
    expect(offered([tank("one")])).toEqual(["one"]);
  });

  const shared = { platform: "mystery_tanks" };
  it.each<[string, FixtureEntity[]]>([
    ["energy", many(3, (index) => meter(`meter_${index}`, "mystery_tanks"))],
    ["another field", server("box").map((entity) => ({ ...entity, ...shared }))],
    ["a machine", machine("washer", "miele", "bath").map((entity) => ({ ...entity, ...shared }))],
    [
      "a question",
      [
        {
          ...single("sensor", "steamer", undefined, shared),
          attributes: { device_class: "enum", options: ["idle", "running", "done"] },
        },
      ],
    ],
    ["a socket", socket("plug").map((entity) => ({ ...entity, ...shared }))],
    ["a lamp", [{ ...light("lamp", "kitchen"), ...shared }]],
    [
      "a value of another device",
      [
        ...pool("mixed", "mystery_pool"),
        {
          ...tank("mixed"),
          id: "sensor.mixed_level",
        },
      ],
    ],
  ])("stay apart beside %s of the same integration", (_, others) => {
    const ids = offered([...TWO, ...others]);
    expect(ids).toEqual(expect.arrayContaining(["one", "two"]));
    expect(ids).not.toContain("mystery_tanks");
  });

  it("stay together beside values and settings that say nothing", () => {
    const hub = [
      sensor("hub", "state", shared),
      { ...single("switch", "hub", undefined, shared), category: "config" as const },
    ];
    expect(offered([...TWO, ...hub])).toEqual(["mystery_tanks"]);
  });

  it("leave out of the group what was decided about one of them", () => {
    const entities = [...TWO, tank("three")];
    for (const choice of ["environment", "leave_out"] as const)
      expect(offered(entities, { sources: { one: choice } })).toEqual(["mystery_tanks"]);
    expect(offered(TWO, { sources: { one: "environment" } })).toEqual(["two"]);
    const fields = fieldsOf(entities, [], {
      sources: { one: "environment", mystery_tanks: "leave_out" },
    });
    expect(fields.candidates).toEqual([]);
    expect(fields.leftOut).toMatchObject([
      { id: "mystery_tanks", things: [{ id: "two" }, { id: "three" }] },
    ]);
    expect(fieldOf(fields, "environment").sources).toMatchObject([{ id: "one" }]);
  });

  it("are not asked about again after one answer, also not for a new one", () => {
    const sources = { mystery_tanks: "leave_out" } as const;
    expect(offered([...TWO, tank("new")], { sources })).toEqual([]);
    expect(offered([...TWO, tank("new")])).toEqual(["mystery_tanks"]);
  });
});

describe("what is private", () => {
  const PRIVATE = { isPrivate: true };
  const PUBLIC = { isPrivate: false };

  it("is what a watch tells", () => {
    const fields = fieldsOf([...watch(), ...server()]);
    expect(fieldOf(fields, "activity").sources).toMatchObject([PRIVATE]);
    expect(fieldOf(fields, "health").sources).toMatchObject([PRIVATE]);
    expect(fieldOf(fields, "technology").sources).toMatchObject([PUBLIC]);
  });

  it("stays so when the watch is left out", () => {
    const sources = { watch: "leave_out", mystery_server: "leave_out" } as const;
    const { leftOut } = fieldsOf([...watch(), ...server()], [], { sources });
    expect(leftOut).toMatchObject([
      { id: "watch", ...PRIVATE },
      { id: "mystery_server", ...PUBLIC },
    ]);
  });

  it.each([
    ["health", true, true],
    ["technology", true, false],
    ["activity", true, true],
  ] as const)("depends on what is put into %s", (choice, isWatchPrivate, isPoolPrivate) => {
    const sources = { watch: choice, pool: choice };
    const fields = fieldsOf([...watch(), ...pool()], [], { sources });
    expect(fieldOf(fields, choice).sources.map(({ isPrivate }) => isPrivate)).toEqual([
      isWatchPrivate,
      isPoolPrivate,
    ]);
  });

  it("is a blood pressure that is only offered", () => {
    const value = (key: string) =>
      sensor("cuff", key, { key, deviceClass: "pressure", unit: "mmHg" });
    const { candidates } = fieldsOf([
      value("blood_pressure_systolic"),
      value("blood_pressure_diastolic"),
      ...pool(),
    ]);
    expect(candidates.map(({ id, isPrivate }) => [id, isPrivate])).toEqual([
      ["pool", false],
      ["cuff", true],
    ]);
  });

  describe("with states of health only", () => {
    const state = (device: string, platform: string, key = "sleep"): FixtureEntity => ({
      id: `binary_sensor.${device}_${key}`,
      device,
      key,
      platform,
    });
    const privateIds = ({ privateThings }: Fields): string[] => [...privateThings];

    it("is the device, without a value for the field", () => {
      const fields = fieldsOf([
        state("band", "mystery_band"),
        state("band", "mystery_band", "heart_rate_alarm"),
        ...server(),
      ]);
      expect(names(fields)).toEqual(["technology clear"]);
      expect(privateIds(fields)).toEqual(["band"]);
    });

    it("is no device that only sleeps", () => {
      const fields = fieldsOf([...server("box"), state("box", "mystery_other")]);
      expect(fieldOf(fields, "technology").sources).toMatchObject([PUBLIC]);
      expect(privateIds(fields)).toEqual([]);
    });

    it("is every source of the device", () => {
      const entities = [
        ...server("box"),
        state("box", "mystery_other", "heart_rate_alarm"),
        ...pool(),
        state("pool", "mystery_other", "heart_rate_alarm"),
        sensor("band", "steps", { key: "steps", platform: "mystery_band" }),
        state("band", "mystery_band"),
      ];
      const fields = fieldsOf(entities);
      expect(fieldOf(fields, "technology").sources).toMatchObject([PRIVATE]);
      expect(fields.candidates).toMatchObject([{ id: "pool", ...PRIVATE }]);
      expect(fieldOf(fields, "activity").sources).toMatchObject([PRIVATE]);
      const sources = { mystery_server: "leave_out", band: "activity" } as const;
      const chosen = fieldsOf(entities, [], { sources });
      expect(chosen.leftOut).toMatchObject([PRIVATE]);
      expect(fieldOf(chosen, "activity").sources).toMatchObject([PRIVATE]);
    });
  });
});
