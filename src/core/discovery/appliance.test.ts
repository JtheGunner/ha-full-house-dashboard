import { describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../../test/fixture";
import { buildHome, type Room } from "../home-model";
import { trackedDevice } from "./appliance";
import { discoveryOf } from "./discovery";
import { hidesPlace } from "../topics/presence";

interface Kind {
  deviceClass?: string;
  unit?: string;
  options?: string[];
  category?: FixtureEntity["category"];
}

/** An entity of the one device in the room, with `id` also as the key of the integration. */
const part = (id: string, { deviceClass, unit, options, category }: Kind = {}): FixtureEntity => ({
  id: id.replace(".", ".device_"),
  key: id.split(".")[1]!,
  device: "device",
  area: "room",
  category,
  attributes: {
    ...(deviceClass && { device_class: deviceClass }),
    ...(unit && { unit_of_measurement: unit }),
    ...(options && { options }),
  },
});
const lamp: FixtureEntity = { id: "light.lamp", area: "room" };
const warm = (key: string): FixtureEntity =>
  part(`sensor.${key}`, { deviceClass: "temperature", unit: "°C" });
const battery = part("sensor.battery", {
  deviceClass: "battery",
  unit: "%",
  category: "diagnostic",
});

const roomWith = (...entities: FixtureEntity[]): Room =>
  buildHome(fixtureHass({ room: "Room" }, [lamp, ...entities]), { type: "" }).rooms[0]!;
/** What leads to the device in its room, without the domain's prefix for the device. */
const leads = (...entities: FixtureEntity[]): string[] =>
  (roomWith(...entities).readings ?? []).map((id) => id.replace(".device_", "."));

const STATE = part("sensor.machine_state", {
  deviceClass: "enum",
  options: ["off", "running", "paused", "finished"],
});

describe("an appliance in its room", () => {
  it("shows the state of a machine, and neither its switch nor its door", () => {
    const room = roomWith(
      STATE,
      part("sensor.remaining_time", { deviceClass: "duration", unit: "min" }),
      part("binary_sensor.door", { deviceClass: "door" }),
      part("switch.child_lock"),
    );
    expect(room.readings).toEqual(["sensor.device_machine_state"]);
    expect([room.openings, room.devices]).toEqual([[], []]);
  });

  it("takes no zone of a fridge for the heating or the air of the room", () => {
    const room = roomWith(
      part("climate.fridge"),
      part("climate.freezer"),
      warm("fridge_temperature"),
      warm("freezer_temperature"),
      part("switch.super_cooling"),
    );
    expect(room.climates).toEqual([]);
    expect(room.temperature).toBeUndefined();
    expect(room.devices).toEqual([]);
    expect(room.readings).toEqual(["sensor.device_fridge_temperature"]);
  });

  it("lists no zone of a fridge among the thermostats without a room", () => {
    const entities = [lamp, part("climate.fridge"), part("climate.freezer")];
    const without = entities.map((entity) => ({ ...entity, area: undefined }));
    const heating: FixtureEntity = { id: "climate.heating", device: "heating" };
    const hass = fixtureHass({ room: "Room" }, [...without, heating]);
    const config = { type: "" };
    const { unassigned } = discoveryOf(hass, config, buildHome(hass, config)).layout;
    expect(unassigned.entities).toEqual(["light.lamp", "climate.heating"]);
  });

  it("does not take the steam of a coffee machine for a boiler of the home", () =>
    expect(
      roomWith(part("water_heater.coffee_boiler"), part("water_heater.steam_boiler")).climates,
    ).toEqual(["water_heater.device_coffee_boiler"]));

  it.each<[string, string, FixtureEntity[]]>([
    [
      "a meat thermometer",
      "sensor.food_temperature",
      [warm("ambient_temperature"), warm("food_temperature"), battery],
    ],
    [
      "a kitchen scale",
      "sensor.weight",
      [
        part("sensor.flow", { deviceClass: "volume_flow_rate", unit: "mL/s" }),
        part("sensor.weight", { deviceClass: "weight", unit: "g" }),
        part("button.tare"),
      ],
    ],
    [
      "a sprinkler",
      "binary_sensor.watering",
      [part("button.stop_watering"), part("binary_sensor.watering", { deviceClass: "running" })],
    ],
    [
      "a tap with a clockwork",
      "sensor.remaining_open_time",
      [part("sensor.remaining_open_time", { deviceClass: "timestamp" }), battery],
    ],
    [
      "a feeder that says how much is left",
      "sensor.food_level",
      [part("sensor.food_level", { unit: "%" }), part("button.feed"), battery],
    ],
    [
      "a fountain",
      "sensor.water_level",
      [
        part("sensor.water_level", { unit: "%" }),
        part("sensor.filter_life_remaining", { unit: "%", category: "diagnostic" }),
        part("switch.indicator_light", { category: "config" }),
      ],
    ],
    [
      "a litter box",
      "sensor.status",
      [
        part("sensor.status", {
          deviceClass: "enum",
          options: ["ready", "cleaning", "cat_inside"],
        }),
        part("sensor.waste_drawer", { unit: "%" }),
        part("switch.night_light"),
      ],
    ],
    [
      "a feeder that says only when",
      "sensor.last_fed",
      [part("sensor.last_fed", { deviceClass: "timestamp" })],
    ],
    [
      "a feeder that weighs the animal",
      "sensor.food_level",
      [
        part("sensor.weight", { deviceClass: "weight", unit: "kg" }),
        part("sensor.food_level", { unit: "%" }),
        battery,
      ],
    ],
    ["a feeder with one button", "button.feed", [part("button.feed"), battery]],
  ])("is led by what says the most of %s", (_, expected, entities) =>
    expect(leads(...entities)).toEqual([expected]),
  );

  it("leaves a scale for people and a thermometer of the room alone", () => {
    const weight = part("sensor.weight", { deviceClass: "weight", unit: "kg" });
    expect(leads(weight, battery)).toEqual([]);
    expect(roomWith(warm("temperature")).temperature).toBe("sensor.device_temperature");
  });
});

describe("a vehicle", () => {
  const charge = part("sensor.battery_level", { deviceClass: "battery", unit: "%" });
  const fuel = part("sensor.fuel_level", { unit: "%" });
  const range = part("sensor.range", { deviceClass: "distance", unit: "km" });
  const odometer = part("sensor.odometer", { deviceClass: "distance", unit: "km" });
  const place = part("device_tracker.location", { category: "diagnostic" });
  const street = part("sensor.address");
  const REST = [
    odometer,
    part("climate.cabin"),
    part("cover.trunk", { deviceClass: "door" }),
    part("lock.doors"),
    part("binary_sensor.window", { deviceClass: "window" }),
    warm("outside"),
    place,
    street,
  ];

  it("is one card with its charge, its fuel and its range", () => {
    const entities = [range, ...REST, fuel, charge];
    const room = roomWith(...entities);
    const lead = "sensor.device_battery_level";
    expect(room).toMatchObject({ climates: [], covers: [], devices: [], openings: [] });
    expect([room.temperature, room.readings]).toEqual([undefined, [lead]]);
    const { readings } = buildHome(fixtureHass({ room: "Room" }, [lamp, ...entities]), {
      type: "",
    });
    expect(readings[lead]).toEqual([lead, "sensor.device_fuel_level", "sensor.device_range"]);
  });

  it.each<[string, FixtureEntity[], string]>([
    ["its odometer", [odometer, place, street], "sensor.device_odometer"],
    [
      "its lock",
      [part("sensor.vin"), part("lock.doors"), place, part("button.honk")],
      "lock.device_doors",
    ],
  ])("is led by %s where it tells no charge", (_, entities, lead) =>
    expect(roomWith(...entities).readings).toEqual([lead]),
  );

  it.each([undefined, "garage"])("without a room is one line, in the area %s", (area) => {
    const entities = [charge, range, ...REST].map((entity) => ({ ...entity, area }));
    const hass = fixtureHass({ room: "Room", garage: "Garage" }, [lamp, ...entities]);
    const config = { type: "" };
    const home = buildHome(hass, config);
    expect(discoveryOf(hass, config, home).layout.unassigned.entities).toEqual([
      "sensor.device_battery_level",
    ]);
    expect(home.readings["sensor.device_battery_level"]).toHaveLength(2);
  });

  it("stays one when the value that tells it is hidden", () => {
    const hass = fixtureHass({}, [{ ...odometer, hidden: true }, place, part("lock.doors")]);
    expect(trackedDevice(hass, place.id)?.kind).toBe("vehicle");
  });

  it("is never led by its address, also without a key", () => {
    const address = { ...street, key: undefined };
    expect(roomWith(place, address, part("cover.trunk"), part("climate.cabin")).readings).toEqual([
      "cover.device_trunk",
    ]);
  });

  it("knows what would give its place away", () => {
    const hass = fixtureHass({ room: "Room" }, [charge, ...REST]);
    expect(trackedDevice(hass, "sensor.device_battery_level")).toEqual({
      kind: "vehicle",
      controls: ["climate.device_cabin", "lock.device_doors"],
    });
    const nobody = { presence: { companions: [] } };
    expect(Object.keys(hass.entities).filter((id) => hidesPlace(hass, nobody, id))).toEqual([
      "device_tracker.device_location",
      "sensor.device_address",
    ]);
  });
});
