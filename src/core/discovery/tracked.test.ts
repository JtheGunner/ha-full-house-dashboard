import { describe, expect, it } from "vitest";
import { tellsPlace, trackedKindOf, withWords } from "./tracked";

/** A device whose entities are written as `domain.key class unit`. */
const device = (...entities: string[]) =>
  entities.map((entity) => {
    const [id = "", deviceClass = "", unit = ""] = entity.split(" ");
    const [domain = "", key = ""] = id.split(".");
    return { id, domain, key, deviceClass, unit };
  });
const RANGE = "sensor.electric_range distance km";

describe("trackedKindOf", () => {
  it.each<[string, string[]]>([
    ["its odometer", ["sensor.odometer distance km"]],
    ["its range and its tyres", [RANGE, "sensor.tire_pressure_front_left pressure bar"]],
    ["its boot and its tracker", ["binary_sensor.boot opening", "device_tracker.car"]],
    [
      "its doors and its bonnet",
      ["front_left", "front_right", "rear_left"]
        .map((key) => `binary_sensor.door_${key} door`)
        .concat("binary_sensor.bonnet opening"),
    ],
  ])("knows a vehicle by %s", (_, entities) =>
    expect(trackedKindOf(device(...entities))).toBe("vehicle"),
  );

  it.each<[string, string[]]>([
    ["its key", ["device_tracker.pet"]],
    ["the buzzer of its collar", ["switch.tracker_buzzer", "sensor.battery battery %"]],
  ])("knows the tracker of an animal by %s", (_, entities) =>
    expect(trackedKindOf(device(...entities))).toBe("animal"),
  );

  it.each<[string, string[]]>([
    ["a phone", ["device_tracker.phone", "sensor.battery_level battery %", "sensor.steps"]],
    [
      "a charger",
      ["sensor.vehicle_range distance km", "sensor.vehicle_soc battery %", "binary_sensor.boot"],
    ],
    ["a cooker hood", ["fan.hood", "light.hood"]],
    ["a heating", ["sensor.fuel_level  %", "climate.zone"]],
    [
      "a house with many doors",
      ["binary_sensor.a door", "binary_sensor.b door", "binary_sensor.c door"],
    ],
    ["a radio", [RANGE]],
  ])("takes %s for none", (_, entities) =>
    expect(trackedKindOf(device(...entities))).toBeUndefined(),
  );
});

describe("tellsPlace", () =>
  it("means what gives a place away, and not what is only driven", () => {
    const entities = device(
      "device_tracker.car",
      "sensor.geocoded_location",
      "sensor.latitude",
      "binary_sensor.located_at_work",
      "sensor.parking_position",
      "sensor.geofence",
      "sensor.consumption_city",
      "binary_sensor.located_at_home",
      RANGE,
      "sensor.odometer",
      "lock.doors",
    );
    expect(entities.filter(tellsPlace).map(({ key }) => key)).toEqual([
      "car",
      "geocoded_location",
      "latitude",
      "located_at_work",
      "parking_position",
      "geofence",
    ]);
  }));

describe("a device without keys", () => {
  const named = (...entities: string[]) =>
    device(...entities).map((fact) => ({ ...fact, key: "" }));

  it("is known by what its ids say beside its name", () => {
    const car = named(
      "device_tracker.kia_location",
      "sensor.kia_odometer distance km",
      "lock.kia_door_lock",
    );
    expect(trackedKindOf(car)).toBe("vehicle");
    expect(withWords(car).map(({ key }) => key)).toEqual(["location", "odometer", "door_lock"]);
  });

  it("is none because of its name", () => {
    const phone = named("device_tracker.cat_phone", "sensor.cat_phone_battery battery %");
    expect(trackedKindOf(phone)).toBeUndefined();
    const pet = named("device_tracker.my_cat", "sensor.my_cat_battery battery %");
    expect(trackedKindOf(pet)).toBeUndefined();
  });

  it("is none when it is a phone, whatever it knows", () => {
    const phone = device("device_tracker.pet", "sensor.odometer distance km");
    expect(trackedKindOf(phone)).toBe("vehicle");
    expect(trackedKindOf(phone.map((it) => ({ ...it, platform: "mobile_app" })))).toBeUndefined();
  });
});
