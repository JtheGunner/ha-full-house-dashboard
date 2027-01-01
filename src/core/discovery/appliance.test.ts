import { describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../../test/fixture";
import { buildHome, type Room } from "../home-model";
import { discoveryOf } from "./discovery";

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
